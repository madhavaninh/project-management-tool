
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";

import connectDB from "./config/db.js";
import User from "./models/User.js";
import Project from "./models/Project.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";

dotenv.config();

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));

app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/comments", commentRoutes);

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Share Socket.IO instance with controllers
app.set("io", io);

// Authenticate Socket.IO connections
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("_id");

    if (!user) {
      return next(new Error("User not found"));
    }

    socket.data.userId = user._id.toString();

    next();
  } catch (error) {
    next(new Error("Invalid authentication token"));
  }
});

// Socket connections
io.on("connection", (socket) => {
  console.log("User connected:", socket.data.userId);

  // Join a project room
  socket.on("join_project", async (projectId) => {
    try {
      if (!mongoose.isValidObjectId(projectId)) {
        return socket.emit("socket_error", {
          message: "Invalid project ID"
        });
      }

      const project = await Project.findById(projectId);

      if (!project) {
        return socket.emit("socket_error", {
          message: "Project not found"
        });
      }

      const userId = socket.data.userId;

      const isMember =
        project.owner.toString() === userId ||
        project.members.some(
          (member) => member.toString() === userId
        );

      if (!isMember) {
        return socket.emit("socket_error", {
          message: "You do not have access to this project"
        });
      }

      const room = `project:${projectId}`;

      socket.join(room);

      socket.emit("joined_project", {
        projectId,
        message: "Successfully joined project room"
      });

      console.log(`${userId} joined ${room}`);

    } catch (error) {
      socket.emit("socket_error", {
        message: "Unable to join project"
      });
    }
  });

  // Leave a project room
  socket.on("leave_project", (projectId) => {
    if (!mongoose.isValidObjectId(projectId)) return;

    socket.leave(`project:${projectId}`);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.data.userId);
  });
});

// Test API
app.get("/", (req, res) => {
  res.json({
    message: "TaskFlow API is running successfully!"
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`TaskFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
