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
- MySQL Database Storage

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

Registration data saves into the MySQL `registrations` table.

## feedback.html

Allows users to:

- Submit feedback
- Count characters
- Save feedback data

Feedback data saves into the MySQL `feedback` table.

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
npm install
```

---

## Step 5

Run server:

```bash
npm start
```

---

## Step 6

Open browser:

http://localhost:3000

---

# Database

This project uses MySQL for live registration and feedback records.

Default connection:

* Host: `127.0.0.1`
* Port: `3306`
* User: `root`
* Database: `community_portal`
* Password: `DB_PASSWORD`, `root@123`, or empty

You can override these values before starting the app:

```bash
DB_HOST=127.0.0.1 DB_USER=root DB_PASSWORD=your_password npm start
```

The server creates the database and these tables automatically:

* `registrations`
* `feedback`

---

# Sharing The Link

For someone on the same Wi-Fi/network, start the server and share:

```text
http://YOUR-COMPUTER-IP:3000/pages/register.html
http://YOUR-COMPUTER-IP:3000/pages/feedback.html
```

To share publicly on the internet, deploy the Node app to a hosting service and connect it to a hosted MySQL database. Then share the deployed URLs for:

```text
/pages/register.html
/pages/feedback.html
/pages/db-viewer.html
```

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
