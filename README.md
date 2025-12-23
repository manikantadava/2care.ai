# Digital Health Wallet

A comprehensive Digital Health Wallet application for managing medical reports, tracking vitals, and sharing health information securely.

## Features

- **User Authentication**: Secure Login and Registration.
- **Health Reports**: Upload, view, and download medical reports (PDF, Images).
- **Vitals Tracking**: Record and visualize health vitals (Blood Pressure, Heart Rate, etc.).
- **Sharing**: Securely share reports with other users via email with "Viewer" or "Owner" access.
- **Dashboard**: Interactive dashboard for quick overview and actions.

## Prerequisites

- **Node.js**: v14.0.0 or higher
- **npm**: v6.0.0 or higher

## Project Structure

- `backend/`: Node.js/Express backend with SQLite database.
- `frontend/`: React frontend application.

## Installation

1.  **Backend Setup**
    ```bash
    cd backend
    npm install
    ```

2.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    ```

## Running the Application

To run the full application, you need to start both the backend and frontend servers.

### 1. Start Backend Server
Open a terminal and run:
```bash
cd backend
npm run dev
```
The server will start on **http://localhost:5000**.

### 2. Start Frontend Server
Open a *new* terminal window and run:
```bash
cd frontend
npm start
```
The application will open in your browser at **http://localhost:3000**.

## How to Run the Verification Task

We have included scripts to automatically verify the core functionalities, specifically the Sharing feature flow.

### Backend Verification Script
This script verifies the entire sharing lifecycle: User Registration -> Report Upload -> Grant Access -> Verify Recipient Access.

To run this task:
1.  Ensure the backend server is **NOT** running on port 5000 (or the script might conflict if it tries to bind, though currently it hits the API so the server *should* be running if it's an integration test. *Correction*: The script `verify_flow.js` makes HTTP requests to `http://localhost:5000`. So the **Backend Server MUST be running**).

2.  **Step 1**: Start the Backend Server (if not already running).
    ```bash
    cd backend
    npm run dev
    ```

3.  **Step 2**: Open a new terminal and run the verification script:
    ```bash
    cd backend
    node verify_flow.js
    ```

**Expected Output:**
You should see logs indicating success:
```
[TEST] ✅ SUCCESS: User B found the shared report!
```

## Technologies Used

- **Frontend**: React, React Router, Recharts, Axios
- **Backend**: Node.js, Express, SQLite, JWT Authentication
- **Database**: SQLite3
