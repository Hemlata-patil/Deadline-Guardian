/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, TaskDB, NotificationDB, FocusSessionDB, ProductivityProfileDB, saveDb, getDb } from "./db";
import { analyzeTaskRisk, simulateWhatIfDelay, generateWeeklyDiagnostics } from "./ai";

/**
 * Recalculates all task risk percentages for a user dynamically.
 * Automatically triggers high-risk notifications if a risk grows above 70%.
 */
export async function refreshUserTaskRisks(userId: string) {
  const tasks = db.tasks.find({ userId });
  const profile = db.profiles.findOne({ userId });
  const userType = profile?.userType || "student";

  for (const task of tasks) {
    if (task.status === "Completed") {
      if (task.riskPercentage !== 0) {
        db.tasks.updateOne({ _id: task._id, userId }, { riskPercentage: 0, riskReasoning: "Completed" });
      }
      continue;
    }

    // Refresh risk dynamically
    try {
      const analysis = await analyzeTaskRisk(
        task.title,
        task.description,
        task.deadline,
        task.estimatedDuration,
        task.difficulty,
        task.tags,
        userType
      );

      db.tasks.updateOne({ _id: task._id, userId }, {
        riskPercentage: analysis.riskPercentage,
        riskReasoning: analysis.riskReasoning,
        rescuePlan: analysis.rescuePlan,
        emergencyPlan: analysis.emergencyPlan
      });

      // If risk is high (>=75%) and no active notification exists, create one
      if (analysis.riskPercentage >= 75) {
        const activeNotifs = db.notifications.find({ userId });
        const hasWarning = activeNotifs.some(n => n.message.includes(task.title) && !n.read && n.type === "warning");
        if (!hasWarning) {
          db.notifications.insertOne({
            userId,
            title: `Deadline Risk Alert: ${task.title}`,
            message: `CRITICAL RISK (${analysis.riskPercentage}%). Your task "${task.title}" is due soon. Check the Rescue Plan now!`,
            type: "warning",
            read: false,
          });
        }
      }
    } catch (e) {
      console.error(`Failed to analyze task risk for task ${task._id}:`, e);
    }
  }
}

/**
 * Get comprehensive dashboard view for a user.
 */
export async function getUserDashboard(userId: string) {
  // Always trigger a fast background refresh of risk levels to keep them perfectly fresh
  await refreshUserTaskRisks(userId);

  const allTasks = db.tasks.find({ userId });
  const profile = db.profiles.findOne({ userId });
  const notifications = db.notifications.find({ userId }).filter(n => !n.read);
  const recommendations = db.recommendations.find({ userId });

  const pendingTasks = allTasks.filter(t => t.status === "Pending");
  const completedTasks = allTasks.filter(t => t.status === "Completed");

  // Sort pending tasks by risk percentage descending
  const urgentTasks = [...pendingTasks].sort((a, b) => b.riskPercentage - a.riskPercentage);

  // Generate automated AI recommendations if empty or outdated
  let latestRecommendation = recommendations[0]?.recommendation || "";
  if (!latestRecommendation && profile) {
    latestRecommendation = await generateWeeklyDiagnostics(
      "User",
      profile.userType,
      profile.score,
      profile.streak,
      profile.completedCount,
      profile.missedCount,
      profile.bestWorkingHours
    );
    db.recommendations.insertOne({
      userId,
      recommendation: latestRecommendation
    });
  }

  return {
    profile: {
      userType: profile?.userType || "student",
      score: profile?.score || 80,
      streak: profile?.streak || 0,
      completedCount: completedTasks.length,
      pendingCount: pendingTasks.length,
      bestWorkingHours: profile?.bestWorkingHours || { start: "09:00", end: "13:00" }
    },
    urgentTasks: urgentTasks.slice(0, 3),
    notifications: notifications.slice(0, 5),
    latestRecommendation,
    taskStats: {
      total: allTasks.length,
      pending: pendingTasks.length,
      completed: completedTasks.length,
    }
  };
}

/**
 * Compute deep analytics and score metrics for active visualizations.
 */
export async function getUserAnalytics(userId: string) {
  const tasks = db.tasks.find({ userId });
  const sessions = db.sessions.find({ userId });
  const profile = db.profiles.findOne({ userId });

  const pending = tasks.filter(t => t.status === "Pending");
  const completed = tasks.filter(t => t.status === "Completed");

  // Group tasks by category
  const categories = ["Academic", "Work", "Finance", "Meeting", "Personal"];
  const categoryDistribution = categories.map(cat => {
    const totalCat = tasks.filter(t => t.category === cat).length;
    const completedCat = completed.filter(t => t.category === cat).length;
    return {
      name: cat,
      value: totalCat,
      completed: completedCat
    };
  }).filter(c => c.value > 0);

  // Focus history grouping (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  }).reverse();

  const focusMinutesByDay = last7Days.map(dayStr => {
    const daySessions = sessions.filter(s => s.timestamp.startsWith(dayStr));
    const totalMins = daySessions.reduce((acc, s) => acc + s.duration, 0);
    const dateObj = new Date(dayStr);
    const label = dateObj.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
    return {
      date: label,
      minutes: totalMins,
      count: daySessions.length
    };
  });

  // Risk Distribution (Low, Medium, High)
  const lowRiskCount = pending.filter(t => t.riskPercentage < 30).length;
  const mediumRiskCount = pending.filter(t => t.riskPercentage >= 30 && t.riskPercentage < 70).length;
  const highRiskCount = pending.filter(t => t.riskPercentage >= 70).length;

  const riskDistribution = [
    { name: "Low Risk", value: lowRiskCount, color: "#10b981" },
    { name: "Medium Risk", value: mediumRiskCount, color: "#f59e0b" },
    { name: "High Risk", value: highRiskCount, color: "#ef4444" }
  ].filter(r => r.value > 0);

  // Recalculate working score dynamically based on completion rate and focus consistency
  const totalCompleted = completed.length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? (totalCompleted / totalTasks) * 100 : 0;
  const focusScore = Math.min(100, (sessions.length * 10));
  const dynamicScore = Math.min(100, Math.max(20, Math.round(completionRate * 0.7 + focusScore * 0.3)));

  if (profile && profile.score !== dynamicScore) {
    db.profiles.updateOne({ userId }, { score: dynamicScore, completedCount: totalCompleted });
  }

  return {
    score: profile?.score || dynamicScore,
    streak: profile?.streak || 0,
    totalCompleted,
    totalPending: pending.length,
    categoryDistribution,
    focusMinutesByDay,
    riskDistribution,
    productiveDays: profile?.productiveDays || [],
    bestWorkingHours: profile?.bestWorkingHours || { start: "09:00", end: "13:00" }
  };
}

/**
 * Handle a What-If request.
 */
export async function executeWhatIfSimulation(
  userId: string,
  taskId: string | undefined,
  delayDays: number,
  taskData?: { title: string; deadline: string; estimatedDuration: number; difficulty: "Easy" | "Medium" | "Hard" }
) {
  let title = "";
  let deadline = "";
  let estimatedDuration = 5;
  let difficulty: "Easy" | "Medium" | "Hard" = "Medium";

  if (taskId) {
    const task = db.tasks.findOne({ _id: taskId, userId });
    if (!task) {
      throw new Error("Task not found");
    }
    title = task.title;
    deadline = task.deadline;
    estimatedDuration = task.estimatedDuration;
    difficulty = task.difficulty;
  } else if (taskData) {
    title = taskData.title;
    deadline = taskData.deadline;
    estimatedDuration = taskData.estimatedDuration;
    difficulty = taskData.difficulty;
  } else {
    throw new Error("Missing task context for simulation");
  }

  const profile = db.profiles.findOne({ userId });
  const userType = profile?.userType || "student";

  // Simulate delay consequences via AI services
  const simulation = await simulateWhatIfDelay(
    title,
    deadline,
    estimatedDuration,
    difficulty,
    delayDays,
    userType
  );

  return {
    title,
    delayDays,
    originalDeadline: deadline,
    newDeadline: simulation.newDeadline,
    originalRiskPercentage: taskId ? (db.tasks.findOne({ _id: taskId, userId })?.riskPercentage || 50) : 50,
    simulatedRiskPercentage: simulation.riskPercentage,
    completionProbability: simulation.completionProbability,
    alternativePlans: simulation.alternativePlans,
    scheduleImpact: simulation.scheduleImpact,
    affectedTasks: simulation.affectedTasks,
    recommendedBestOption: simulation.recommendedBestOption
  };
}

/**
 * Logs a Focus Session and updates streaks and focus stats.
 */
export async function addFocusSession(
  userId: string,
  duration: number,
  taskId?: string,
  notes?: string
) {
  let taskTitle = "";
  if (taskId) {
    const task = db.tasks.findOne({ _id: taskId, userId });
    if (task) {
      taskTitle = task.title;
      // Accumulate actual duration on task (convert minutes to hours)
      const currentActual = task.actualDuration || 0;
      const additionalHours = duration / 60;
      db.tasks.updateOne({ _id: taskId, userId }, {
        actualDuration: Math.round((currentActual + additionalHours) * 10) / 10
      });
    }
  }

  const newSession = db.sessions.insertOne({
    userId,
    taskId,
    taskTitle: taskTitle || undefined,
    duration,
    timestamp: new Date().toISOString(),
    notes
  });

  // Manage Productivity Profile (Increment streak, completed, focus)
  const profile = db.profiles.findOne({ userId });
  if (profile) {
    const todayStr = new Date().toISOString().split("T")[0];
    const sessions = db.sessions.find({ userId });
    
    // Calculate streak based on daily active focus sessions
    const activeDates = Array.from(new Set(sessions.map(s => s.timestamp.split("T")[0]))).sort();
    let currentStreak = 0;
    let checkDate = new Date();

    while (true) {
      const formatted = checkDate.toISOString().split("T")[0];
      if (activeDates.includes(formatted)) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    db.profiles.updateOne({ userId }, {
      streak: Math.max(1, currentStreak),
      focusDuration: (profile.focusDuration || 0) + duration
    });
  }

  return newSession;
}

/**
 * Retrieve calendar schedule blocks.
 */
export async function getCalendarSchedule(userId: string) {
  const tasks = db.tasks.find({ userId });
  const pending = tasks.filter(t => t.status === "Pending");

  // Construct events for calendar
  const events = tasks.map(t => ({
    _id: t._id,
    title: t.title,
    start: t.deadline, // Deadline is the main event marker
    end: t.deadline,
    allDay: false,
    category: t.category,
    priority: t.priority,
    status: t.status,
    riskPercentage: t.riskPercentage,
    estimatedDuration: t.estimatedDuration
  }));

  // Build recommendation block for scheduler
  const suggestions = pending.map(task => {
    const hoursLeft = (new Date(task.deadline).getTime() - new Date().getTime()) / (1000 * 3600);
    // Suggest slot depending on estimated duration and working window
    const scheduleDate = new Date();
    scheduleDate.setHours(10, 0, 0, 0); // Default to peak working hour starting 10 AM
    if (hoursLeft < 24) {
      scheduleDate.setHours(scheduleDate.getHours() + 1); // Urgent allocation
    }

    return {
      taskId: task._id,
      taskTitle: task.title,
      suggestedSlot: scheduleDate.toISOString(),
      reason: `AI scheduled to utilize peak morning energy window (${task.estimatedDuration} hours of effort estimated).`
    };
  });

  return {
    events,
    aiSuggestions: suggestions.slice(0, 4)
  };
}
