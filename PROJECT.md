# Deadline Guardian AI — Project Documentation

This document provides a comprehensive overview of **Deadline Guardian AI**, an active deadline risk forecaster and AI-powered rescue engine built for the **2026 Vibe2Ship Hackathon**. It details the selected problem statement, our custom solution architecture, key features, system workflows, and Google integrations.

---

## 📌 Problem Statement Selected

### The Pain Point: Passive Organization Leads to Deliverable Failure
Most calendar applications, task organizers, and kanban boards are **entirely passive**. They act as simple digital containers. They rely entirely on human initiative:
1. They require users to manually input schedules.
2. They do not understand the underlying complexity of tasks (e.g., "Write 10-page research paper" is treated with the same weight as "Buy groceries").
3. They offer no predictive analytics, meaning users only realize they are falling behind once a deadline has already been missed.
4. When academic or professional deadlines slip, panic sets in, leading to erratic all-nighters or deliverable abandonment.

---

## 💡 Solution Overview: Active Threat Prevention

**Deadline Guardian AI** transforms task management into an **active threat prevention system**. 

By evaluating task attributes (remaining duration, priority, complexity) against user-specific work habits (peak productivity hours, role-specific metrics), our engine dynamically forecasts a **Deadline Risk Percentage (0% to 100%)**:
* **Low Risk (0% – 30%)**: Project is on track.
* **Medium Risk (31% – 70%)**: Warning state. Action recommended.
* **High Risk (71% – 100%)**: Critical emergency. Immediate rescue protocols required.

When tasks enter high-risk zones, the system does not just send a notification; it supplies an **AI Rescue Plan** (complete with action scripts, alternative milestones, and schedule modifications) and an **Emergency Plan** (a fast-paced, high-density tactical study/work roadmap).

---

## 🛠️ Key Features

### 1. Multi-Role Adaptive Dashboards
* **Academic Student Focus**: Tailored to track course counts, exam schedules, study hours, and syllabus loads.
* **Business Professional Focus**: Structured to manage client deliverables, invoice payments, and high-stakes launch dates.

### 2. Intelligent Deadline Risk Forecasting
Recalculates deadline failure percentages dynamically using Gemini models combined with local database structures.

### 3. What-If Delay Simulator
Enables users to evaluate the downstream impact of postponing a project by a custom duration before committing to a change in schedule.

### 4. AI-Powered Extraction
Users can copy-paste messy syllabus text, work emails, or unformatted timetables. The AI extraction engine parses details automatically, inserting structured tasks into MongoDB Atlas.

### 5. Tactical Focus Matrix (Pomodoro Engine)
Integrated Pomodoro sessions tracked locally to keep students and professionals in deep work.

---

## 📐 System Workflows & Architecture Diagrams

### 1. High-Level Architectural Pipeline
```
+-------------------------------------------------------------+
|                      Client Web App                         |
|  - React 18 / Vite / Tailwind CSS / Lucide Icons            |
|  - Real-time responsive Routing & Guest Demo Mode           |
+------------------------------+------------------------------+
                               |
                        HTTPS REST API
                               v
+-------------------------------------------------------------+
|                     Full-Stack Server                       |
|  - Express.js Backend Server running on Port 3000           |
|  - Lazy initialization for secret variables                 |
+-----------------------+----------------------+--------------+
                        |                      |
                    Mongoose               REST SDK
                        v                      v
+-----------------------------+  +----------------------------+
|     MongoDB Atlas Cache     |  |       Google Gemini        |
|  - User Profiles            |  |    - 3.5 Flash Model       |
|  - Task Tracking Matrices   |  |    - Extraction Engine     |
|  - Focus Session Records    |  |    - Dynamic Rescue Plans  |
+-----------------------------+  +----------------------------+
```

### 2. Active Risk Evaluation Flow
```
User registers or signs in
  │
  ▼
Task Created ────► System Evaluates:
                   ├─ Remaining Hours
                   ├─ Task Complexity
                   └─ Best Work Hours
                     │
                     ▼
             [Risk Level Calculated]
                     ├─ Low Risk (≤30%)    ──► Keep Working
                     ├─ Medium Risk (31-70%)──► Alert Warning Notices
                     └─ High Risk (71-100%) ──► Trigger AI Rescue Modes
```

### 3. "What-If" Postpone Evaluation Matrix
```
[User Selects Task] ──► [Selects Custom Postpone Days] ──► [Trigger Simulation]
                                                                  │
                                                                  ▼
                                                      Query Express Backend API
                                                                  │
                                                                  ▼
                                                      Execute Gemini 3.5 Prompt
                                                                  │
                                                                  ▼
[Update Analytics Graph] ◄── [Return Predicted Risk Level %] ◄────┘
```

---

## 💻 Technologies Used

| Technology / Library | Purpose |
| :--- | :--- |
| **React 18 & Vite** | Fast, modern client-side Single Page Application (SPA) architecture. |
| **Tailwind CSS** | Premium custom visual styling, eye-safe twilight color layouts, and fluid margins. |
| **Express.js** | Production-grade server-side REST API proxy routing. |
| **Mongoose / MongoDB** | Cloud database caching to preserve persistent user profiles, notifications, and tasks. |
| **Lucide React** | Consistent, high-fidelity UI action icons. |

---

## 🌐 Google Technologies Utilized

### 🌟 Google Gemini (via `@google/genai` SDK)
We integrate **Gemini 3.5 Flash** server-side to execute deep semantic tasks while protecting sensitive API credentials from client-side vulnerability.
* **Risk Engine**: Estimates deliverable failure risks based on realistic contextual descriptions.
* **Extraction Engine**: Parses raw unstructured emails/syllabi text and returns formatted JSON arrays for one-click database insertions.
* **Rescue Planner**: Formulates dynamic actionable guidelines and milestones when deadlines are threatened.

---

*This project is constructed to demonstrate true visual craft and robust Google AI performance. Focus on active prevention to stay ahead of the deadline threat.*
