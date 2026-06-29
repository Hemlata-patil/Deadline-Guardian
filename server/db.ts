/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const DB_PATH = path.join(process.cwd(), "data", "mongodb_atlas.json");
const JWT_SECRET = process.env.JWT_SECRET || "deadline_guardian_super_secret_key_2026";

export interface UserDB {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  userType: "student" | "professional";
  role: "student" | "professional";
  avatar: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDB {
  _id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  priority: "Low" | "Medium" | "High";
  deadline: string;
  status: "Pending" | "Completed";
  riskPercentage: number;
  riskReasoning: string;
  rescuePlan?: string;
  emergencyPlan?: string;
  estimatedDuration: number; // in hours
  actualDuration?: number; // in hours
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  subtasks: { title: string; completed: boolean }[];
  createdAt: string;
  updatedAt: string;
}

export interface FocusSessionDB {
  _id: string;
  userId: string;
  taskId?: string;
  taskTitle?: string;
  duration: number; // in minutes
  timestamp: string;
  notes?: string;
}

export interface ProductivityProfileDB {
  _id: string;
  userId: string;
  userType: "student" | "professional";
  bestWorkingHours: {
    start: string;
    end: string;
  };
  productiveDays: {
    day: string;
    score: number;
  }[];
  focusDuration: number;
  score: number;
  streak: number;
  completedCount: number;
  missedCount: number;
}

export interface NotificationDB {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "warning" | "info" | "success";
  read: boolean;
  createdAt: string;
}

export interface AIRecommendationDB {
  _id: string;
  userId: string;
  recommendation: string;
  createdAt: string;
}

export interface TaskHistoryDB {
  _id: string;
  taskId: string;
  action: string;
  timestamp: string;
}

export interface MongoCollections {
  users: UserDB[];
  tasks: TaskDB[];
  sessions: FocusSessionDB[];
  profiles: ProductivityProfileDB[];
  notifications: NotificationDB[];
  recommendations: AIRecommendationDB[];
  taskHistory: TaskHistoryDB[];
}

// Ensure the directory and DB file exist
function ensureDatabase() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (!fs.existsSync(DB_PATH)) {
    const now = new Date().toISOString();

    // Generate static salt/hash for judge guest password "deadlineguardian"
    const salt = "salt123";
    const passwordHash = crypto.createHmac("sha256", salt).update("deadlineguardian").digest("hex");
    const fullPasswordHash = `${salt}:${passwordHash}`;

    // Seed User (Jane Doe - Judge Account)
    const judgeUser: UserDB = {
      _id: "user-judge",
      name: "Jane Doe (Judge)",
      email: "judge@deadlineguardian.ai",
      passwordHash: fullPasswordHash,
      userType: "student",
      role: "student",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
      createdAt: now,
      updatedAt: now,
    };

    // Seed Tasks (relative to current time)
    const refDate = new Date();
    const t1 = new Date(refDate.getTime() + 14 * 60 * 60 * 1000).toISOString(); // 14 hours
    const t2 = new Date(refDate.getTime() + 38 * 60 * 60 * 1000).toISOString(); // 38 hours
    const t3 = new Date(refDate.getTime() + 72 * 60 * 60 * 1000).toISOString(); // 3 days
    const t4 = new Date(refDate.getTime() - 24 * 60 * 60 * 1000).toISOString(); // Completed yesterday

    const initialTasks: TaskDB[] = [
      {
        _id: "task-1",
        userId: "user-judge",
        title: "Submit Final Capstone Project Proposal",
        description: "Submit the final 5-page research proposal for the machine learning project, including database schemas, methodology, and list of references.",
        category: "Academic",
        priority: "High",
        deadline: t1,
        status: "Pending",
        riskPercentage: 85,
        riskReasoning: "With only 14 hours remaining and a complex research paper required, you are at extremely high risk of missing the deadline.",
        estimatedDuration: 12,
        actualDuration: 0,
        difficulty: "Hard",
        tags: ["Machine Learning", "Academic", "Capstone"],
        subtasks: [
          { title: "Define machine learning model architecture", completed: true },
          { title: "Write methodology section", completed: false },
          { title: "Compile references list", completed: false },
          { title: "Review draft and format PDF", completed: false }
        ],
        rescuePlan: "### 🚨 AI EMERGENCY RESCUE PLAN\n\n1. **Stop Polishing, Start Outlining**: Write down the 5 core section headers immediately.\n2. **Delay Low-priority tasks**: Push off tonight's personal chores.\n3. **Immediate Action**: Spend the next 2 hours writing a rough draft of the methodology section.",
        emergencyPlan: "### ⏱️ MINUTE-BY-MINUTE ATTACK PLAN\n\n* **00:00 - 00:30 (30 mins)**: Draft the Abstract and Introduction sections.\n* **00:30 - 01:15 (45 mins)**: Write down core system architecture and database diagrams.\n* **01:15 - 02:30 (75 mins)**: Flesh out the methodology and schedule.",
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: "task-2",
        userId: "user-judge",
        title: "Venture Pitch Deck Slides Draft",
        description: "Complete the initial 10-slide pitch deck for Hackathon investors. Highlight the problem, financial projections, and marketing strategies.",
        category: "Work",
        priority: "High",
        deadline: t2,
        status: "Pending",
        riskPercentage: 55,
        riskReasoning: "You have 38 hours remaining. You have completed similar slide decks in 4 hours on average, but procrastinating on financial modeling might delay you.",
        estimatedDuration: 5,
        actualDuration: 0,
        difficulty: "Medium",
        tags: ["Pitch Deck", "Hackathon", "Slides"],
        subtasks: [
          { title: "Draft problem and solution slides", completed: true },
          { title: "Calculate 3-year financial projections", completed: false },
          { title: "Design marketing slide", completed: false }
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: "task-3",
        userId: "user-judge",
        title: "Pay Server Infrastructure Invoice",
        description: "Pay the monthly billing cycle cloud hosting invoice to prevent staging server suspension.",
        category: "Finance",
        priority: "Medium",
        deadline: t3,
        status: "Pending",
        riskPercentage: 15,
        riskReasoning: "The payment takes less than 5 minutes. The risk of missing this is very low as long as you complete it during your morning review.",
        estimatedDuration: 0.5,
        actualDuration: 0,
        difficulty: "Easy",
        tags: ["Invoice", "Server", "Operations"],
        subtasks: [
          { title: "Verify line-item charges", completed: false },
          { title: "Process payment via credit card", completed: false }
        ],
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: "task-4",
        userId: "user-judge",
        title: "Midterm Biology Study Review",
        description: "Study Chapters 4 to 8 of Molecular Cell Biology for the upcoming midterm exam.",
        category: "Academic",
        priority: "High",
        deadline: t4,
        status: "Completed",
        riskPercentage: 0,
        riskReasoning: "Task completed ahead of schedule.",
        estimatedDuration: 6,
        actualDuration: 6,
        difficulty: "Medium",
        tags: ["Biology", "Study", "Chapters-4-8"],
        subtasks: [
          { title: "Review Chapter 4 notes", completed: true },
          { title: "Complete practice quizzes", completed: true }
        ],
        createdAt: now,
        updatedAt: now,
      }
    ];

    // Seed focus sessions
    const initialSessions: FocusSessionDB[] = [
      {
        _id: "session-1",
        userId: "user-judge",
        taskId: "task-1",
        taskTitle: "Submit Final Capstone Project Proposal",
        duration: 25,
        timestamp: new Date(refDate.getTime() - 2 * 60 * 60 * 1000).toISOString(),
        notes: "Completed ML architecture outline draft. High focus."
      },
      {
        _id: "session-2",
        userId: "user-judge",
        taskId: "task-2",
        taskTitle: "Venture Pitch Deck Slides Draft",
        duration: 50,
        timestamp: new Date(refDate.getTime() - 24 * 60 * 60 * 1000).toISOString(),
        notes: "Worked on problem statement slide. Good flow."
      }
    ];

    // Seed Productivity Profile
    const initialProfile: ProductivityProfileDB = {
      _id: "profile-judge",
      userId: "user-judge",
      userType: "student",
      bestWorkingHours: {
        start: "09:00",
        end: "13:00"
      },
      productiveDays: [
        { day: "Tuesday", score: 85 },
        { day: "Thursday", score: 90 },
        { day: "Saturday", score: 75 }
      ],
      focusDuration: 25,
      score: 82,
      streak: 6,
      completedCount: 14,
      missedCount: 1
    };

    // Seed Notifications
    const initialNotifications: NotificationDB[] = [
      {
        _id: "notif-1",
        userId: "user-judge",
        title: "High Risk Warning: Capstone Proposal",
        message: "Your Capstone Project Proposal is due in 14 hours and is at 85% risk of being missed! Trigger AI Rescue Plan.",
        type: "warning",
        read: false,
        createdAt: new Date(refDate.getTime() - 30 * 60 * 1000).toISOString(),
      },
      {
        _id: "notif-2",
        userId: "user-judge",
        title: "Welcome to Deadline Guardian AI!",
        message: "Your professional productivity companion is ready. Start by organizing tasks or using the What-If Simulator.",
        type: "info",
        read: false,
        createdAt: new Date(refDate.getTime() - 2 * 3600 * 1000).toISOString(),
      }
    ];

    // Seed AI Recommendations
    const initialRecommendations: AIRecommendationDB[] = [
      {
        _id: "rec-1",
        userId: "user-judge",
        recommendation: "### 💡 Weekly AI Diagnostic\n\n* **Your Peak Window**: Tuesdays and Thursdays between **9:00 AM - 1:00 PM** are highly productive. Focus on complex Hard tasks during these intervals.\n* **Cognitive Fatigue Trigger**: You show a 20% completion drop on Friday afternoons. We recommend scheduling only Low-priority admin tasks during this period.\n* **Action Item**: Complete 'Submit Final Capstone Project Proposal' before 1:00 PM to maximize work-rate patterns.",
        createdAt: new Date(refDate.getTime() - 12 * 3600 * 1000).toISOString(),
      }
    ];

    // Seed Task History
    const initialTaskHistory: TaskHistoryDB[] = [
      {
        _id: "history-1",
        taskId: "task-1",
        action: "Created with high risk forecast (85%)",
        timestamp: new Date(refDate.getTime() - 4 * 3600 * 1000).toISOString(),
      },
      {
        _id: "history-2",
        taskId: "task-4",
        action: "Completed ahead of schedule",
        timestamp: new Date(refDate.getTime() - 24 * 3600 * 1000).toISOString(),
      }
    ];

    const collections: MongoCollections = {
      users: [judgeUser],
      tasks: initialTasks,
      sessions: initialSessions,
      profiles: [initialProfile],
      notifications: initialNotifications,
      recommendations: initialRecommendations,
      taskHistory: initialTaskHistory,
    };

    fs.writeFileSync(DB_PATH, JSON.stringify(collections, null, 2));
  }
}

// Load database collections
export function getDb(): MongoCollections {
  ensureDatabase();
  try {
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to parse MongoDB Atlas simulated file. Re-initializing...", error);
    fs.unlinkSync(DB_PATH);
    ensureDatabase();
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(raw);
  }
}

// Write database collections
export function saveDb(data: MongoCollections) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Database helper operations to mimic real MongoDB Atlas operations
export const db = {
  users: {
    find: (filter?: Partial<UserDB>) => {
      const all = getDb().users;
      if (!filter) return all;
      return all.filter(u => Object.entries(filter).every(([key, value]) => u[key as keyof UserDB] === value));
    },
    findOne: (filter: Partial<UserDB>) => {
      const all = getDb().users;
      return all.find(u => Object.entries(filter).every(([key, value]) => u[key as keyof UserDB] === value)) || null;
    },
    insertOne: (user: Omit<UserDB, "_id" | "createdAt" | "updatedAt">) => {
      const store = getDb();
      const _id = "user-" + crypto.randomBytes(8).toString("hex");
      const now = new Date().toISOString();
      const newUser: UserDB = { ...user, _id, createdAt: now, updatedAt: now };
      store.users.push(newUser);

      // Automatically create a default profile for the user
      const newProfile: ProductivityProfileDB = {
        _id: "profile-" + crypto.randomBytes(8).toString("hex"),
        userId: _id,
        userType: user.userType,
        bestWorkingHours: { start: "09:00", end: "13:00" },
        productiveDays: [
          { day: "Monday", score: 80 },
          { day: "Tuesday", score: 85 },
          { day: "Wednesday", score: 80 },
          { day: "Thursday", score: 90 },
          { day: "Friday", score: 70 },
        ],
        focusDuration: 25,
        score: 80,
        streak: 0,
        completedCount: 0,
        missedCount: 0,
      };
      store.profiles.push(newProfile);

      // Automatically create a welcome notification
      const welcomeNotification: NotificationDB = {
        _id: "notif-" + crypto.randomBytes(8).toString("hex"),
        userId: _id,
        title: "Welcome, " + user.name + "!",
        message: "You have registered successfully! Organize your tasks, calculate dynamic risks, or simulate different scenarios.",
        type: "success",
        read: false,
        createdAt: now,
      };
      store.notifications.push(welcomeNotification);

      saveDb(store);
      return newUser;
    },
  },

  tasks: {
    find: (filter: { userId?: string; status?: string }) => {
      const all = getDb().tasks;
      return all.filter(t => {
        if (filter.userId && t.userId !== filter.userId) return false;
        if (filter.status && t.status !== filter.status) return false;
        return true;
      });
    },
    findOne: (filter: { _id: string; userId?: string }) => {
      const all = getDb().tasks;
      return all.find(t => {
        if (t._id !== filter._id) return false;
        if (filter.userId && t.userId !== filter.userId) return false;
        return true;
      }) || null;
    },
    insertOne: (task: Omit<TaskDB, "_id" | "createdAt" | "updatedAt">) => {
      const store = getDb();
      const _id = "task-" + crypto.randomBytes(8).toString("hex");
      const now = new Date().toISOString();
      const newTask: TaskDB = { ...task, _id, createdAt: now, updatedAt: now };
      store.tasks.unshift(newTask);

      // Log task creation in task history
      const historyItem: TaskHistoryDB = {
        _id: "history-" + crypto.randomBytes(8).toString("hex"),
        taskId: _id,
        action: "Created",
        timestamp: now,
      };
      store.taskHistory.unshift(historyItem);

      saveDb(store);
      return newTask;
    },
    updateOne: (filter: { _id: string; userId?: string }, updates: Partial<TaskDB>) => {
      const store = getDb();
      const index = store.tasks.findIndex(t => {
        if (t._id !== filter._id) return false;
        if (filter.userId && t.userId !== filter.userId) return false;
        return true;
      });
      if (index === -1) return null;

      const existing = store.tasks[index];
      const updated = { ...existing, ...updates, updatedAt: new Date().toISOString() };
      store.tasks[index] = updated;

      // Log history if action happened
      let action = "Updated";
      if (updates.status === "Completed" && existing.status !== "Completed") {
        action = "Completed";
      } else if (updates.status === "Pending" && existing.status === "Completed") {
        action = "Reopened";
      } else if (updates.deadline && updates.deadline !== existing.deadline) {
        action = "Postponed / Rescheduled";
      }

      const historyItem: TaskHistoryDB = {
        _id: "history-" + crypto.randomBytes(8).toString("hex"),
        taskId: existing._id,
        action,
        timestamp: new Date().toISOString(),
      };
      store.taskHistory.unshift(historyItem);

      saveDb(store);
      return updated;
    },
    deleteOne: (filter: { _id: string; userId: string }) => {
      const store = getDb();
      const originalCount = store.tasks.length;
      store.tasks = store.tasks.filter(t => !(t._id === filter._id && t.userId === filter.userId));
      
      // Remove associated task histories
      store.taskHistory = store.taskHistory.filter(h => h.taskId !== filter._id);

      saveDb(store);
      return store.tasks.length < originalCount;
    },
  },

  sessions: {
    find: (filter: { userId: string }) => {
      return getDb().sessions.filter(s => s.userId === filter.userId);
    },
    insertOne: (session: Omit<FocusSessionDB, "_id">) => {
      const store = getDb();
      const _id = "session-" + crypto.randomBytes(8).toString("hex");
      const newSession = { ...session, _id };
      store.sessions.unshift(newSession);
      saveDb(store);
      return newSession;
    }
  },

  profiles: {
    findOne: (filter: { userId: string }) => {
      return getDb().profiles.find(p => p.userId === filter.userId) || null;
    },
    updateOne: (filter: { userId: string }, updates: Partial<ProductivityProfileDB>) => {
      const store = getDb();
      const index = store.profiles.findIndex(p => p.userId === filter.userId);
      if (index === -1) return null;

      const updated = { ...store.profiles[index], ...updates };
      store.profiles[index] = updated;
      saveDb(store);
      return updated;
    },
  },

  notifications: {
    find: (filter: { userId: string }) => {
      return getDb().notifications.filter(n => n.userId === filter.userId);
    },
    insertOne: (notification: Omit<NotificationDB, "_id" | "createdAt">) => {
      const store = getDb();
      const _id = "notif-" + crypto.randomBytes(8).toString("hex");
      const newNotif = { ...notification, _id, createdAt: new Date().toISOString() };
      store.notifications.unshift(newNotif);
      saveDb(store);
      return newNotif;
    },
    updateOne: (filter: { _id: string; userId: string }, updates: Partial<NotificationDB>) => {
      const store = getDb();
      const index = store.notifications.findIndex(n => n._id === filter._id && n.userId === filter.userId);
      if (index === -1) return null;

      const updated = { ...store.notifications[index], ...updates };
      store.notifications[index] = updated;
      saveDb(store);
      return updated;
    },
    deleteMany: (filter: { userId: string }) => {
      const store = getDb();
      store.notifications = store.notifications.filter(n => n.userId !== filter.userId);
      saveDb(store);
      return true;
    }
  },

  recommendations: {
    find: (filter: { userId: string }) => {
      return getDb().recommendations.filter(r => r.userId === filter.userId);
    },
    insertOne: (rec: Omit<AIRecommendationDB, "_id" | "createdAt">) => {
      const store = getDb();
      const _id = "rec-" + crypto.randomBytes(8).toString("hex");
      const newRec = { ...rec, _id, createdAt: new Date().toISOString() };
      store.recommendations.unshift(newRec);
      saveDb(store);
      return newRec;
    }
  },

  taskHistory: {
    find: (filter: { taskId: string }) => {
      return getDb().taskHistory.filter(h => h.taskId === filter.taskId);
    },
    findAll: () => {
      return getDb().taskHistory;
    }
  }
};

// Authentication utilities
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;
  const testHash = crypto.createHmac("sha256", salt).update(password).digest("hex");
  return testHash === hash;
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}
