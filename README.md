# HostelOps

HostelOps is a full-stack hostel complaint management and logging system designed to streamline issue resolution for students and administrators. Students can submit complaints and track their status, while administrators can review, manage, and update the status of these complaints. The system also includes automated email notifications to keep students informed of any updates.

## 🚀 Features

- **Role-Based Access Control:** Secure authentication for both Students and Administrators.
- **Complaint Management:** Students can create, categorize, and prioritize complaints. 
- **Admin Dashboard:** Administrators can view and update the status of all student complaints.
- **Automated Email Notifications:** Students receive immediate email alerts when the status of their complaint is updated by an admin.
- **Modern User Interface:** Built with React 19, Vite, and styled with Lucide React icons.

## 🛠️ Tech Stack

**Frontend:**
- React (v19.x)
- Vite
- Lucide React (Icons)
- JWT Decode (Authentication)

**Backend:**
- Node.js & Express
- SQLite3 (`better-sqlite3`)
- JSON Web Tokens (JWT) for secure authentication
- bcryptjs (Password hashing)
- Nodemailer (Email integration)

## 📁 Project Structure

```
HostelOps/
│
├── frontend/          # React application
│   ├── src/           # Components, pages, and context
│   ├── package.json   # Frontend dependency list
│   └── vite.config.js # Vite settings
│
└── backend/           # Express API and Database
    ├── database.js    # SQLite configuration and schema
    ├── index.js       # Main server and API routes
    ├── mailer.js      # Nodemailer setup for notifications
    ├── seed_admin.js  # Script to create default admin account
    └── package.json   # Backend dependence list
```

## ⚙️ Getting Started

Follow these steps to set up the project locally on your machine.

### Prerequisites
- [Node.js](https://nodejs.org/) installed
- A Gmail account with an **App Password** configured (for sending email notifications)

### 1. Database & Backend Setup
Navigate into the backend folder, install dependencies, and set up your environment:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory with the following configuration:
```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587

# Replace with your actual Gmail account and 16-character App Password
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password

# Authentication Secret
JWT_SECRET=super_secret_hostelops_key
PORT=5000
```

Seed the default administrator account:
```bash
node seed_admin.js
```
*(Default credentials: **Email:** `admin@hostelops.com` | **Password:** `adminpassword123`)*

Start the backend server:
```bash
node index.js
```

### 2. Frontend Setup
Open a new terminal, navigate into the frontend folder, and install dependencies:
```bash
cd frontend
npm install
```

Start the Vite development server:
```bash
npm run dev
```

Your React application will now be running on `http://localhost:5173`.
