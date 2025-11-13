📘 Learnora Connect — Peer-to-Peer Learning & Collaboration Platform

Learnora Connect is a modern peer-to-peer learning platform designed to help students collaborate, compete, and grow together.
It enables users to connect globally, join study circles, compete in coding contests, share resources, and learn interactively through a clean and intuitive interface.

🌟 Features
🔹 1. Peer-to-Peer Learning

Students can connect with each other

Create study groups

Share knowledge & resources

🔹 2. Real-Time Collaboration

Interactive communication (chat / sessions)

Collaborative learning spaces

🔹 3. Study Circles

Join topic-based rooms (DSA, Web Dev, ML etc.)

Schedule group discussions

🔹 4. Google OAuth Login

Easy & secure login with Google

Role-based access (Student / Mentor)

🔹 5. User Dashboard

View profile, learning goals, progress

Quick access to groups & activities

🔹 6. Leaderboards & Contests

Compete with learners globally

Earn XP and achievements

🏗️ Tech Stack
Frontend

React.js

Vite

Tailwind CSS

Axios

Google OAuth Client

Backend

Node.js + Express

MongoDB / Mongoose

JWT Authentication

Google OAuth APIs

Other Tools

Git & GitHub

Postman

Cloud Deployment (optional)

⚙️ Installation & Setup
📁 1. Clone the Repository
git clone https://github.com/YOUR_USERNAME/Learnora-Connect.git
cd learnora-connect

🖥️ 2. Frontend Setup
cd frontend
npm install


Create a .env file:

VITE_GOOGLE_CLIENT_ID=your_client_id_here


Run the frontend:

npm run dev

🧩 3. Backend Setup
cd backend
npm install


Create a .env file:

GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_secret_here
MONGO_URI=your_mongodb_url
JWT_SECRET=your_jwt_secret


Start the backend:

npm start

🔐 Environment Variables (Important)

Your project requires the following environment variables:

Frontend .env
VITE_GOOGLE_CLIENT_ID=

Backend .env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
MONGO_URI=
JWT_SECRET=


🚫 Never commit .env files to GitHub
Add them to .gitignore.

📚 Folder Structure
learnora-connect/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── .env
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── .env
│
└── README.md

🚀 Future Enhancements

AI-based study partner recommendation

Video rooms for live study sessions

Skill badges & certified course-track

Integrated code editor

Public API for developers

🤝 Contributing
Pull requests are welcome!
Please make sure to follow the contribution guidelines and use clean commit messages.

🛡️ License
This project is licensed under the MIT License.

