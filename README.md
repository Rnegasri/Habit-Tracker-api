# Habit Tracker API

A full-stack Habit Tracker application that enables users to create, manage, and monitor daily habits through a simple and intuitive interface. The application provides RESTful APIs for habit management and a lightweight frontend for interacting with the system.

## Overview

This project demonstrates the implementation of a RESTful backend using Express.js along with a responsive frontend built using HTML, CSS, and JavaScript. It focuses on CRUD operations, API integration, and clean project organization.

## Features

* Create new habits
* View all existing habits
* Record daily check-ins
* Automatically track habit streaks
* Delete habits
* RESTful API architecture
* Simple and responsive user interface

## Technology Stack

* **Backend:** Node.js, Express.js
* **Frontend:** HTML5, CSS3, JavaScript (ES6)
* **Data Storage:** JSON File
* **Version Control:** Git & GitHub

## Project Structure

```text
habit-tracker-api/
├── client/          # Frontend files
├── controllers/     # Request handling logic
├── data/            # Habit data storage
├── middleware/      # Custom middleware
├── models/          # Data models
├── routes/          # API routes
├── utils/           # Utility functions
├── server.js        # Application entry point
├── package.json
└── README.md
```

## Installation

1. Clone the repository.

```bash
git clone https://github.com/Rnegasri/habit-tracker-api.git
```

2. Navigate to the project directory.

```bash
cd habit-tracker-api
```

3. Install the required dependencies.

```bash
npm install
```

4. Start the application.

```bash
npm start
```

5. Open your browser and visit:

```text
http://localhost:3000
```

## API Endpoints

| Method | Endpoint                   | Description             |
| :----- | :------------------------- | :---------------------- |
| GET    | `/api/habits`              | Retrieve all habits     |
| POST   | `/api/habits`              | Create a new habit      |
| PATCH  | `/api/habits/:id/check-in` | Record a daily check-in |
| DELETE | `/api/habits/:id`          | Delete a habit          |

## Future Enhancements

* User authentication and authorization
* Database integration (MongoDB/MySQL)
* Habit reminders and notifications
* Analytics dashboard for habit progress
* Responsive mobile-first interface

## Author

**Nega Sri Radhakrishnan**

GitHub: https://github.com/Rnegasri
