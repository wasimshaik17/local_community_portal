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

let dbPool;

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
                    password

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

async function initializeDatabase(){

    const {
        connection,
        password
    } = await connectToMysqlServer();

    await connection.query(
        `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``
    );

    await connection.end();

    dbPool = mysql.createPool({

        host:DB_HOST,
        port:DB_PORT,
        user:DB_USER,
        password,
        database:DB_NAME,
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

}

function awaitQuery(sql, params = []){

    return dbPool.execute(sql, params);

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

        } = req.body;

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

        const alreadyRegistered =
            existingRegistrations.length > 0;

        if(alreadyRegistered){

            return res.json({

                success:false,

                message:
                "User already registered for this event"

            });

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
                Date.now(),
                fullName,
                email,
                phone || null,
                eventType,
                eventDate || null,
                message || null,
                new Date()
            ]
        );

        res.json({

            success:true,

            message:
            "Registration saved successfully"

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

        } = req.body;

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
                Date.now(),
                fullName,
                email,
                phone || null,
                eventName,
                Number(rating),
                comments,
                new Date()
            ]
        );

        res.json({

            success:true,

            message:
            "Feedback saved successfully"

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
.then(() => {

    app.listen(PORT, () => {

    console.log(`

=========================================
 Local Community Event Portal
=========================================

 Server Running Successfully

 URL:
 http://localhost:${PORT}

 Portal:
 http://localhost:${PORT}

 Nearby Events API:
 http://localhost:${PORT}/api/nearby-events

=========================================

    `);

    });

})
.catch(error => {

    console.error("MySQL connection failed.");
    console.error(
        "Check that MySQL is running and the root password is DB_PASSWORD, root@123, or empty."
    );
    console.error(error.message);
    process.exit(1);

});
