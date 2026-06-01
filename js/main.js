/* =========================================
   COMMUNITY PORTAL MAIN JS
========================================= */

$(document).ready(function(){

    console.log(
        "Community Portal Loaded Successfully"
    );
    if($("#helloWorld").length){
        console.log($("#helloWorld").text());
    }

    /* =========================================
       PAGE FADE EFFECT
    ========================================= */

    $("body")
    .hide()
    .fadeIn(800);

    /* =========================================
       SMOOTH SCROLL
    ========================================= */

    $("a").on("click", function(e){

        const target =
            $(this.hash);

        if(target.length){

            e.preventDefault();

            $("html, body").animate({

                scrollTop:
                target.offset().top - 70

            }, 800);

        }

    });

    /* =========================================
       CATEGORY FILTER
    ========================================= */

    $(".category-btn").click(function(){

        $(".category-btn")
        .removeClass("active");

        $(this)
        .addClass("active");

        const filter =
            $(this).data("filter");

        if(filter === "all"){

            $(".event-card")
            .fadeIn();

            $(".gallery-card")
            .fadeIn();

        }

        else{

            $(".event-card")
            .hide();

            $(".gallery-card")
            .hide();

            $("." + filter)
            .fadeIn();

        }

    });

    /* =========================================
       EVENT FEES
    ========================================= */

    const fees = {
        "Community Gathering":"₹100",
        "Food Festival":"₹350",
        "Music Event":"₹700",
        "Sports Event":"₹500",
        "Tech Event":"₹1200",
        "Art Exhibition":"₹450"
    };

    $("#eventType").change(function(){

        const selectedEvent =
            $(this).val();

        $("#eventFee").text(

            fees[selectedEvent] || "₹0"

        );

    });

    /* =========================================
       REGISTRATION FORM
    ========================================= */

    $("#registrationForm").submit(

        async function(e){

        e.preventDefault();

        const submitBtn =
            $(this).find("button");

        submitBtn.html(`

            <span class="spinner-border spinner-border-sm"></span>

            Submitting...

        `);

        const registrationData = {

            fullName:
            $("#fullName").val().trim(),

            email:
            $("#email").val().trim(),

            phone:
            $("#phone").val().trim(),

            eventType:
            $("#eventType").val(),

            eventDate:
            $("#eventDate").val(),

            message:
            $("#message").val().trim()

        };

        if(
            !registrationData.fullName ||
            !registrationData.email ||
            !registrationData.eventType
        ){
            alert("Please fill all required fields");
            submitBtn.html(`
                <i class="fa-solid fa-paper-plane"></i>
                Submit Registration
            `);
            return;
        }

        try{

            const response =
                await fetch(

                    "/register",

                    {

                        method:"POST",

                        headers:{

                            "Content-Type":
                            "application/json"

                        },

                        body:JSON.stringify(
                            registrationData
                        )

                    }

                );

            const data =
                await response.json();

            if(data.success){

                $("#registerSuccess")
                .removeClass("d-none")
                .hide()
                .fadeIn();

                $("#registerError")
                .addClass("d-none");

                $("#registrationForm")[0]
                .reset();

                $("#eventFee")
                .text("₹0");
                console.log("Total Registrations:", registrationTracker());

            }

            else{

                $("#registerError")
                .removeClass("d-none");

            }

        }

        catch(error){

            console.log(error);

            $("#registerError")
            .removeClass("d-none");

        }

        submitBtn.html(`

            <i class="fa-solid fa-paper-plane"></i>

            Submit Registration

        `);

    });

    /* =========================================
       FEEDBACK FORM
    ========================================= */

    if ($("#feedbackForm").length) {

        console.log("Feedback Form Loaded");

        $("#feedbackError").addClass("d-none");

        $("#feedbackForm").on("submit", async function(e){

            e.preventDefault();

            const submitBtn =
                $(this).find("button[type='submit']");

            submitBtn.html(`

                <span class="spinner-border spinner-border-sm"></span>

                Submitting...

            `);

            const feedbackData = {

                fullName:
                $("#fullName").val().trim(),

                email:
                $("#email").val().trim(),

                phone:
                $("#phone").val().trim(),

                eventName:
                $("#eventName").val(),

                rating:
                $("input[name='rating']:checked").val(),

                comments:
                $("#comments").val().trim()

            };

            if(
                !feedbackData.fullName ||
                !feedbackData.email ||
                !feedbackData.eventName ||
                !feedbackData.rating ||
                !feedbackData.comments
            ){
                alert("Please fill all required fields");

                submitBtn.html(`
                    <i class="fa-solid fa-paper-plane"></i>
                    Submit Feedback
                `);

                return;
            }

            try{

                const response =
                    await fetch(

                        "/feedback",

                        {

                            method:"POST",

                            headers:{

                                "Content-Type":
                                "application/json"

                            },

                            body:JSON.stringify(
                                feedbackData
                            )

                        }

                    );

                const data =
                    await response.json();

                if(data.success){

                    $("#feedbackSuccess")
                    .removeClass("d-none")
                    .hide()
                    .fadeIn();

                    $("#feedbackError")
                    .addClass("d-none");

                    $("#feedbackForm")[0]
                    .reset();

                    $("#charCount")
                    .text("0");

                }

                else{

                    $("#feedbackError")
                    .removeClass("d-none");

                }

            }

            catch(error){

                console.log(error);

                $("#feedbackError")
                .removeClass("d-none");

            }

            submitBtn.html(`

                <i class="fa-solid fa-paper-plane"></i>

                Submit Feedback

            `);

        });

        const params = new URLSearchParams(window.location.search);

        if (params.get("success") === "1") {

            $("#feedbackSuccess").removeClass("d-none");
            $("#feedbackError").addClass("d-none");

        }
    }

    /* =========================================
       CONTACT FORM
    ========================================= */

    $("#contactForm").submit(function(e){

        e.preventDefault();

        const submitBtn =
            $("#submitBtn");

        submitBtn.html(`

            <span class="spinner-border spinner-border-sm"></span>

            Sending...

        `);

        setTimeout(() => {

            $("#contactSuccess")
            .removeClass("d-none")
            .hide()
            .fadeIn();

            $("#contactError")
            .addClass("d-none");

            $("#contactForm")[0]
            .reset();

            submitBtn.html(`

                <i class="fa-solid fa-paper-plane"></i>

                Send Message

            `);

        }, 1500);

    });

    /* =========================================
       LOAD REGISTRATIONS
    ========================================= */

    if($("#registrationTable").length){

        loadRegistrations();

    }

    async function loadRegistrations(){

        try{

            const response =
                await fetch(
                    "/api/registrations"
                );

            const data =
                await response.json();

            let output = "";

            if(data.length === 0){

                output = `

                    <tr>

                        <td colspan="3">

                            No Registrations Found

                        </td>

                    </tr>

                `;

            }

            else{

                data.reverse().forEach(item => {

                    output += `

                        <tr>

                            <td>
                                ${item.fullName}
                            </td>

                            <td>
                                ${item.email}
                            </td>

                            <td>
                                ${item.eventType}
                            </td>

                        </tr>

                    `;

                });

            }

            $("#registrationTable")
            .html(output);

            $("#registrationCount")
            .text(data.length);

        }

        catch(error){

            console.log(error);

        }

    }

    /* =========================================
       LOAD FEEDBACK
    ========================================= */

    if($("#feedbackTable").length){

        loadFeedback();

    }

    async function loadFeedback(){

        try{

            const response =
                await fetch(
                    "/api/feedback"
                );

            const data =
                await response.json();

            let output = "";

            if(data.length === 0){

                output = `

                    <tr>

                        <td colspan="3">

                            No Feedback Found

                        </td>

                    </tr>

                `;

            }

            else{

                data.reverse().forEach(item => {

                    output += `

                        <tr>

                            <td>
                                ${item.fullName}
                            </td>

                            <td>
                                ${item.eventName}
                            </td>

                            <td>
                                ⭐ ${item.rating}
                            </td>

                        </tr>

                    `;

                });

            }

            $("#feedbackTable")
            .html(output);

            $("#feedbackCount")
            .text(data.length);

        }

        catch(error){

            console.log(error);

        }

    }

    /* =========================================
       GALLERY IMAGE MODAL
    ========================================= */

    $(".gallery-image").click(function(){

        const imageSrc =
            $(this).attr("src");

        $("#lightboxImage")
        .attr("src", imageSrc);

        $("#lightbox")
        .fadeIn();

    });

    $("#closeLightbox").click(function(){

        $("#lightbox")
        .fadeOut();

    });

    $("#lightbox").click(function(e){

        if(e.target.id === "lightbox"){

            $(this).fadeOut();

        }

    });

    /* =========================================
       MOBILE NAVBAR CLOSE
    ========================================= */

    $(".navbar-nav a").click(function(){

        const navbarCollapse =
            document.querySelector(".navbar-collapse");

        if(!navbarCollapse){
            return;
        }

        if(window.bootstrap && bootstrap.Collapse){

            bootstrap.Collapse
            .getOrCreateInstance(navbarCollapse)
            .hide();

        }

        else if($.fn.collapse){

            $(".navbar-collapse")
            .collapse("hide");

        }

    });

    /* =========================================
       NEWSLETTER
    ========================================= */

    $(".newsletter-form").submit(function(e){

        e.preventDefault();

        alert(
            "Subscribed Successfully!"
        );

        $(this)[0].reset();

    });

    /* =========================================
       PROMO VIDEO
    ========================================= */

    const promoVideo =
        document.querySelector(
            ".promo-video"
        );

    if(promoVideo){

        promoVideo.muted = true;

        promoVideo.play()
        .catch(() => {

            console.log(
                "Autoplay blocked"
            );

        });

    }

    /* =========================================
       ACTIVE NAVBAR
    ========================================= */

    const currentPage =
        window.location.pathname
        .split("/")
        .pop();

    $(".nav-link").each(function(){

        const link =
            $(this).attr("href");

        if(link.includes(currentPage)){

            $(this).addClass("active");

        }

    });

    /* =========================================
       JQUERY EXERCISES 1-6
    ========================================= */

    if($("#jqueryHeading").length){
        $("#jqueryHeading").text(
            "Community Events Gallery"
        );
    }

    $("#hideParaBtn").click(function(){
        $("#para2").hide();
    });

    $("#showParaBtn").click(function(){
        $("#para2").show();
    });

    $("#hideBox").click(function(){
        $(".box").hide();
    });

    $("#showBox").click(function(){
        $(".box").show();
    });

    $("#fadeOutBox").click(function(){
        $(".box").fadeOut();
    });

    $("#fadeInBox").click(function(){
        $(".box").fadeIn();
    });

    $("#toggleBox").click(function(){
        $(".box")
        .slideUp()
        .delay(1000)
        .slideDown();
    });

    $("#addItemBtn").click(function(){

        const value =
            $("#itemInput").val().trim();

        if(value !== ""){

            $("#itemList").append(
                `<li>${value}</li>`
            );

            $("#itemInput").val("");

        }

    });

    $("#removeAllBtn").click(function(){
        $("#itemList").empty();
    });

    $("#colorBtn").click(function(){
        const colors = [
            "red",
            "green",
            "blue",
            "orange",
            "purple",
            "pink",
            "yellow"
        ];

        const randomColor = colors[
            Math.floor(Math.random() * colors.length)
        ];

        $("#colorBox").css("background", randomColor);
        $("#colorBox").text("Color Changed To " + randomColor);
    });

    $("#colorBox").dblclick(function(){
        $(this).css(
            "background",
            "white"
        );
    });

    $("#eventBox").click(function(){
        $("#eventStatus").text("🖱️ Box Clicked");
    });

    $("#eventBox").dblclick(function(){
        $("#eventStatus").text("⚡ Double Clicked");
        $(this).css("background", "yellow");
    });

    $("#eventBox").mouseenter(function(){
        $("#eventStatus").text("➡️ Mouse Entered Box");
        $(this).css("background", "#d1ecf1");
    });

    $("#eventBox").mouseleave(function(){
        $("#eventStatus").text("⬅️ Mouse Left Box");
        $(this).css("background", "white");
    });

    $("#keyInput").keypress(function(){

        $("#keyOutput").text(
            "Characters Typed: " +
            $(this).val().length
        );

    });
    $("#keyInput").keydown(function(){
        console.log("Key Pressed");
    });

});

/* =========================================
   FIND NEARBY EVENTS
========================================= */

async function findNearbyEvents(){

    const resultBox =
        document.getElementById(
            "locationResult"
        );

    if(!resultBox){

        return;

    }

    resultBox.innerHTML = `

        <div class="custom-form text-center">

            <h3>

                Detecting Your Location...

            </h3>

        </div>

    `;

    if(navigator.geolocation){

        navigator.geolocation
        .getCurrentPosition(

            async function(position){

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;

                try{

                    const response =
                        await fetch(

                            `/api/nearby-events?latitude=${latitude}&longitude=${longitude}`

                        );

                    const data =
                        await response.json();

                    let output = "";

                    data.events.forEach(event => {

                        output += `

                            <div class="col-lg-4">

                                <div class="event-card">

                                    <div class="event-content">

                                        <h4>
                                            ${event.name}
                                        </h4>

                                        <p>

                                            📍 ${event.city},
                                            ${event.state}

                                        </p>

                                        <p>

                                            📌 Latitude:
                                            ${event.latitude}

                                        </p>

                                        <p>

                                            📌 Longitude:
                                            ${event.longitude}

                                        </p>

                                        <a
                                            href="https://www.google.com/maps?q=${event.latitude},${event.longitude}"
                                            target="_blank"
                                            class="btn-main"
                                        >

                                            Open Maps

                                        </a>

                                    </div>

                                </div>

                            </div>

                        `;

                    });

                    resultBox.innerHTML = `

                        <div class="custom-form">

                            <h2 class="mb-4">

                                📍 Nearby Events

                            </h2>

                            <div class="row g-4">

                                ${output}

                            </div>

                        </div>

                    `;

                }

                catch(error){

                    console.log(error);

                }

            },

            function(){

                resultBox.innerHTML = `

                    <div class="custom-form text-center">

                        <h3>

                            ❌ Location Permission Denied

                        </h3>

                    </div>

                `;

            },
            {
                enableHighAccuracy:true,
                timeout:10000,
                maximumAge:0
            }
        );

    }

}

/* =========================================
   JAVASCRIPT EXERCISES 1-14
========================================= */

console.log('Welcome to the Community Portal');

const portalEventName = 'Community Festival';
const portalEventDate = '2026-06-15';
let portalSeats = 100;

console.log(`${portalEventName} | ${portalEventDate} | Seats: ${portalSeats}`);

class CommunityEvent {
    constructor(name, category, seats = 50){
        this.name = name;
        this.category = category;
        this.seats = seats;
    }
}

CommunityEvent.prototype.checkAvailability = function(){
    return this.seats > 0;
};

const communityEvents = [
    new CommunityEvent('Community Gathering','Community',100),
    new CommunityEvent('Food Festival','Food',80),
    new CommunityEvent('Music Event','Music',60),
    new CommunityEvent('Sports Event','Sports',50),
    new CommunityEvent('Tech Event','Technology',40),
    new CommunityEvent('Art Exhibition','Art',30)
];

function addEvent(name, category, seats = 25){
    communityEvents.push(
        new CommunityEvent(name, category, seats)
    );
}

function registerUser(eventName){
    try{
        const event = communityEvents.find(e => e.name === eventName);

        if(!event){
            throw new Error('Event Not Found');
        }

        if(event.seats <= 0){
            throw new Error('No Seats Available');
        }

        event.seats--;
        return true;
    }
    catch(error){
        console.error(error.message);
        return false;
    }
}

function filterEventsByCategory(category, callback){
    const result = communityEvents.filter(
        event => event.category === category
    );

    callback(result);
}

const registrationTracker = (() => {
    let total = 0;

    return () => ++total;
})();

const musicEvents = communityEvents.filter(
    event => event.category === 'Music'
);

const eventTitles = communityEvents.map(
    event => `Workshop on ${event.name}`
);
const clonedEvents = [
    ...communityEvents
];
console.log(clonedEvents);

Object.entries(communityEvents[0]).forEach(([key,value]) => {
    console.log(key,value);
});

async function fetchMockEvents(){

    try{

        const response = await fetch('https://jsonplaceholder.typicode.com/users');

        const data = await response.json();

        console.log('Mock API Loaded', data.length);

    }
    catch(error){

        console.error(error);

    }
}

fetchMockEvents();
setTimeout(() => {
    console.log("Mock Server Response Received");
}, 2000);

$(document).on('click','#registerBtn',function(){
    $('.event-card').fadeOut(200).fadeIn(200);
});

/* =========================================
   HTML5 TASK FUNCTIONS
========================================= */

function showFee(){

    const eventType =
        document.getElementById('eventType') ||
        document.getElementById('eventName');

    const feeDisplay = document.getElementById('eventFee') || document.getElementById('feeDisplay');

    if(!eventType || !feeDisplay) return;

    const feeMap = {
        'Community Gathering':'₹100',
        'Food Festival':'₹350',
        'Music Event':'₹700',
        'Sports Event':'₹500',
        'Tech Event':'₹1200',
        'Art Exhibition':'₹450'
    };

    feeDisplay.innerHTML = feeMap[eventType.value] || '₹0';
}

function registerEvent(){

    const output = document.getElementById('registrationOutput');

    if(output){

        output.innerHTML = '✅ Registration Successful';

    }

    console.log('Registration Submitted');
}

function validatePhone(){

    const phone = document.getElementById('phone');

    if(!phone) return;

    const value = phone.value.trim();

    if(value !== '' && !/^\d{10}$/.test(value)){

        alert('Please enter a valid 10 digit phone number');

    }
}

function enlargeImage(img){

    if(img.style.width === '400px'){

        img.style.width = '250px';

    }
    else{

        img.style.width = '400px';

    }
}

function countCharacters(){

    const feedbackText = document.getElementById('feedbackText');
    const comments = document.getElementById('comments');
    const message = document.getElementById('message');
    const counter = document.getElementById('charCount');

    if(!counter) return;

    let value = '';

    if(feedbackText){
        value = feedbackText.value;
    }
    else if(comments){
        value = comments.value;
    }
    else if(message){
        value = message.value;
    }

    counter.innerHTML = value.length;
}

function videoReady(){

    const status = document.getElementById('videoStatus');

    if(status){

        status.innerHTML = '🎬 Video Ready To Play';

    }
}

function savePreference(){

    const eventType = document.getElementById('eventType');

    if(eventType){

        localStorage.setItem('preferredEvent', eventType.value);
        sessionStorage.setItem('lastVisit', new Date().toLocaleString());

    }
}

function clearPreference(){

    localStorage.clear();
    sessionStorage.clear();

}

window.addEventListener('load', function(){

    const savedEvent = localStorage.getItem('preferredEvent');

    const eventType = document.getElementById('eventType');

    if(savedEvent && eventType){

        eventType.value = savedEvent;
        showFee();
        console.log('Saved Preference Loaded');

    }
});

function displayEvents(){
    const container = document.getElementById("eventsContainer");
    if(!container) return;
    container.innerHTML = "";
    communityEvents.forEach(event => {
        const card = document.createElement("div");
        card.className = "col-lg-4 col-md-6 mb-4";
        card.innerHTML = `
            <div class="event-card">
                <div class="event-content">
                    <h4>${event.name}</h4>
                    <p>${event.category}</p>
                    <p>Seats Available: ${event.seats}</p>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

displayEvents();

$("#eventSearch").on("keyup", function(){
    const value = $(this).val().toLowerCase();
    $(".event-card").filter(function(){
        $(this).toggle($(this).text().toLowerCase().indexOf(value) > -1);
    });
});

$("#categoryFilter").change(function(){
    const category = $(this).val();
    if(category === "All"){
        $(".event-card").show();
        return;
    }
    $(".event-card").hide();
    $(".event-card").filter(function(){
        return $(this).text().includes(category);
    }).show();
});

window.onbeforeunload = null;




const filterButtons = document.querySelectorAll('.category-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterButtons.forEach(button => {
    button.addEventListener('click', function () {

        filterButtons.forEach(btn =>
            btn.classList.remove('active')
        );

        this.classList.add('active');

        const filter = this.dataset.filter;

        galleryItems.forEach(item => {

            if (
                filter === 'all' ||
                item.classList.contains(filter)
            ) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }

        });

        const promoVideoSection = document.querySelector('.promo-video')?.closest('section');

        if (promoVideoSection) {
            promoVideoSection.style.display = 'block';
        }

    });
});


const searchInput =
document.getElementById("eventSearch");

if(searchInput){

searchInput.addEventListener("keyup", function(){

const value =
this.value.toLowerCase();

document
.querySelectorAll(".event-item")
.forEach(card => {

const text =
card.innerText.toLowerCase();

card.style.display =
text.includes(value)
? "block"
: "none";

});

});

}
