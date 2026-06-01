````md
# Community Event Portal

A modern responsive Community Event Portal built using:

- HTML5
- CSS3
- Bootstrap 5
- JavaScript
- jQuery
- Node.js
- Express.js
- JSON Database Storage

This project helps users:

- Explore community events
- Register for events
- Submit feedback
- Watch promo videos
- View event galleries
- Access community news
- Find nearby events using geolocation

---

# Project Structure

community-portal/
│
├── index.html
├── README.md
├── server.js
├── package.json
│
├── css/
│   └── styles.css
│
├── js/
│   └── main.js
│
├── assets/
│   │
│   ├── images/
│   └── videos/
│
├── pages/
│   │
│   ├── events.html
│   ├── gallery.html
│   ├── register.html
│   ├── feedback.html
│   ├── promo.html
│   ├── news.html
│   ├── db-viewer.html
│   ├── help.html
│   └── contact.html
│
├── db/
│   │
│   ├── registrations/
│   │   └── registrations.json
│   │
│   ├── feedback/
│   │   └── feedback.json
│   │
│   └── community_portal.sql
│
└── node_modules/

---

# Features

## HTML5 Features

- Semantic tags
- Forms
- Tables
- Video support
- Navigation
- Geolocation
- Local storage

## CSS3 Features

- Responsive design
- Flexbox
- Grid layout
- Media queries
- Animations
- Hover effects
- Multi-column layout

## Bootstrap 5 Features

- Responsive navbar
- Cards
- Buttons
- Forms
- Grid system
- Utilities

## JavaScript Features

- DOM manipulation
- Event handling
- Fetch API
- Async/Await
- Form validation
- Local storage
- Geolocation

## jQuery Features

- Fade effects
- Hide/Show
- Toggle effects
- Click events
- DOM interactions

---

# Main Pages

## index.html

Main landing page containing:

- Hero section
- Featured events
- Gallery
- Promo video
- News
- Contact section

## register.html

Allows users to:

- Register for events
- Save preferences
- Validate form inputs

Registration data saves into:

db/registrations/registrations.json

## feedback.html

Allows users to:

- Submit feedback
- Count characters
- Save feedback data

Feedback data saves into:

db/feedback/feedback.json

## db-viewer.html

Admin dashboard to:

- View registrations
- View feedback data

---

# Installation Steps

## Step 1

Install Node.js

https://nodejs.org/

---

## Step 2

Open project folder in VS Code.

---

## Step 3

Open terminal inside project folder.

Run:

```bash
npm init -y
````

---

## Step 4

Install dependencies:

```bash
npm install express cors body-parser
```

---

## Step 5

Run server:

```bash
node server.js
```

---

## Step 6

Open browser:

http://localhost:3000

---

# Database

This project uses:

* JSON file storage
* SQL schema for practice

Files:

* registrations.json
* feedback.json
* community_portal.sql

---

# Event Categories

* Sports
* Music
* Technology
* Food
* Art
* Community

---

# Extra Features

* Smooth scrolling
* Event filtering
* Hide/Show events
* Responsive gallery
* Promo video support
* Geolocation tracking
* Responsive mobile navbar

---

# Future Improvements

* MySQL integration
* Authentication system
* Admin login
* Real-time notifications
* Online payments
* Event seat tracking

---

# Author

Developed by:

Wasim Rahamatulla Shaik

---

# License

This project is for educational and learning purposes.

```
```
