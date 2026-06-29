/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { X, BookOpen, Layers, Database, ShieldAlert, Cpu } from "lucide-react";

interface DocsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DocsDrawer({ isOpen, onClose }: DocsDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity" onClick={onClose} />
      
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-slate-900 border-l border-slate-800 text-slate-100 flex flex-col h-full shadow-2xl">
          {/* Header */}
          <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
            <div className="flex items-center space-x-2.5">
              <BookOpen className="w-5 h-5 text-emerald-400" />
              <div>
                <h2 className="text-lg font-bold text-slate-50 tracking-tight">Technical Specifications & Docs</h2>
                <p className="text-xs text-slate-400">Deadline Guardian AI Architecture & PRD</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
              id="close-docs-btn"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content (Scrollable) */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8 scrollbar-thin scrollbar-thumb-slate-800">
            {/* PRD */}
            <section className="space-y-3.5">
              <div className="flex items-center space-x-2 text-emerald-400 font-semibold border-b border-slate-800 pb-2">
                <ShieldAlert className="w-5 h-5" />
                <span className="text-base tracking-tight">1. Product Requirement Document (PRD)</span>
              </div>
              <div className="space-y-2 text-sm text-slate-300 leading-relaxed">
                <p>
                  <strong>Product Name:</strong> Deadline Guardian AI (From Panic to Productivity)
                </p>
                <p>
                  <strong>Hackathon Target:</strong> Vibe2Ship Hackathon (Theme: The Last-Minute Life Saver).
                </p>
                <p>
                  <strong>Core Value Proposal:</strong> Most task planners are passive databases. Deadline Guardian AI is an active predictive companion that evaluates deadline risk, extracts task lists from unstructured emails, compiles immediate rescue playbooks, and organizes focused Pomodoro intervals.
                </p>
                <p>
                  <strong>Target Personas:</strong>
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-slate-400">
                  <li><strong>Students:</strong> Managing assignments, project count-downs, study milestones.</li>
                  <li><strong>Professionals & Freelancers:</strong> Contract SLA dates, invoice tracking, client meetings.</li>
                </ul>
              </div>
            </section>

            {/* Architecture Diagram */}
            <section className="space-y-3.5">
              <div className="flex items-center space-x-2 text-emerald-400 font-semibold border-b border-slate-800 pb-2">
                <Layers className="w-5 h-5" />
                <span className="text-base tracking-tight">2. System Architecture & Flow</span>
              </div>
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[11px] leading-tight text-emerald-400">
                  {`
+-----------------------------------------------------------+
|                     CLIENT APP (React + Vite)             |
|                                                           |
|  [Dashboard] <--> [Focus Timer] <--> [Smart Calendar]      |
|         ^                                                 |
|         +---------------> [Docs & Metadata]               |
+-----------------------------+-----------------------------+
                              | JSON REST / HTTP
                              v
+-----------------------------+-----------------------------+
|               FULL STACK NODE.JS BACKEND (Express)        |
|                                                           |
|   [Local DB Engine] <--> [REST API Router] <--> [AI Cores]  |
|     (data/db.json)         /api/tasks             |       |
|                            /api/focus             |       |
+---------------------------------------------------|-------+
                                                    | SDK Calls
                                                    v
+-----------------------------------------------------------+
|               GOOGLE GEMINI AI API (gemini-3.5-flash)      |
|                                                           |
|   * Deadline Risk Analysis   * Email/PDF Extraction       |
|   * Emergency Rescuer        * Productivity Patterns      |
+-----------------------------------------------------------+
                  `}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The client state runs within React. All AI queries are mediated by the Express middleware to secure the developer's <code>GEMINI_API_KEY</code> on the server side. Data is written directly to the server local database (<code>data/db.json</code>) which provides persistent testing.
                </p>
              </div>
            </section>

            {/* Database Schema */}
            <section className="space-y-3.5">
              <div className="flex items-center space-x-2 text-emerald-400 font-semibold border-b border-slate-800 pb-2">
                <Database className="w-5 h-5" />
                <span className="text-base tracking-tight">3. Database Schema (NoSQL MongoDB Design)</span>
              </div>
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  Our system simulates a robust MongoDB environment. Below is the production MongoDB schema specification mapped in this hackathon release:
                </p>
                <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 space-y-3">
                  <div>
                    <span className="text-amber-400 font-semibold">// Collection: Tasks</span>
                    <pre className="text-slate-400">{`{
  _id: ObjectId,
  title: String,
  description: String,
  category: String, // "Academic", "Work", "Finance", "Meeting", "Personal"
  priority: "Low" | "Medium" | "High",
  deadline: Date,
  status: "Pending" | "Completed",
  riskLevel: "Low" | "Medium" | "High",
  riskPercentage: Number, // 0 - 100
  riskReasoning: String,
  rescuePlan: String, // Markdown generated plan
  emergencyPlan: String, // Countdown plan
  targetUserType: "student" | "professional",
  subtasks: [{ title: String, completed: Boolean }]
}`}</pre>
                  </div>
                  <div>
                    <span className="text-amber-400 font-semibold">// Collection: FocusSessions</span>
                    <pre className="text-slate-400">{`{
  _id: ObjectId,
  taskId: ObjectId (optional),
  taskTitle: String,
  duration: Number, // duration in minutes
  timestamp: Date,
  notes: String
}`}</pre>
                  </div>
                  <div>
                    <span className="text-amber-400 font-semibold">// Collection: ProductivityProfiles</span>
                    <pre className="text-slate-400">{`{
  _id: ObjectId,
  userType: "student" | "professional",
  bestWorkingHours: String, // e.g. "9:00 AM - 1:00 PM"
  productiveDays: [String], // e.g. ["Tuesday", "Thursday"]
  focusDuration: Number,
  completionSpeed: String, // "Optimal" | "Delayed"
  score: Number,
  streak: Number,
  completedCount: Number,
  missedCount: Number
}`}</pre>
                  </div>
                </div>
              </div>
            </section>

            {/* API Docs */}
            <section className="space-y-3.5">
              <div className="flex items-center space-x-2 text-emerald-400 font-semibold border-b border-slate-800 pb-2">
                <Cpu className="w-5 h-5" />
                <span className="text-base tracking-tight">4. Backend API Endpoints</span>
              </div>
              <div className="space-y-3.5 text-xs">
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3">
                  <div className="font-semibold text-slate-200">
                    <span className="text-emerald-400 mr-2">GET</span> /api/tasks
                  </div>
                  <p className="text-slate-400">Retrieves the complete list of assignments, projects, and reminders.</p>
                </div>
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3">
                  <div className="font-semibold text-slate-200">
                    <span className="text-emerald-400 mr-2">POST</span> /api/tasks
                  </div>
                  <p className="text-slate-400">Creates a new task. Automatically triggers the server-side Gemini algorithm to compute immediate risk scores, reasoning, and generates customized actionable subtasks.</p>
                </div>
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3">
                  <div className="font-semibold text-slate-200">
                    <span className="text-emerald-400 mr-2">POST</span> /api/tasks/:id/rescue
                  </div>
                  <p className="text-slate-400">Triggers AI Rescue Mode for high-risk targets. Generates localized priority compromises and immediate relief workflows.</p>
                </div>
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3">
                  <div className="font-semibold text-slate-200">
                    <span className="text-emerald-400 mr-2">POST</span> /api/ai/extract
                  </div>
                  <p className="text-slate-400">Extracts structured task objects, priorities, and ISO deadline calendars from messy unstructured emails or text prompts.</p>
                </div>
                <div className="space-y-2 border-l-2 border-emerald-500 pl-3">
                  <div className="font-semibold text-slate-200">
                    <span className="text-emerald-400 mr-2">GET</span> /api/ai/patterns
                  </div>
                  <p className="text-slate-400">Queries the cumulative logs to suggest personalized study windows, deep work limits, and completion rates.</p>
                </div>
              </div>
            </section>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 text-center text-xs text-slate-500">
            Deadline Guardian AI • Prepared for Vibe2Ship Hackathon
          </div>
        </div>
      </div>
    </div>
  );
}
