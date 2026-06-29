/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  _id: string;
  name: string;
  email: string;
  userType: "student" | "professional";
  role: "student" | "professional";
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description: string;
  category: string; // "Academic", "Work", "Finance", "Meeting", "Personal"
  priority: "Low" | "Medium" | "High";
  deadline: string; // ISO date string
  status: "Pending" | "Completed";
  riskPercentage: number; // 0 - 100
  riskReasoning: string;
  rescuePlan?: string;
  emergencyPlan?: string;
  estimatedDuration: number; // in hours
  actualDuration?: number; // in hours
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  subtasks?: { title: string; completed: boolean }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FocusSession {
  _id: string;
  userId: string;
  taskId?: string;
  taskTitle?: string;
  duration: number; // in minutes
  timestamp: string; // ISO date string
  notes?: string;
}

export interface ProductivityProfile {
  _id: string;
  userId: string;
  userType: "student" | "professional";
  bestWorkingHours: {
    start: string; // e.g. "09:00"
    end: string; // e.g. "17:00"
  };
  productiveDays: {
    day: string; // e.g. "Monday"
    score: number; // 0-100
  }[];
  focusDuration: number; // minutes per session
  score: number; // 0 to 100
  streak: number; // consecutive active days
  completedCount: number;
  missedCount: number;
}

export interface Notification {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: "warning" | "info" | "success";
  read: boolean;
  createdAt: string;
}

export interface AIRecommendation {
  _id: string;
  userId: string;
  recommendation: string; // markdown report or recommendations list
  createdAt: string;
}

export interface TaskHistory {
  _id: string;
  taskId: string;
  action: string; // e.g. "Created", "Completed", "Postponed", "Subtask Updated"
  timestamp: string;
}

// Helper utility to calculate riskLevel from riskPercentage
export function getRiskLevel(percentage: number): "Low" | "Medium" | "High" {
  if (percentage <= 30) return "Low";
  if (percentage <= 70) return "Medium";
  return "High";
}
