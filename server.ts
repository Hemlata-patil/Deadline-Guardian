/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

import {
  db,
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  saveDb,
  getDb
} from "./server/db";

import {
  getUserDashboard,
  getUserAnalytics,
  executeWhatIfSimulation,
  addFocusSession,
  getCalendarSchedule,
  refreshUserTaskRisks
} from "./server/business";

import { analyzeTaskRisk } from "./server/ai";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = 3000;

// Initialize Gemini Client lazily to avoid startup crashes if API key is missing
let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Middleware for JWT Authentications
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Authorization token required" });
  }

  const payload = verifyToken(token);
  if (!payload) {
    return res.status(403).json({ error: "Invalid or expired authorization token" });
  }

  const user = db.users.findOne({ _id: payload.userId });
  if (!user) {
    return res.status(401).json({ error: "Authenticated user not found" });
  }

  req.user = user;
  next();
}

// ---------------- AUTH API ROUTES ----------------

// POST /api/auth/register
app.post("/api/auth/register", (req, res) => {
  const { name, email, password, userType } = req.body;

  if (!name || !email || !password || !userType) {
    return res.status(400).json({ error: "All registration fields are required" });
  }

  const existing = db.users.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(400).json({ error: "User with this email already exists" });
  }

  try {
    const passwordHash = hashPassword(password);
    const chosenRole = userType === "professional" ? "professional" : "student";
    const user = db.users.insertOne({
      name,
      email: email.toLowerCase(),
      passwordHash,
      userType: chosenRole,
      role: chosenRole,
      avatar: `https://images.unsplash.com/photo-${chosenRole === "student" ? "1534528741775-53994a69daeb" : "1573496359142-b8d87734a5a2"}?auto=format&fit=crop&q=80&w=120`
    });

    const token = generateToken(user._id);
    res.status(201).json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        userType: user.userType,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error("Registration failed:", error);
    res.status(500).json({ error: "Internal registration error" });
  }
});

// POST /api/auth/login
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = db.users.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = generateToken(user._id);
  res.json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      userType: user.userType,
      role: user.role || user.userType,
      avatar: user.avatar
    }
  });
});

// POST /api/auth/logout
app.post("/api/auth/logout", (req, res) => {
  res.json({ success: true, message: "Logged out successfully" });
});

// GET /api/auth/me
app.get("/api/auth/me", authenticateToken, (req: any, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    userType: req.user.userType,
    role: req.user.role || req.user.userType,
    avatar: req.user.avatar,
    createdAt: req.user.createdAt,
    updatedAt: req.user.updatedAt
  });
});


// ---------------- BUSINESS REST API ROUTES (Protected) ----------------

// GET /api/dashboard
app.get("/api/dashboard", authenticateToken, async (req: any, res) => {
  try {
    const dashboardData = await getUserDashboard(req.user._id);
    res.json(dashboardData);
  } catch (error) {
    console.error("Dashboard calculation failed:", error);
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
});

// GET /api/analytics
app.get("/api/analytics", authenticateToken, async (req: any, res) => {
  try {
    const analyticsData = await getUserAnalytics(req.user._id);
    res.json(analyticsData);
  } catch (error) {
    console.error("Analytics calculations failed:", error);
    res.status(500).json({ error: "Failed to compute analytics" });
  }
});

// GET /api/notifications
app.get("/api/notifications", authenticateToken, (req: any, res) => {
  const notifs = db.notifications.find({ userId: req.user._id });
  res.json(notifs);
});

// PATCH /api/notifications/:id
app.patch("/api/notifications/:id", authenticateToken, (req: any, res) => {
  const updated = db.notifications.updateOne({ _id: req.params.id, userId: req.user._id }, { read: true });
  if (!updated) {
    return res.status(404).json({ error: "Notification not found" });
  }
  res.json(updated);
});

// PUT /api/notifications/:id/read (legacy compatible)
app.put("/api/notifications/:id/read", authenticateToken, (req: any, res) => {
  const updated = db.notifications.updateOne({ _id: req.params.id, userId: req.user._id }, { read: true });
  if (!updated) {
    return res.status(404).json({ error: "Notification not found" });
  }
  res.json(updated);
});

// POST /api/notifications/clear (legacy compatible)
app.post("/api/notifications/clear", authenticateToken, (req: any, res) => {
  db.notifications.deleteMany({ userId: req.user._id });
  res.json({ success: true });
});

// GET /api/focus
app.get("/api/focus", authenticateToken, (req: any, res) => {
  const sessions = db.sessions.find({ userId: req.user._id });
  res.json(sessions);
});

// POST /api/focus
app.post("/api/focus", authenticateToken, async (req: any, res) => {
  const { duration, taskId, notes } = req.body;
  if (!duration) {
    return res.status(400).json({ error: "Duration is required" });
  }

  try {
    const session = await addFocusSession(req.user._id, duration, taskId, notes);
    res.status(201).json(session);
  } catch (error) {
    console.error("Focus session addition failed:", error);
    res.status(500).json({ error: "Failed to record focus session" });
  }
});

// GET /api/calendar
app.get("/api/calendar", authenticateToken, async (req: any, res) => {
  try {
    const schedule = await getCalendarSchedule(req.user._id);
    res.json(schedule);
  } catch (error) {
    console.error("Calendar calculations failed:", error);
    res.status(500).json({ error: "Failed to load calendar schedule" });
  }
});

// POST /api/calendar
app.post("/api/calendar", authenticateToken, (req: any, res) => {
  const { taskId, proposedSlot } = req.body;
  if (!taskId || !proposedSlot) {
    return res.status(400).json({ error: "TaskId and proposed slot date are required" });
  }

  const updated = db.tasks.updateOne({ _id: taskId, userId: req.user._id }, {
    deadline: new Date(proposedSlot).toISOString()
  });

  if (!updated) {
    return res.status(404).json({ error: "Task not found" });
  }

  res.json({ success: true, updatedTask: updated });
});

// POST /api/ai/simulate (What-If Simulator)
app.post("/api/ai/simulate", authenticateToken, async (req: any, res) => {
  const { taskId, delayDays, taskData } = req.body;
  if (delayDays === undefined) {
    return res.status(400).json({ error: "delayDays parameter is required" });
  }

  try {
    const result = await executeWhatIfSimulation(req.user._id, taskId, Number(delayDays), taskData);
    res.json(result);
  } catch (error: any) {
    console.error("What-If Simulation failed:", error);
    res.status(500).json({ error: error.message || "Failed to execute simulator" });
  }
});

// GET /api/profile
app.get("/api/profile", authenticateToken, (req: any, res) => {
  const profile = db.profiles.findOne({ userId: req.user._id });
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(profile);
});

// PUT /api/profile
app.put("/api/profile", authenticateToken, (req: any, res) => {
  const { userType, bestWorkingHours, productiveDays } = req.body;
  const updates: any = {};
  if (userType) updates.userType = userType;
  if (bestWorkingHours) updates.bestWorkingHours = bestWorkingHours;
  if (productiveDays) updates.productiveDays = productiveDays;

  const updated = db.profiles.updateOne({ userId: req.user._id }, updates);
  if (!updated) {
    return res.status(404).json({ error: "Profile not found" });
  }

  // Update user model userType and role accordingly
  if (userType) {
    db.users.find().forEach(u => {
      if (u._id === req.user._id) {
        u.userType = userType;
        u.role = userType;
        u.updatedAt = new Date().toISOString();
      }
    });
    const fullDb = getDb();
    const userIndex = fullDb.users.findIndex(u => u._id === req.user._id);
    if (userIndex !== -1) {
      fullDb.users[userIndex].userType = userType;
      fullDb.users[userIndex].role = userType;
      fullDb.users[userIndex].updatedAt = new Date().toISOString();
      saveDb(fullDb);
    }
  }

  res.json(updated);
});


// ---------------- TASK ENDPOINTS (Protected) ----------------

// GET /api/tasks
app.get("/api/tasks", authenticateToken, async (req: any, res) => {
  const userTasks = db.tasks.find({ userId: req.user._id });
  res.json(userTasks);
});

// POST /api/tasks
app.post("/api/tasks", authenticateToken, async (req: any, res) => {
  const {
    title,
    description,
    category,
    priority,
    deadline,
    estimatedDuration,
    difficulty,
    tags,
    subtasks
  } = req.body;

  if (!title || !deadline) {
    return res.status(400).json({ error: "Title and deadline are required" });
  }

  try {
    const defaultHrs = estimatedDuration ? Number(estimatedDuration) : 2;
    const finalDifficulty = difficulty || "Medium";
    const finalTags = tags || [category || "General"];

    // Analyze task risk using Gemini/Fallback on task creation
    const riskAnalysis = await analyzeTaskRisk(
      title,
      description || "",
      deadline,
      defaultHrs,
      finalDifficulty,
      finalTags,
      req.user.userType
    );

    const createdTask = db.tasks.insertOne({
      userId: req.user._id,
      title,
      description: description || "",
      category: category || "Personal",
      priority: priority || "Medium",
      deadline: new Date(deadline).toISOString(),
      status: "Pending",
      riskPercentage: riskAnalysis.riskPercentage,
      riskReasoning: riskAnalysis.riskReasoning,
      rescuePlan: riskAnalysis.rescuePlan,
      emergencyPlan: riskAnalysis.emergencyPlan,
      estimatedDuration: defaultHrs,
      actualDuration: 0,
      difficulty: finalDifficulty,
      tags: finalTags,
      subtasks: subtasks || []
    });

    res.status(201).json(createdTask);
  } catch (error) {
    console.error("Failed to create task:", error);
    res.status(500).json({ error: "Failed to create task" });
  }
});

// PUT /api/tasks/:id
app.put("/api/tasks/:id", authenticateToken, async (req: any, res) => {
  const updates = req.body;
  const taskId = req.params.id;

  try {
    const updated = db.tasks.updateOne({ _id: taskId, userId: req.user._id }, updates);
    if (!updated) {
      return res.status(404).json({ error: "Task not found" });
    }

    // Refresh dynamic risk levels
    await refreshUserTaskRisks(req.user._id);

    const fresh = db.tasks.findOne({ _id: taskId, userId: req.user._id });
    res.json(fresh);
  } catch (error) {
    console.error("Failed to update task:", error);
    res.status(500).json({ error: "Failed to update task" });
  }
});

// DELETE /api/tasks/:id
app.delete("/api/tasks/:id", authenticateToken, (req: any, res) => {
  const deleted = db.tasks.deleteOne({ _id: req.params.id, userId: req.user._id });
  if (!deleted) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json({ success: true });
});

// POST /api/tasks/:id/rescue
app.post("/api/tasks/:id/rescue", authenticateToken, async (req: any, res) => {
  const task = db.tasks.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  // Refresh analysis to force-update rescue plan
  try {
    const analysis = await analyzeTaskRisk(
      task.title,
      task.description,
      task.deadline,
      task.estimatedDuration,
      task.difficulty,
      task.tags,
      req.user.userType
    );

    const updated = db.tasks.updateOne(
      { _id: task._id, userId: req.user._id },
      { rescuePlan: analysis.rescuePlan, riskPercentage: analysis.riskPercentage, riskReasoning: analysis.riskReasoning }
    );
    res.json(updated);
  } catch (error) {
    console.error("Failed to generate rescue plan:", error);
    res.status(500).json({ error: "Failed to generate rescue plan" });
  }
});

// POST /api/tasks/:id/emergency
app.post("/api/tasks/:id/emergency", authenticateToken, async (req: any, res) => {
  const task = db.tasks.findOne({ _id: req.params.id, userId: req.user._id });
  if (!task) {
    return res.status(404).json({ error: "Task not found" });
  }

  try {
    const analysis = await analyzeTaskRisk(
      task.title,
      task.description,
      task.deadline,
      task.estimatedDuration,
      task.difficulty,
      task.tags,
      req.user.userType
    );

    const updated = db.tasks.updateOne(
      { _id: task._id, userId: req.user._id },
      { emergencyPlan: analysis.emergencyPlan, riskPercentage: analysis.riskPercentage, riskReasoning: analysis.riskReasoning }
    );
    res.json(updated);
  } catch (error) {
    console.error("Failed to generate emergency plan:", error);
    res.status(500).json({ error: "Failed to generate emergency plan" });
  }
});

// GET /api/ai/patterns (Personalized diagnostics from AI recommendations)
app.get("/api/ai/patterns", authenticateToken, async (req: any, res) => {
  const profile = db.profiles.findOne({ userId: req.user._id });
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }

  try {
    const prompt = `Analyze this user's productivity history to give a personalized pattern brief.
User Type: ${profile.userType}
Streak: ${profile.streak} days
Completed Count: ${profile.completedCount}
Missed Count: ${profile.missedCount}
Total Focus Duration logged: ${profile.focusDuration} minutes

Return ONLY a valid JSON object without markdown wraps matching this schema:
{
  "focusSummary": "A sentence summarizing focus density based on focusDuration",
  "recommendedWindow": "Peak hours suggested window, e.g. '9:00 AM - 12:30 PM'",
  "customFeedback": "One coaching instruction sentence",
  "tips": [
    "Tip number one",
    "Tip number two",
    "Tip number three"
  ]
}`;

    const client = getAi();
    if (!client) {
      throw new Error("Gemini API Client is not configured. Please supply GEMINI_API_KEY.");
    }
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const data = JSON.parse(response.text || "{}");
    res.json({
      focusSummary: data.focusSummary || "Focus sessions are steady. High discipline shown.",
      recommendedWindow: data.recommendedWindow || "9:00 AM - 1:00 PM",
      customFeedback: data.customFeedback || "Consistency is high. Work on high-difficulty tasks early.",
      tips: data.tips || [
        "Schedule high priority items during morning peak periods",
        "Keep focus sessions to 25 minute intervals",
        "Perform a daily end-of-day deadline check"
      ]
    });
  } catch (error) {
    console.error("Failed to retrieve productivity patterns:", error);
    // Safe mock fallback response
    res.json({
      focusSummary: "Dynamic focus patterns show solid momentum. High productivity index.",
      recommendedWindow: "9:00 AM - 1:00 PM",
      customFeedback: "Focus is highly concentrated. Tackle hard objectives before noon.",
      tips: [
        "Take a mandatory 5 minute step-away break between study sprints",
        "Isolate distracting browser notifications in peak focus slots",
        "Log a 25-minute Pomodoro block every day to preserve streak levels"
      ]
    });
  }
});

// POST /api/ai/extract (AI Email Extraction and Task Creator)
app.post("/api/ai/extract", authenticateToken, async (req: any, res) => {
  const { textContent } = req.body;

  if (!textContent) {
    return res.status(400).json({ error: "Text content is required" });
  }

  try {
    const prompt = `Extract commitments, deadlines, tasks, assignments, and meetings from the text below. 
Current Local Date/Time: ${new Date().toISOString()} (Assume the year is 2026).
Text Content:
"""
${textContent}
"""

Instructions:
Extract up to 3 distinct tasks. For each task, estimate priority ("Low" | "Medium" | "High"), category ("Academic" | "Work" | "Finance" | "Meeting" | "Personal"), a clear title, a description, and:
- estimatedDuration (in hours, minimum 1)
- difficulty ("Easy" | "Medium" | "Hard")
- tags (array of string tags)

Provide the estimated deadline as an ISO string. If the text says e.g. "by Monday morning", calculate the future Monday date based on current time ${new Date().toISOString()}.

Return ONLY a valid JSON array of objects without markdown wraps conforming to this schema:
[
  {
    "title": "Task title",
    "description": "Full details extracted from text",
    "category": "Academic" | "Work" | "Finance" | "Meeting" | "Personal",
    "priority": "Low" | "Medium" | "High",
    "deadline": "ISO date string",
    "estimatedDuration": 3,
    "difficulty": "Easy" | "Medium" | "Hard",
    "tags": ["Tag1", "Tag2"]
  }
]`;

    const client = getAi();
    if (!client) {
      throw new Error("Gemini API Client is not configured. Please supply GEMINI_API_KEY.");
    }
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text || "[]";
    const parsedTasks = JSON.parse(rawText.trim());
    
    const importedTasks = [];
    for (const raw of parsedTasks) {
      const defaultHrs = raw.estimatedDuration ? Number(raw.estimatedDuration) : 3;
      const finalDifficulty = raw.difficulty || "Medium";
      const finalTags = raw.tags || [raw.category || "General"];

      const riskAnalysis = await analyzeTaskRisk(
        raw.title,
        raw.description || "",
        raw.deadline,
        defaultHrs,
        finalDifficulty,
        finalTags,
        req.user.userType
      );

      const newTask = db.tasks.insertOne({
        userId: req.user._id,
        title: raw.title || "Extracted Deadline",
        description: raw.description || "",
        category: raw.category || "Personal",
        priority: raw.priority || "Medium",
        deadline: raw.deadline || new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        status: "Pending",
        riskPercentage: riskAnalysis.riskPercentage,
        riskReasoning: riskAnalysis.riskReasoning,
        rescuePlan: riskAnalysis.rescuePlan,
        emergencyPlan: riskAnalysis.emergencyPlan,
        estimatedDuration: defaultHrs,
        actualDuration: 0,
        difficulty: finalDifficulty,
        tags: finalTags,
        subtasks: []
      });

      importedTasks.push(newTask);
    }

    res.json(importedTasks);
  } catch (error) {
    console.error("Deadline extraction failed:", error);
    res.status(500).json({ error: "Failed to extract deadlines using Gemini API" });
  }
});


// ---------------- SERVER AND VITE SERVING SETUP ----------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Deadline Guardian AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
