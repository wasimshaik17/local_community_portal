const express = require("express");

const fs = require("fs");

const path = require("path");

const cors = require("cors");

const bodyParser = require("body-parser");

const mysql = require("mysql2/promise");

const app = express();

const PORT = process.env.PORT || 3000;

const DB_HOST = process.env.DB_HOST || "127.0.0.1";
const DB_PORT = Number(process.env.DB_PORT || 3306);
const DB_USER = process.env.DB_USER || "root";
const DB_NAME = process.env.DB_NAME || "community_portal";
const DB_CREATE_DATABASE = process.env.DB_CREATE_DATABASE !== "false";
const DB_SSL = process.env.DB_SSL === "true";

let dbPool;
let storageMode = "json";

/* =========================================
   MIDDLEWARE
========================================= */

app.use(cors());

app.use(bodyParser.json());

app.use(
    bodyParser.urlencoded({
        extended: true
    })
);

/* =========================================
   STATIC FILES
========================================= */

app.use(
    express.static(__dirname)
);

/* =========================================
   DATABASE FOLDERS
========================================= */

const dbFolder = path.join(
    __dirname,
    "db"
);

const registrationFolder = path.join(
    dbFolder,
    "registrations"
);

const feedbackFolder = path.join(
    dbFolder,
    "feedback"
);

/* =========================================
   DATABASE FILES
========================================= */

const registrationsFile = path.join(
    registrationFolder,
    "registrations.json"
);

const feedbackFile = path.join(
    feedbackFolder,
    "feedback.json"
);

/* =========================================
   CREATE FOLDERS
========================================= */

function createFolder(folderPath){

    if(!fs.existsSync(folderPath)){

        fs.mkdirSync(
            folderPath,
            { recursive:true }
        );

    }

}

createFolder(dbFolder);

createFolder(registrationFolder);

createFolder(feedbackFolder);

/* =========================================
   CREATE FILES
========================================= */

function createFile(filePath){

    if(!fs.existsSync(filePath)){

        fs.writeFileSync(
            filePath,
            "[]"
        );

    }

}

createFile(registrationsFile);

createFile(feedbackFile);

/* =========================================
   MYSQL DATABASE
========================================= */

async function connectToMysqlServer(){

    const passwords = [
        process.env.DB_PASSWORD,
        "root@123",
        ""
    ].filter((password, index, list) =>
        password !== undefined && list.indexOf(password) === index
    );

    let lastError;

    for(const password of passwords){

        try{

            const connection =
                await mysql.createConnection({

                    host:DB_HOST,
                    port:DB_PORT,
                    user:DB_USER,
                    password,
                    ssl:getMysqlSslConfig()

                });

            return {
                connection,
                password
            };

        }

        catch(error){

            lastError = error;

        }

    }

    throw lastError;

}

function getMysqlSslConfig(){

    if(!DB_SSL){

        return undefined;

    }

    if(process.env.DB_CA_CERT){

        return {
            ca:process.env.DB_CA_CERT.replace(/\\n/g, "\n")
        };

    }

    return {
        rejectUnauthorized:process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    };

}

async function initializeDatabase(){

    const {
        connection,
        password
    } = await connectToMysqlServer();

    if(DB_CREATE_DATABASE){

        await connection.query(
            `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``
        );

    }

    await connection.end();

    dbPool = mysql.createPool({

        host:DB_HOST,
        port:DB_PORT,
        user:DB_USER,
        password,
        database:DB_NAME,
        ssl:getMysqlSslConfig(),
        waitForConnections:true,
        connectionLimit:10

    });

    await dbPool.query(`
        CREATE TABLE IF NOT EXISTS registrations (
            id BIGINT PRIMARY KEY,
            full_name VARCHAR(120) NOT NULL,
            email VARCHAR(160) NOT NULL,
            phone VARCHAR(20),
            event_type VARCHAR(120) NOT NULL,
            event_date DATE,
            message TEXT,
            created_at DATETIME NOT NULL
        )
    `);

    await dbPool.query(`
        CREATE TABLE IF NOT EXISTS feedback (
            id BIGINT PRIMARY KEY,
            full_name VARCHAR(120) NOT NULL,
            email VARCHAR(160) NOT NULL,
            phone VARCHAR(20),
            event_name VARCHAR(120) NOT NULL,
            rating INT NOT NULL,
            comments TEXT NOT NULL,
            created_at DATETIME NOT NULL
        )
    `);

    console.log(
        `MySQL Connected: ${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`
    );

    storageMode = "mysql";

}

function awaitQuery(sql, params = []){

    return dbPool.execute(sql, params);

}

function readJson(filePath){

    return JSON.parse(
        fs.readFileSync(filePath, "utf8") || "[]"
    );

}

function writeJson(filePath, data){

    fs.writeFileSync(
        filePath,
        JSON.stringify(data, null, 2)
    );

}

function normalizeRegistration(body){

    return {
        fullName: (body.fullName || body.full_name || "").trim(),
        email: (body.email || "").trim(),
        phone: (body.phone || "").trim(),
        eventType: (body.eventType || body.event_type || body.event_name || "").trim(),
        eventDate: body.eventDate || body.event_date || null,
        message: (body.message || body.feedback_notes || "").trim()
    };

}

function normalizeFeedback(body){

    return {
        fullName: (body.fullName || body.full_name || body.name || "").trim(),
        email: (body.email || "").trim(),
        phone: (body.phone || "").trim(),
        eventName: (body.eventName || body.event_name || "").trim(),
        rating: body.rating,
        comments: (body.comments || body.feedback || "").trim()
    };

}

function createId(){

    return Date.now() * 1000 + Math.floor(Math.random() * 1000);

}

async function saveRegistration(registration){

    const {
        fullName,
        email,
        phone,
        eventType,
        eventDate,
        message
    } = registration;

    if(dbPool){

        const [existingRegistrations] =
            await awaitQuery(
                `
                    SELECT id
                    FROM registrations
                    WHERE email = ?
                    AND event_type = ?
                    AND event_date <=> ?
                    LIMIT 1
                `,
                [
                    email,
                    eventType,
                    eventDate || null
                ]
            );

        if(existingRegistrations.length > 0){

            return false;

        }

        await awaitQuery(
            `
                INSERT INTO registrations
                (
                    id,
                    full_name,
                    email,
                    phone,
                    event_type,
                    event_date,
                    message,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                createId(),
                fullName,
                email,
                phone || null,
                eventType,
                eventDate || null,
                message || null,
                new Date()
            ]
        );

        return true;

    }

    const registrations = readJson(registrationsFile);

    const alreadyRegistered = registrations.some(item =>
        item.email === email &&
        item.eventType === eventType &&
        (item.eventDate || null) === (eventDate || null)
    );

    if(alreadyRegistered){

        return false;

    }

    registrations.push({
        id:createId(),
        fullName,
        email,
        phone,
        eventType,
        eventDate:eventDate || null,
        message,
        createdAt:new Date().toISOString()
    });

    writeJson(registrationsFile, registrations);

    return true;

}

async function saveFeedback(feedback){

    const {
        fullName,
        email,
        phone,
        eventName,
        rating,
        comments
    } = feedback;

    if(dbPool){

        await awaitQuery(
            `
                INSERT INTO feedback
                (
                    id,
                    full_name,
                    email,
                    phone,
                    event_name,
                    rating,
                    comments,
                    created_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                createId(),
                fullName,
                email,
                phone || null,
                eventName,
                Number(rating),
                comments,
                new Date()
            ]
        );

        return;

    }

    const feedbacks = readJson(feedbackFile);

    feedbacks.push({
        id:createId(),
        fullName,
        email,
        phone,
        eventName,
        rating,
        comments,
        createdAt:new Date().toISOString()
    });

    writeJson(feedbackFile, feedbacks);

}

async function getRegistrations(){

    if(dbPool){

        const [registrations] =
            await awaitQuery(`
                SELECT
                    id,
                    full_name AS fullName,
                    email,
                    phone,
                    event_type AS eventType,
                    event_date AS eventDate,
                    message,
                    created_at AS createdAt
                FROM registrations
                ORDER BY created_at DESC
            `);

        return registrations;

    }

    return readJson(registrationsFile)
        .sort((first, second) =>
            new Date(second.createdAt) - new Date(first.createdAt)
        );

}

async function getFeedback(){

    if(dbPool){

        const [feedbacks] =
            await awaitQuery(`
                SELECT
                    id,
                    full_name AS fullName,
                    email,
                    phone,
                    event_name AS eventName,
                    rating,
                    comments,
                    created_at AS createdAt
                FROM feedback
                ORDER BY created_at DESC
            `);

        return feedbacks;

    }

    return readJson(feedbackFile)
        .sort((first, second) =>
            new Date(second.createdAt) - new Date(first.createdAt)
        );

}

/* =========================================
   HOME ROUTE
========================================= */

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "index.html"
        )
    );

});

/* =========================================
   EVENTS API
========================================= */

app.get("/api/events", (req, res) => {

    const events = [

        {
            id:1,
            name:"Community Gathering",
            state:"Telangana",
            city:"Hyderabad",
            latitude:17.3850,
            longitude:78.4867,
            category:"Community",
            venue:"Community Hall",
            date:"2026-06-15"
        },
        {
            id:2,
            name:"Food Festival",
            state:"Karnataka",
            city:"Bangalore",
            latitude:12.9716,
            longitude:77.5946,
            category:"Food",
            venue:"Food Street Arena",
            date:"2026-06-18"
        },
        {
            id:3,
            name:"Music Event",
            state:"Maharashtra",
            city:"Mumbai",
            latitude:19.0760,
            longitude:72.8777,
            category:"Music",
            venue:"Music Stadium",
            date:"2026-06-21"
        },
        {
            id:4,
            name:"Sports Event",
            state:"Tamil Nadu",
            city:"Chennai",
            latitude:13.0827,
            longitude:80.2707,
            category:"Sports",
            venue:"Sports Complex",
            date:"2026-06-25"
        },
        {
            id:5,
            name:"Tech Event",
            state:"Delhi",
            city:"New Delhi",
            latitude:28.6139,
            longitude:77.2090,
            category:"Technology",
            venue:"Tech Convention Center",
            date:"2026-06-28"
        },
        {
            id:6,
            name:"Art Exhibition",
            state:"Andhra Pradesh",
            city:"Vijayawada",
            latitude:16.5062,
            longitude:80.6480,
            category:"Art",
            venue:"Art Gallery",
            date:"2026-07-02"
        }

    ];

    res.json(events);

});

/* =========================================
   NEARBY EVENTS API
========================================= */

app.get("/api/nearby-events", (req, res) => {

    const latitude = req.query.latitude;

    const longitude = req.query.longitude;

    const nearbyEvents = [

        {
            name:"Community Gathering",
            state:"Telangana",
            city:"Hyderabad",
            latitude:17.3850,
            longitude:78.4867,
            category:"Community"
        },
        {
            name:"Food Festival",
            state:"Karnataka",
            city:"Bangalore",
            latitude:12.9716,
            longitude:77.5946,
            category:"Food"
        },
        {
            name:"Music Event",
            state:"Maharashtra",
            city:"Mumbai",
            latitude:19.0760,
            longitude:72.8777,
            category:"Music"
        },
        {
            name:"Sports Event",
            state:"Tamil Nadu",
            city:"Chennai",
            latitude:13.0827,
            longitude:80.2707,
            category:"Sports"
        },
        {
            name:"Tech Event",
            state:"Delhi",
            city:"New Delhi",
            latitude:28.6139,
            longitude:77.2090,
            category:"Technology"
        },
        {
            name:"Art Exhibition",
            state:"Andhra Pradesh",
            city:"Vijayawada",
            latitude:16.5062,
            longitude:80.6480,
            category:"Art"
        }

    ];

    res.json({

        success:true,

        userLocation:{

            latitude,
            longitude

        },

        events:nearbyEvents

    });

});

/* =========================================
   SAVE REGISTRATION
========================================= */

app.post("/register", async (req, res) => {

    try{

        const {

            fullName,
            email,
            phone,
            eventType,
            eventDate,
            message

        } = normalizeRegistration(req.body);

        if(!fullName || !email || !eventType){

            return res.status(400).json({

                success:false,

                message:"Full name, email and event are required"

            });

        }

        const saved =
            await saveRegistration({
                fullName,
                email,
                phone,
                eventType,
                eventDate,
                message
            });

        if(!saved){

            return res.json({

                success:false,

                message:
                "User already registered for this event"

            });

        }

        res.json({

            success:true,

            message:
            "Registration saved successfully",

            storage:storageMode

        });

    }

    catch(error){

        console.log(error);

        res.status(500).json({

            success:false,

            message:
            "Error saving registration"

        });

    }

});

/* =========================================
   SAVE FEEDBACK
========================================= */

app.post("/feedback", async (req, res) => {

    try{

        const {

            fullName,
            email,
            phone,
            eventName,
            rating,
            comments

        } = normalizeFeedback(req.body);

        if(!fullName || !email || !eventName || !rating || !comments){

            return res.status(400).json({

                success:false,

                message:"Full name, email, event, rating and comments are required"

            });

        }

        await saveFeedback({
            fullName,
            email,
            phone,
            eventName,
            rating,
            comments
        });

        res.json({

            success:true,

            message:
            "Feedback saved successfully",

            storage:storageMode

        });

    }

    catch(error){

        console.log(error);

        res.status(500).json({

            success:false,

            message:
            "Error saving feedback"

        });

    }

});

/* =========================================
   GET REGISTRATIONS
========================================= */

app.get(
    "/api/registrations",
    async (req, res) => {

    try{

        const registrations =
            await getRegistrations();

        res.json(registrations);

    }

    catch(error){

        console.log(error);

        res.status(500).json({

            success:false,

            message:
            "Cannot fetch registrations"

        });

    }

});

/* =========================================
   GET FEEDBACK
========================================= */

app.get(
    "/api/feedback",
    async (req, res) => {

    try{

        const feedbacks =
            await getFeedback();

        res.json(feedbacks);

    }

    catch(error){

        console.log(error);

        res.status(500).json({

            success:false,

            message:
            "Cannot fetch feedback"

        });

    }

});

app.get("/api/status", (req, res) => {

    res.json({
        success:true,
        storage:storageMode
    });

});

/* =========================================
   404 PAGE
========================================= */

app.use((req, res) => {

    res.status(404).json({

        success:false,

        message:"Page not found"

    });

});

/* =========================================
   START SERVER
========================================= */

initializeDatabase()
.catch(error => {

    console.warn("MySQL connection failed; using local JSON storage instead.");
    console.warn(error.message);
    storageMode = "json";

})
.then(() => {

    app.listen(PORT, () => {

    console.log(`

=========================================
 Local Community Event Portal
=========================================

 Server Running Successfully

 Storage:
 ${storageMode.toUpperCase()}

 URL:
 http://localhost:${PORT}

 Portal:
 http://localhost:${PORT}

 Nearby Events API:
 http://localhost:${PORT}/api/nearby-events

=========================================

    `);

    });
});
