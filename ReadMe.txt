=========================================
DotDev - Local Development Setup Guide
=========================================

This project consists of two separate servers that need to run simultaneously:
1. The Express.js Backend (port 3001)
2. The Next.js Frontend (port 3000)

Here are the commands to start both servers locally.

-----------------------------------------
1. Start the Backend Server (API & Scraper)
-----------------------------------------
Open a new terminal and run:

    cd d:\RAJ\Project\DotDev\server
    npm install  (only needed the first time)
    npm run dev

What this does:
- Starts the Express API on http://localhost:3001
- Connects to MongoDB (DotDev database)
- Initializes the Firebase Admin SDK
- Starts the automated background scraper (runs every 30 minutes)

-----------------------------------------
2. Start the Frontend Server (Next.js UI)
-----------------------------------------
Open a SECOND new terminal and run:

    cd d:\RAJ\Project\DotDev\client
    npm install  (only needed the first time)
    npm run dev

What this does:
- Starts the Next.js frontend application
- Connects to the backend API
- View the app by opening: http://localhost:3000 in your browser

-----------------------------------------
Troubleshooting
-----------------------------------------
- If the frontend fails to fetch articles, ensure the backend is running.
- Ensure the `.env` file in the `server` directory and the `.env.local` file in the `client` directory are properly configured with your MongoDB and Firebase credentials.
