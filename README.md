# ticketing-system
The project includes a front-end where users can create and manage tickets, and a back-end API built with Python and Flask that stores the data in a SQLite database.

Features:
Create new tickets with a title, description, and priority level
View all tickets in a clean table layout
Update ticket status (Open → In Progress → Closed)
Click a ticket to view full details in a modal window
Search tickets by keyword
Filter by status or priority
Sort by date created, priority, or title
SQLite database for storing ticket data
Fully local setup — easy to run and modify

Technologies Used:
Frontend:
HTML
CSS
JavaScript

Backend:
Python
Flask
Flask-CORS
SQLite

How to Run This Project
1. Start the backend
Open a terminal in the Backend folder:

.\.venv\Scripts\Activate.ps1
python app.py
The server will start on:

http://127.0.0.1:5000
2. Open the frontend
Open the Frontend/index.html file in a browser, or serve it using Live Server in VS Code.

The frontend will automatically connect to the Flask API.

Project Structure
ticketing-system/
│
├── Backend/
│   ├── app.py
│   ├── tickets.db (created automatically)
│   └── .venv/
│
└── Frontend/
    ├── index.html
    ├── style.css
    └── app.js


What I learned from this project from start to current state 11-17-25:
- How to build a full stack project from scratch
- Connecting a JavaScript frontend to a Python API
- Handling GET, POST, and PUT requests
- Managing a SQLite database
- Organizing project files and working inside virtual environments
- Using filters, sorting, and dynamic views on the frontend

Work in progress so will be adding new improvements including:
- Add the ability to delete tickets
- Add user authentication
- Add a “due date” or “assigned to” field
- Add dark mode/theme toggle
