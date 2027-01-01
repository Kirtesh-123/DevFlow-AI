const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");

const authRouter = require("./routes/auth.routes");
const projectRouter = require("./routes/project.routes");
const taskRouter = require("./routes/task.routes");
const analyticsRouter = require("./routes/analytics.routes");
const aiProjectorRouter = require("./routes/ai.projector.routes");
const ownerRouter = require("./routes/owner.routes");

const app = express();
const port = process.env.PORT || 3000;

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:5174",
      "https://devflow-ai-frontend-4bpn.onrender.com",
    ],
  }),
);

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({
    message: "DevFlow AI backend is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/projects", projectRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/ai-projector", aiProjectorRouter);
app.use("/api/owner", ownerRouter);

const startServer = async () => {
  try {
    await connectDB();

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("Server not started because MongoDB connection failed");
    process.exit(1);
  }
};

startServer();
