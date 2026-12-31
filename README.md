# DevFlow AI 🚀

**An AI-Powered Project Management Platform**

DevFlow AI is a full-stack project management application built using the MERN stack. It helps users organize projects, manage tasks, collaborate with team members, track progress, and get AI-powered project assistance using GroqCloud.

## ✨ Features

- **User Authentication** – Secure signup and login using JWT.
- **Project Management** – Create, update, view and delete projects.
- **Task Management** – Create, assign, update and track tasks.
- **Team Management** – Manage project team members.
- **AI Assistant** – Get AI-powered project assistance.
- **AI Projector** – Generate project plans and task breakdowns.
- **Analytics Dashboard** – View project and task insights.
- **Calendar** – Manage project deadlines and schedules.
- **Responsive UI** – Clean and user-friendly interface.

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- Tailwind CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

**AI Integration**
- GroqCloud API

## 📁 Project Structure

```text
DEVFLOW AI/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   └── pages/
    └── index.html
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Kirtesh-123/DevFlow-AI.git
cd DevFlow-AI
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder and configure:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
GROQ_API_KEY=your_groq_api_key
GROQ_URL=https://api.groq.com/openai/v1/chat/completions
GROQ_MODEL=openai/gpt-oss-120b
```

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## 🔐 Environment Variables

Never upload your actual API keys, database credentials, or JWT secrets to GitHub.

## 🎯 Project Goal

DevFlow AI aims to simplify project management by combining traditional project management tools with AI-powered assistance in one platform.

## 👨‍💻 Developer

**Kirtesh Jadhav**

GitHub: [Kirtesh-123](https://github.com/Kirtesh-123)

---

⭐ If you find this project interesting, consider giving it a star!
