/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  GraduationCap,
  Briefcase,
  Plus,
  Trash2,
  Check,
  Play,
  Clock,
  Calendar,
  Award,
  FileText,
  CheckSquare,
  Target,
  Users,
  Hourglass,
  Video,
  DollarSign,
  ListTodo,
  TrendingUp,
  AlertTriangle,
  ExternalLink
} from "lucide-react";

interface RoleDashboardProps {
  userId: string;
  userRole: "student" | "professional";
  darkMode: boolean;
  onLaunchPomodoro: (taskName: string) => void;
  setActiveTab: (tab: any) => void;
}

// ---------------- STUDENT DATA STRUCTS ----------------
interface StudentAssignment {
  id: string;
  course: string;
  title: string;
  dueDate: string;
  status: "Pending" | "Completed";
}

interface StudentStudyBlock {
  id: string;
  course: string;
  topic: string;
  targetHours: number;
  scheduledDate: string;
}

interface StudentExam {
  id: string;
  subject: string;
  examDate: string;
  readiness: number; // 0 - 100
}

interface StudentProject {
  id: string;
  projectName: string;
  milestone: string;
  teamMates: string;
  riskLevel: "Low" | "Medium" | "High";
}

interface StudentGoal {
  id: string;
  goalText: string;
  type: "gpa" | "credits" | "books" | "other";
  progress: number; // 0 - 100
}

// ---------------- PROFESSIONAL DATA STRUCTS ----------------
interface ProfMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  attendees: string;
  agenda: string;
}

interface ProfProjectTask {
  id: string;
  title: string;
  hoursEst: number;
  assignee: string;
  stage: "ToDo" | "InProgress" | "Review" | "Done";
}

interface ProfInvoice {
  id: string;
  invoiceNum: string;
  client: string;
  amount: number;
  status: "Paid" | "Sent" | "Overdue";
  dueDate: string;
}

interface ProfClientDeadline {
  id: string;
  client: string;
  deliverable: string;
  dueDate: string;
  priority: "Low" | "Medium" | "High";
}

interface ProfDailyAgenda {
  id: string;
  hourSlot: string; // e.g. "09:00", "10:00"
  title: string;
}

export default function RoleDashboard({
  userId,
  userRole,
  darkMode,
  onLaunchPomodoro,
  setActiveTab
}: RoleDashboardProps) {
  // --- Student State Logs ---
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [studyBlocks, setStudyBlocks] = useState<StudentStudyBlock[]>([]);
  const [exams, setExams] = useState<StudentExam[]>([]);
  const [projects, setProjects] = useState<StudentProject[]>([]);
  const [goals, setGoals] = useState<StudentGoal[]>([]);

  // --- Professional State Logs ---
  const [meetings, setMeetings] = useState<ProfMeeting[]>([]);
  const [profTasks, setProfTasks] = useState<ProfProjectTask[]>([]);
  const [invoices, setInvoices] = useState<ProfInvoice[]>([]);
  const [clientDeadlines, setClientDeadlines] = useState<ProfClientDeadline[]>([]);
  const [dailyAgenda, setDailyAgenda] = useState<ProfDailyAgenda[]>([]);

  // --- Modal / Form States ---
  const [activeForm, setActiveForm] = useState<string | null>(null);

  // Form Inputs: Assignments
  const [assCourse, setAssCourse] = useState("");
  const [assTitle, setAssTitle] = useState("");
  const [assDate, setAssDate] = useState("");

  // Form Inputs: Study Planner
  const [studyCourse, setStudyCourse] = useState("");
  const [studyTopic, setStudyTopic] = useState("");
  const [studyHours, setStudyHours] = useState(2);
  const [studyDate, setStudyDate] = useState("");

  // Form Inputs: Exam Countdown
  const [examSubject, setExamSubject] = useState("");
  const [examDateStr, setExamDateStr] = useState("");
  const [examReadiness, setExamReadiness] = useState(50);

  // Form Inputs: Project Deadlines
  const [projName, setProjName] = useState("");
  const [projMilestone, setProjMilestone] = useState("");
  const [projTeam, setProjTeam] = useState("");
  const [projRisk, setProjRisk] = useState<"Low" | "Medium" | "High">("Medium");

  // Form Inputs: Semester Goals
  const [goalTextVal, setGoalTextVal] = useState("");
  const [goalTypeVal, setGoalTypeVal] = useState<"gpa" | "credits" | "books" | "other">("other");
  const [goalProgressVal, setGoalProgressVal] = useState(20);

  // Form Inputs: Prof Meetings
  const [meetTitle, setMeetTitle] = useState("");
  const [meetDate, setMeetDate] = useState("");
  const [meetTime, setMeetTime] = useState("");
  const [meetAttendees, setMeetAttendees] = useState("");
  const [meetAgenda, setMeetAgenda] = useState("");

  // Form Inputs: Prof Tasks
  const [pTaskTitle, setPTaskTitle] = useState("");
  const [pTaskHours, setPTaskHours] = useState(4);
  const [pTaskAssignee, setPTaskAssignee] = useState("");
  const [pTaskStage, setPTaskStage] = useState<"ToDo" | "InProgress" | "Review" | "Done">("ToDo");

  // Form Inputs: Prof Invoices
  const [invNum, setInvNum] = useState("");
  const [invClient, setInvClient] = useState("");
  const [invAmount, setInvAmount] = useState(1200);
  const [invStatus, setInvStatus] = useState<"Paid" | "Sent" | "Overdue">("Sent");
  const [invDate, setInvDate] = useState("");

  // Form Inputs: Client Deadlines
  const [clClient, setClClient] = useState("");
  const [clDeliverable, setClDeliverable] = useState("");
  const [clDate, setClDate] = useState("");
  const [clPriority, setClPriority] = useState<"Low" | "Medium" | "High">("Medium");

  // Form Inputs: Daily Agenda
  const [agendaSlot, setAgendaSlot] = useState("09:00");
  const [agendaTitle, setAgendaTitle] = useState("");

  // Load persistence on mount/userId change
  useEffect(() => {
    if (!userId) return;
    
    // --- Load Student lists ---
    const storedAss = localStorage.getItem(`guardian_ass_${userId}`);
    if (storedAss) setAssignments(JSON.parse(storedAss));
    else {
      // Seed student data
      const seed = [
        { id: "ass-1", course: "CS-401", title: "Complete Dynamic Programming Problems", dueDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString().split("T")[0], status: "Pending" as const },
        { id: "ass-2", course: "BIO-102", title: "Lab Report 3: Mitosis under Slide Microscope", dueDate: new Date(Date.now() + 96 * 3600 * 1000).toISOString().split("T")[0], status: "Pending" as const }
      ];
      setAssignments(seed);
      localStorage.setItem(`guardian_ass_${userId}`, JSON.stringify(seed));
    }

    const storedStudy = localStorage.getItem(`guardian_study_${userId}`);
    if (storedStudy) setStudyBlocks(JSON.parse(storedStudy));
    else {
      const seed = [
        { id: "st-1", course: "CS-401", topic: "Red-Black Tree Traversals Review", targetHours: 3, scheduledDate: new Date().toISOString().split("T")[0] }
      ];
      setStudyBlocks(seed);
      localStorage.setItem(`guardian_study_${userId}`, JSON.stringify(seed));
    }

    const storedExams = localStorage.getItem(`guardian_exams_${userId}`);
    if (storedExams) setExams(JSON.parse(storedExams));
    else {
      const seed = [
        { id: "ex-1", subject: "Theoretical Computer Science Final", examDate: new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString().split("T")[0], readiness: 75 }
      ];
      setExams(seed);
      localStorage.setItem(`guardian_exams_${userId}`, JSON.stringify(seed));
    }

    const storedProj = localStorage.getItem(`guardian_projs_${userId}`);
    if (storedProj) setProjects(JSON.parse(storedProj));
    else {
      const seed = [
        { id: "pj-1", projectName: "Academic Capstone Project", milestone: "Submit proposal schema", teamMates: "Alex, Bob, Sarah", riskLevel: "High" as const }
      ];
      setProjects(seed);
      localStorage.setItem(`guardian_projs_${userId}`, JSON.stringify(seed));
    }

    const storedGoals = localStorage.getItem(`guardian_goals_${userId}`);
    if (storedGoals) setGoals(JSON.parse(storedGoals));
    else {
      const seed = [
        { id: "gl-1", goalText: "Maintain GPA higher than 3.75", type: "gpa" as const, progress: 85 },
        { id: "gl-2", goalText: "Complete Biology Chapter Review Logs", type: "books" as const, progress: 50 }
      ];
      setGoals(seed);
      localStorage.setItem(`guardian_goals_${userId}`, JSON.stringify(seed));
    }

    // --- Load Professional lists ---
    const storedMeets = localStorage.getItem(`guardian_meets_${userId}`);
    if (storedMeets) setMeetings(JSON.parse(storedMeets));
    else {
      const seed = [
        { id: "mt-1", title: "Quarterly Enterprise Stakeholders Sync", date: new Date().toISOString().split("T")[0], time: "14:30", attendees: "Alice, Dave, CFO", agenda: "Review staging system results and forecast budget constraints." }
      ];
      setMeetings(seed);
      localStorage.setItem(`guardian_meets_${userId}`, JSON.stringify(seed));
    }

    const storedProfT = localStorage.getItem(`guardian_proft_${userId}`);
    if (storedProfT) setProfTasks(JSON.parse(storedProfT));
    else {
      const seed = [
        { id: "pt-1", title: "Finalize Deliverable AWS Credentials Audit", hoursEst: 6, assignee: "Me", stage: "InProgress" as const },
        { id: "pt-2", title: "Design UI Architecture Layout Wireframes", hoursEst: 8, assignee: "Stacy", stage: "ToDo" as const }
      ];
      setProfTasks(seed);
      localStorage.setItem(`guardian_proft_${userId}`, JSON.stringify(seed));
    }

    const storedInv = localStorage.getItem(`guardian_inv_${userId}`);
    if (storedInv) setInvoices(JSON.parse(storedInv));
    else {
      const seed = [
        { id: "iv-1", invoiceNum: "INV-2026-004", client: "Acme Corporates Ltd.", amount: 2450, status: "Sent" as const, dueDate: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split("T")[0] },
        { id: "iv-2", invoiceNum: "INV-2026-002", client: "Delta Sprints Inc.", amount: 1800, status: "Paid" as const, dueDate: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split("T")[0] }
      ];
      setInvoices(seed);
      localStorage.setItem(`guardian_inv_${userId}`, JSON.stringify(seed));
    }

    const storedCl = localStorage.getItem(`guardian_cl_${userId}`);
    if (storedCl) setClientDeadlines(JSON.parse(storedCl));
    else {
      const seed = [
        { id: "cd-1", client: "Apex Venture Capitals", deliverable: "Pitch Deck Pitch Slides & Projections", dueDate: new Date(Date.now() + 36 * 3600 * 1000).toISOString().split("T")[0], priority: "High" as const }
      ];
      setClientDeadlines(seed);
      localStorage.setItem(`guardian_cl_${userId}`, JSON.stringify(seed));
    }

    const storedAg = localStorage.getItem(`guardian_ag_${userId}`);
    if (storedAg) setDailyAgenda(JSON.parse(storedAg));
    else {
      const seed = [
        { id: "ag-1", hourSlot: "09:00", title: "Team stand-up and email triage" },
        { id: "ag-2", hourSlot: "11:00", title: "Focused task development session" }
      ];
      setDailyAgenda(seed);
      localStorage.setItem(`guardian_ag_${userId}`, JSON.stringify(seed));
    }
  }, [userId]);

  // Helper saving tools
  const saveStudentList = (key: string, data: any) => {
    localStorage.setItem(`guardian_${key}_${userId}`, JSON.stringify(data));
  };
  const saveProfList = (key: string, data: any) => {
    localStorage.setItem(`guardian_${key}_${userId}`, JSON.stringify(data));
  };

  // ---------------- GENERAL CALCULATIONS ----------------
  const calculateDaysLeft = (dateString: string) => {
    const diff = new Date(dateString).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days < 0 ? `Overdue by ${Math.abs(days)}d` : `${days}d left`;
  };

  // ---------------- STUDENT HANDLERS ----------------
  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assCourse || !assTitle || !assDate) return;
    const newAss: StudentAssignment = {
      id: "ass-" + Math.random().toString(36).substring(2, 9),
      course: assCourse,
      title: assTitle,
      dueDate: assDate,
      status: "Pending"
    };
    const updated = [newAss, ...assignments];
    setAssignments(updated);
    saveStudentList("ass", updated);
    setAssCourse("");
    setAssTitle("");
    setAssDate("");
    setActiveForm(null);
  };

  const toggleAssignmentStatus = (id: string) => {
    const updated = assignments.map((a) =>
      a.id === id ? { ...a, status: a.status === "Pending" ? ("Completed" as const) : ("Pending" as const) } : a
    );
    setAssignments(updated);
    saveStudentList("ass", updated);
  };

  const deleteAssignment = (id: string) => {
    const updated = assignments.filter((a) => a.id !== id);
    setAssignments(updated);
    saveStudentList("ass", updated);
  };

  const handleAddStudyBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studyCourse || !studyTopic || !studyDate) return;
    const newBlock: StudentStudyBlock = {
      id: "st-" + Math.random().toString(36).substring(2, 9),
      course: studyCourse,
      topic: studyTopic,
      targetHours: Number(studyHours),
      scheduledDate: studyDate
    };
    const updated = [newBlock, ...studyBlocks];
    setStudyBlocks(updated);
    saveStudentList("study", updated);
    setStudyCourse("");
    setStudyTopic("");
    setStudyHours(2);
    setStudyDate("");
    setActiveForm(null);
  };

  const deleteStudyBlock = (id: string) => {
    const updated = studyBlocks.filter((s) => s.id !== id);
    setStudyBlocks(updated);
    saveStudentList("study", updated);
  };

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examSubject || !examDateStr) return;
    const newExam: StudentExam = {
      id: "ex-" + Math.random().toString(36).substring(2, 9),
      subject: examSubject,
      examDate: examDateStr,
      readiness: Number(examReadiness)
    };
    const updated = [newExam, ...exams];
    setExams(updated);
    saveStudentList("exams", updated);
    setExamSubject("");
    setExamDateStr("");
    setExamReadiness(50);
    setActiveForm(null);
  };

  const updateExamReadiness = (id: string, newVal: number) => {
    const updated = exams.map((e) => (e.id === id ? { ...e, readiness: newVal } : e));
    setExams(updated);
    saveStudentList("exams", updated);
  };

  const deleteExam = (id: string) => {
    const updated = exams.filter((e) => e.id !== id);
    setExams(updated);
    saveStudentList("exams", updated);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projName || !projMilestone) return;
    const newProj: StudentProject = {
      id: "pj-" + Math.random().toString(36).substring(2, 9),
      projectName: projName,
      milestone: projMilestone,
      teamMates: projTeam || "Solo",
      riskLevel: projRisk
    };
    const updated = [newProj, ...projects];
    setProjects(updated);
    saveStudentList("projs", updated);
    setProjName("");
    setProjMilestone("");
    setProjTeam("");
    setProjRisk("Medium");
    setActiveForm(null);
  };

  const deleteProject = (id: string) => {
    const updated = projects.filter((p) => p.id !== id);
    setProjects(updated);
    saveStudentList("projs", updated);
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTextVal) return;
    const newGoal: StudentGoal = {
      id: "gl-" + Math.random().toString(36).substring(2, 9),
      goalText: goalTextVal,
      type: goalTypeVal,
      progress: Number(goalProgressVal)
    };
    const updated = [newGoal, ...goals];
    setGoals(updated);
    saveStudentList("goals", updated);
    setGoalTextVal("");
    setGoalTypeVal("other");
    setGoalProgressVal(20);
    setActiveForm(null);
  };

  const updateGoalProgress = (id: string, val: number) => {
    const updated = goals.map((g) => (g.id === id ? { ...g, progress: val } : g));
    setGoals(updated);
    saveStudentList("goals", updated);
  };

  const deleteGoal = (id: string) => {
    const updated = goals.filter((g) => g.id !== id);
    setGoals(updated);
    saveStudentList("goals", updated);
  };

  // ---------------- PROFESSIONAL HANDLERS ----------------
  const handleAddMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetTitle || !meetDate || !meetTime) return;
    const newMeet: ProfMeeting = {
      id: "mt-" + Math.random().toString(36).substring(2, 9),
      title: meetTitle,
      date: meetDate,
      time: meetTime,
      attendees: meetAttendees || "None",
      agenda: meetAgenda || "Standard project planning sync."
    };
    const updated = [newMeet, ...meetings];
    setMeetings(updated);
    saveProfList("meets", updated);
    setMeetTitle("");
    setMeetDate("");
    setMeetTime("");
    setMeetAttendees("");
    setMeetAgenda("");
    setActiveForm(null);
  };

  const deleteMeeting = (id: string) => {
    const updated = meetings.filter((m) => m.id !== id);
    setMeetings(updated);
    saveProfList("meets", updated);
  };

  const handleAddProfTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTaskTitle) return;
    const newTask: ProfProjectTask = {
      id: "pt-" + Math.random().toString(36).substring(2, 9),
      title: pTaskTitle,
      hoursEst: Number(pTaskHours),
      assignee: pTaskAssignee || "Unassigned",
      stage: pTaskStage
    };
    const updated = [newTask, ...profTasks];
    setProfTasks(updated);
    saveProfList("proft", updated);
    setPTaskTitle("");
    setPTaskHours(4);
    setPTaskAssignee("");
    setPTaskStage("ToDo");
    setActiveForm(null);
  };

  const updateProfTaskStage = (id: string, stage: "ToDo" | "InProgress" | "Review" | "Done") => {
    const updated = profTasks.map((t) => (t.id === id ? { ...t, stage } : t));
    setProfTasks(updated);
    saveProfList("proft", updated);
  };

  const deleteProfTask = (id: string) => {
    const updated = profTasks.filter((t) => t.id !== id);
    setProfTasks(updated);
    saveProfList("proft", updated);
  };

  const handleAddInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!invNum || !invClient || !invDate) return;
    const newInv: ProfInvoice = {
      id: "iv-" + Math.random().toString(36).substring(2, 9),
      invoiceNum: invNum,
      client: invClient,
      amount: Number(invAmount),
      status: invStatus,
      dueDate: invDate
    };
    const updated = [newInv, ...invoices];
    setInvoices(updated);
    saveProfList("inv", updated);
    setInvNum("");
    setInvClient("");
    setInvAmount(1200);
    setInvStatus("Sent");
    setInvDate("");
    setActiveForm(null);
  };

  const updateInvoiceStatus = (id: string, status: "Paid" | "Sent" | "Overdue") => {
    const updated = invoices.map((i) => (i.id === id ? { ...i, status } : i));
    setInvoices(updated);
    saveProfList("inv", updated);
  };

  const deleteInvoice = (id: string) => {
    const updated = invoices.filter((i) => i.id !== id);
    setInvoices(updated);
    saveProfList("inv", updated);
  };

  const handleAddClientDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clClient || !clDeliverable || !clDate) return;
    const newDl: ProfClientDeadline = {
      id: "cd-" + Math.random().toString(36).substring(2, 9),
      client: clClient,
      deliverable: clDeliverable,
      dueDate: clDate,
      priority: clPriority
    };
    const updated = [newDl, ...clientDeadlines];
    setClientDeadlines(updated);
    saveProfList("cl", updated);
    setClClient("");
    setClDeliverable("");
    setClDate("");
    setClPriority("Medium");
    setActiveForm(null);
  };

  const deleteClientDeadline = (id: string) => {
    const updated = clientDeadlines.filter((c) => c.id !== id);
    setClientDeadlines(updated);
    saveProfList("cl", updated);
  };

  const handleSetAgenda = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaTitle) return;
    
    // Check if slot exists, overwrite or add
    const existingIdx = dailyAgenda.findIndex((a) => a.hourSlot === agendaSlot);
    let updated;
    if (existingIdx !== -1) {
      updated = dailyAgenda.map((a) => (a.hourSlot === agendaSlot ? { ...a, title: agendaTitle } : a));
    } else {
      const newSlot: ProfDailyAgenda = {
        id: "ag-" + Math.random().toString(36).substring(2, 9),
        hourSlot: agendaSlot,
        title: agendaTitle
      };
      updated = [...dailyAgenda, newSlot].sort((a, b) => a.hourSlot.localeCompare(b.hourSlot));
    }
    
    setDailyAgenda(updated);
    saveProfList("ag", updated);
    setAgendaTitle("");
    setActiveForm(null);
  };

  const clearAgendaSlot = (hourSlot: string) => {
    const updated = dailyAgenda.filter((a) => a.hourSlot !== hourSlot);
    setDailyAgenda(updated);
    saveProfList("ag", updated);
  };


  // Render Helper for Form Container
  const renderFormBackdrop = (titleStr: string, children: React.ReactNode) => (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className={`w-full max-w-md p-6 rounded-2xl border shadow-2xl relative ${
          darkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"
        }`}
      >
        <h3 className="text-sm font-bold font-display uppercase tracking-wider mb-4 border-b border-slate-800/30 pb-2">
          {titleStr}
        </h3>
        {children}
        <button
          onClick={() => setActiveForm(null)}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-200 text-xs bg-slate-850 py-1 px-2.5 rounded-lg border border-slate-700/50 cursor-pointer"
        >
          Cancel
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* ---------------- STUDENT DASHBOARD ---------------- */}
      {userRole === "student" && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-l-4 border-indigo-500 pl-4 py-1">
            <GraduationCap className="text-indigo-400 shrink-0" size={24} />
            <div>
              <h2 className="text-base font-extrabold font-display tracking-tight">Academic Student Guardian</h2>
              <p className="text-xs text-slate-400">Manage course deadlines, study logs, and milestones.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bento Widget 1: Assignment Tracker */}
            <div className={`p-5 rounded-2xl border col-span-2 flex flex-col justify-between ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <ListTodo className="text-indigo-400" size={16} />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Course Assignments</h3>
                  </div>
                  <button
                    onClick={() => setActiveForm("assignment")}
                    className="py-1 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                  >
                    <Plus size={12} /> Add Assignment
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                  {assignments.length === 0 ? (
                    <p className="text-[11px] text-slate-500 italic py-4 text-center">No assignments logged. Start fresh!</p>
                  ) : (
                    assignments.map((ass) => (
                      <div
                        key={ass.id}
                        className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                          ass.status === "Completed"
                            ? "bg-slate-800/10 border-slate-800/40 opacity-60"
                            : "bg-indigo-950/5 border-indigo-500/10"
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            onClick={() => toggleAssignmentStatus(ass.id)}
                            className={`p-1 rounded-md border shrink-0 mt-0.5 cursor-pointer transition-all ${
                              ass.status === "Completed"
                                ? "bg-indigo-600 border-indigo-500 text-white"
                                : "border-slate-700 bg-slate-950 text-transparent hover:border-indigo-400"
                            }`}
                          >
                            <Check size={10} />
                          </button>
                          <div className="min-w-0">
                            <span className="text-[8px] font-mono font-bold bg-indigo-500/15 text-indigo-400 px-1.5 py-0.5 rounded uppercase">
                              {ass.course}
                            </span>
                            <p className={`text-xs font-semibold mt-1 truncate ${ass.status === "Completed" ? "line-through text-slate-500" : ""}`}>
                              {ass.title}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[9px] font-mono text-slate-400">
                            Due {calculateDaysLeft(ass.dueDate)} ({new Date(ass.dueDate).toLocaleDateString()})
                          </span>
                          <button
                            onClick={() => deleteAssignment(ass.id)}
                            className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Bento Widget 2: Study Planner & Pomodoro Connector */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="text-emerald-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Study Planner</h3>
                </div>
                <button
                  onClick={() => setActiveForm("study")}
                  className="py-1 px-2.5 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Plan Study
                </button>
              </div>

              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {studyBlocks.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No study blocks planned yet.</p>
                ) : (
                  studyBlocks.map((b) => (
                    <div key={b.id} className="p-3 rounded-xl border border-slate-800/60 bg-slate-950/30 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[8px] font-mono font-bold bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded uppercase">
                            {b.course}
                          </span>
                          <span className="text-[9px] font-mono text-slate-400">
                            {b.targetHours} Hrs target
                          </span>
                        </div>
                        <p className="text-xs font-bold mt-1 text-slate-200 truncate">{b.topic}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => {
                            onLaunchPomodoro(`${b.course}: ${b.topic}`);
                            setActiveTab("focus");
                          }}
                          title="Launch Pomodoro Focus session for this topic"
                          className="p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer flex items-center gap-1 text-[9px] font-bold shadow"
                        >
                          <Play size={10} fill="currentColor" /> Study
                        </button>
                        <button
                          onClick={() => deleteStudyBlock(b.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bento Widget 3: Exam Countdowns */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Hourglass className="text-amber-400 animate-spin-slow" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Exam Countdown</h3>
                </div>
                <button
                  onClick={() => setActiveForm("exam")}
                  className="py-1 px-2.5 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/20 hover:bg-amber-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Add Exam
                </button>
              </div>

              <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-1">
                {exams.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No upcoming exams saved.</p>
                ) : (
                  exams.map((ex) => {
                    const days = Math.ceil((new Date(ex.examDate).getTime() - Date.now()) / (1000 * 3600 * 24));
                    return (
                      <div key={ex.id} className="p-3.5 rounded-xl border border-slate-800/60 bg-slate-950/50 space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-xs font-bold text-slate-200">{ex.subject}</p>
                            <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{new Date(ex.examDate).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${
                            days <= 3 ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-400"
                          }`}>
                            {days < 0 ? "Past" : `${days} Days Remain`}
                          </span>
                        </div>

                        {/* Readiness Slider */}
                        <div className="pt-1">
                          <div className="flex justify-between text-[8px] font-mono text-slate-400 uppercase">
                            <span>Readiness Gauge</span>
                            <span className="font-bold text-indigo-400">{ex.readiness}% Ready</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <input
                              type="range"
                              min="0"
                              max="100"
                              value={ex.readiness}
                              onChange={(e) => updateExamReadiness(ex.id, Number(e.target.value))}
                              className="w-full accent-indigo-500 h-1 rounded bg-slate-800 cursor-pointer"
                            />
                            <button
                              onClick={() => deleteExam(ex.id)}
                              className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bento Widget 4: Project Deadlines (Group milestones) */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Users className="text-cyan-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Project Deliverables</h3>
                </div>
                <button
                  onClick={() => setActiveForm("project")}
                  className="py-1 px-2.5 rounded-lg bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Add Milestone
                </button>
              </div>

              <div className="space-y-3.5 max-h-[280px] overflow-y-auto pr-1">
                {projects.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No active group projects.</p>
                ) : (
                  projects.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-xl border border-slate-800/60 bg-slate-950/40 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-extrabold text-slate-200">{p.projectName}</p>
                          <p className="text-[9px] text-slate-400 font-medium">Teammates: {p.teamMates}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-mono uppercase ${
                          p.riskLevel === "High"
                            ? "bg-red-500/15 text-red-400"
                            : p.riskLevel === "Medium"
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-emerald-500/15 text-emerald-400"
                        }`}>
                          {p.riskLevel} Risk
                        </span>
                      </div>

                      <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between">
                        <div>
                          <span className="text-[8px] font-mono text-slate-400 block uppercase">Next Milestone</span>
                          <span className="text-[10px] font-bold text-slate-300">{p.milestone}</span>
                        </div>
                        <button
                          onClick={() => deleteProject(p.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Bento Widget 5: Semester Achievement Goals */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="text-purple-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Semester Achievements</h3>
                </div>
                <button
                  onClick={() => setActiveForm("goal")}
                  className="py-1 px-2.5 rounded-lg bg-purple-600/20 text-purple-400 border border-purple-500/20 hover:bg-purple-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Add Goal
                </button>
              </div>

              <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                {goals.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No achievements added.</p>
                ) : (
                  goals.map((g) => (
                    <div key={g.id} className="p-3 rounded-xl border border-slate-800/60 bg-slate-950/20 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[8px] font-mono font-bold bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded uppercase">
                            {g.type}
                          </span>
                          <p className="text-xs font-bold mt-1 text-slate-200">{g.goalText}</p>
                        </div>
                        <button
                          onClick={() => deleteGoal(g.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 shrink-0 cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                      <div>
                        <div className="flex justify-between text-[8px] font-mono text-slate-400 mb-1">
                          <span>Progress Tracker</span>
                          <span>{g.progress}% Complete</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={g.progress}
                            onChange={(e) => updateGoalProgress(g.id, Number(e.target.value))}
                            className="w-full accent-purple-500 h-1 rounded bg-slate-800 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- PROFESSIONAL DASHBOARD ---------------- */}
      {userRole === "professional" && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border-l-4 border-emerald-500 pl-4 py-1">
            <Briefcase className="text-emerald-400 shrink-0" size={24} />
            <div>
              <h2 className="text-base font-extrabold font-display tracking-tight">Professional Productivity Guardian</h2>
              <p className="text-xs text-slate-400">Track client deliverables, schedule corporate briefings, and manage ledger invoices.</p>
            </div>
          </div>

          {/* Core financial header banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl border ${darkMode ? "bg-slate-900/30 border-slate-800" : "bg-white border-slate-200"}`}>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Total Ledger Billings</span>
              <span className="text-xl font-black text-emerald-400 font-display mt-1 block">
                ${invoices.reduce((acc, inv) => acc + inv.amount, 0).toLocaleString()} USD
              </span>
            </div>
            <div className={`p-4 rounded-xl border ${darkMode ? "bg-slate-900/30 border-slate-800" : "bg-white border-slate-200"}`}>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Outstanding Receipts</span>
              <span className="text-xl font-black text-amber-500 font-display mt-1 block">
                ${invoices.filter(i => i.status !== "Paid").reduce((acc, inv) => acc + inv.amount, 0).toLocaleString()} USD
              </span>
            </div>
            <div className={`p-4 rounded-xl border ${darkMode ? "bg-slate-900/30 border-slate-800" : "bg-white border-slate-200"}`}>
              <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">Invoiced Receipts Settled</span>
              <span className="text-xl font-black text-indigo-400 font-display mt-1 block">
                ${invoices.filter(i => i.status === "Paid").reduce((acc, inv) => acc + inv.amount, 0).toLocaleString()} USD
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Widget 1: Meeting Scheduler */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Video className="text-indigo-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Briefing Scheduler</h3>
                </div>
                <button
                  onClick={() => setActiveForm("meeting")}
                  className="py-1 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Sync Meeting
                </button>
              </div>

              <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                {meetings.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No synced briefings planned.</p>
                ) : (
                  meetings.map((m) => (
                    <div key={m.id} className="p-3.5 rounded-xl border border-slate-800/60 bg-slate-950/40 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-200">{m.title}</p>
                          <div className="flex items-center gap-2 mt-1 text-[9px] font-mono text-indigo-400 font-semibold">
                            <span>{m.time}</span>
                            <span>|</span>
                            <span>{new Date(m.date).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteMeeting(m.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>

                      <p className="text-[10px] text-slate-400 italic line-clamp-2 bg-slate-950 p-2 border border-slate-900 rounded-lg">
                        {m.agenda}
                      </p>

                      <div className="flex items-center justify-between text-[8px] font-mono text-slate-400 pt-1">
                        <span>Attendees: {m.attendees}</span>
                        <span className="flex items-center gap-1 text-indigo-400 font-bold hover:underline cursor-pointer">
                          Join Room <ExternalLink size={8} />
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Widget 2: Project Management / Deliverable Pipeline */}
            <div className={`p-5 rounded-2xl border col-span-2 ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CheckSquare className="text-emerald-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Corporate Pipeline Kanban</h3>
                </div>
                <button
                  onClick={() => setActiveForm("proftask")}
                  className="py-1 px-2.5 rounded-lg bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Add Deliverable Card
                </button>
              </div>

              {/* Kanban stages display */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-2 overflow-x-auto">
                {(["ToDo", "InProgress", "Review", "Done"] as const).map((stage) => {
                  const stageTasks = profTasks.filter((t) => t.stage === stage);
                  return (
                    <div key={stage} className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2 min-h-[220px]">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                        <span className="text-[9px] font-mono font-bold tracking-wider text-slate-400 uppercase">
                          {stage === "ToDo" ? "Backlog" : stage === "InProgress" ? "In Sprint" : stage === "Review" ? "Audit/QA" : "Shipped"}
                        </span>
                        <span className="text-[8px] font-bold bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full">
                          {stageTasks.length}
                        </span>
                      </div>

                      <div className="space-y-2 max-h-[200px] overflow-y-auto pr-0.5">
                        {stageTasks.map((t) => (
                          <div key={t.id} className="p-2.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-200 space-y-2 shadow-sm">
                            <p className="text-[11px] font-bold leading-tight">{t.title}</p>
                            <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                              <span>Assign: {t.assignee}</span>
                              <span className="font-bold text-emerald-400">{t.hoursEst}h</span>
                            </div>

                            {/* Dropdown switch stage */}
                            <div className="flex items-center justify-between pt-1 border-t border-slate-800/30 gap-2">
                              <select
                                value={t.stage}
                                onChange={(e) => updateProfTaskStage(t.id, e.target.value as any)}
                                className="bg-slate-950 border border-slate-800 text-[8px] rounded px-1 text-slate-400 outline-none cursor-pointer"
                              >
                                <option value="ToDo">To Do</option>
                                <option value="InProgress">In Progress</option>
                                <option value="Review">QA Review</option>
                                <option value="Done">Done</option>
                              </select>
                              <button
                                onClick={() => deleteProfTask(t.id)}
                                className="text-red-400 hover:text-red-300 transition-colors"
                              >
                                <Trash2 size={10} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Widget 3: Invoice Trackers */}
            <div className={`p-5 rounded-2xl border col-span-2 ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="text-emerald-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Invoice Ledger Ledger</h3>
                </div>
                <button
                  onClick={() => setActiveForm("invoice")}
                  className="py-1 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Issue Invoice
                </button>
              </div>

              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {invoices.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No logged invoice accounts.</p>
                ) : (
                  invoices.map((inv) => (
                    <div key={inv.id} className="p-3 rounded-xl border border-slate-800/60 bg-slate-950/30 flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold text-slate-300">
                            {inv.invoiceNum}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400">
                            Client: {inv.client}
                          </span>
                        </div>
                        <p className="text-xs font-black text-slate-100 mt-1">${inv.amount.toLocaleString()} USD</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <select
                          value={inv.status}
                          onChange={(e) => updateInvoiceStatus(inv.id, e.target.value as any)}
                          className={`text-[9px] font-bold border rounded px-2 py-1 outline-none cursor-pointer ${
                            inv.status === "Paid"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : inv.status === "Overdue"
                              ? "bg-red-500/10 border-red-500/20 text-red-400"
                              : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                          }`}
                        >
                          <option value="Sent">Sent (Unsettled)</option>
                          <option value="Paid">Paid (Settled)</option>
                          <option value="Overdue">Overdue</option>
                        </select>

                        <div className="text-right">
                          <span className="text-[8px] font-mono text-slate-400 block uppercase">Due Date</span>
                          <span className="text-[9px] font-mono text-slate-300">{calculateDaysLeft(inv.dueDate)}</span>
                        </div>

                        <button
                          onClick={() => deleteInvoice(inv.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Widget 4: Client SLA/Deadlines */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Award className="text-amber-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">External SLA Deadlines</h3>
                </div>
                <button
                  onClick={() => setActiveForm("clientdl")}
                  className="py-1 px-2.5 rounded-lg bg-amber-600/20 text-amber-400 border border-amber-500/20 hover:bg-amber-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Add SLA
                </button>
              </div>

              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {clientDeadlines.length === 0 ? (
                  <p className="text-[11px] text-slate-500 italic py-4 text-center">No upcoming client deliverables.</p>
                ) : (
                  clientDeadlines.map((dl) => (
                    <div key={dl.id} className="p-3 rounded-xl border border-slate-800/60 bg-slate-950/45 space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-xs font-bold text-slate-100">{dl.client}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{dl.deliverable}</p>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono ${
                          dl.priority === "High" ? "bg-red-500/15 text-red-400" : "bg-slate-800 text-slate-400"
                        }`}>
                          {dl.priority} priority
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 pt-1 border-t border-slate-800/30">
                        <span>Due {new Date(dl.dueDate).toLocaleDateString()}</span>
                        <span className="text-amber-400 font-semibold">{calculateDaysLeft(dl.dueDate)}</span>
                        <button
                          onClick={() => deleteClientDeadline(dl.id)}
                          className="p-1 rounded text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Widget 5: Daily Agenda Hourly Slices */}
            <div className={`p-5 rounded-2xl border ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="text-cyan-400" size={16} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Daily Agenda Hour Blocks</h3>
                </div>
                <button
                  onClick={() => setActiveForm("agenda")}
                  className="py-1 px-2.5 rounded-lg bg-cyan-600/20 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-600 hover:text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Plus size={12} /> Log Block
                </button>
              </div>

              {/* Hour segments list */}
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                {["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"].map((hour) => {
                  const saved = dailyAgenda.find((a) => a.hourSlot === hour);
                  return (
                    <div key={hour} className="flex items-center gap-3 p-1.5 rounded-lg bg-slate-950/20 border border-slate-900/50">
                      <span className="text-[10px] font-mono font-black text-slate-400 w-12 text-center shrink-0">
                        {hour}
                      </span>
                      <div className="flex-1 min-w-0 flex items-center justify-between gap-2">
                        {saved ? (
                          <>
                            <p className="text-xs font-medium text-slate-200 truncate">{saved.title}</p>
                            <button
                              onClick={() => clearAgendaSlot(hour)}
                              className="p-1 rounded text-red-400 hover:bg-red-500/10 shrink-0 cursor-pointer"
                            >
                              <Trash2 size={10} />
                            </button>
                          </>
                        ) : (
                          <span className="text-[10px] text-slate-600 italic">No session scheduled.</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- MODAL / FORM RENDERS ---------------- */}
      <AnimatePresence>
        {activeForm === "assignment" && renderFormBackdrop("Add New Assignment", (
          <form onSubmit={handleAddAssignment} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Course Code</label>
              <input
                type="text"
                placeholder="e.g. CS-401"
                value={assCourse}
                onChange={(e) => setAssCourse(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Assignment Title</label>
              <input
                type="text"
                placeholder="e.g. Red-Black Trees Practice Worksheet"
                value={assTitle}
                onChange={(e) => setAssTitle(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Due Date</label>
              <input
                type="date"
                value={assDate}
                onChange={(e) => setAssDate(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Add to Tracker
            </button>
          </form>
        ))}

        {activeForm === "study" && renderFormBackdrop("Plan Study Block", (
          <form onSubmit={handleAddStudyBlock} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Subject / Course</label>
              <input
                type="text"
                placeholder="e.g. Biology-102"
                value={studyCourse}
                onChange={(e) => setStudyCourse(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Study Topic Details</label>
              <input
                type="text"
                placeholder="e.g. Mitosis Review and diagrams"
                value={studyTopic}
                onChange={(e) => setStudyTopic(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Hours</label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={studyHours}
                  onChange={(e) => setStudyHours(Number(e.target.value))}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Scheduled Date</label>
                <input
                  type="date"
                  value={studyDate}
                  onChange={(e) => setStudyDate(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Plan Block
            </button>
          </form>
        ))}

        {activeForm === "exam" && renderFormBackdrop("Add Exam Schedule", (
          <form onSubmit={handleAddExam} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Exam Course / Name</label>
              <input
                type="text"
                placeholder="e.g. Chemistry-101 Final Exam"
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Exam Date</label>
              <input
                type="date"
                value={examDateStr}
                onChange={(e) => setExamDateStr(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Estimated Readiness</label>
              <input
                type="range"
                min="0"
                max="100"
                value={examReadiness}
                onChange={(e) => setExamReadiness(Number(e.target.value))}
                className="w-full accent-amber-500 h-1 rounded bg-slate-800 cursor-pointer mt-1"
              />
              <span className="text-[10px] font-mono text-slate-400 mt-1 block">Current estimate: {examReadiness}%</span>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Log Exam Countdown
            </button>
          </form>
        ))}

        {activeForm === "project" && renderFormBackdrop("Add Milestone Tracker", (
          <form onSubmit={handleAddProject} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Group Project Name</label>
              <input
                type="text"
                placeholder="e.g. AI-ML Capstone Group A"
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Deliverable Milestone</label>
              <input
                type="text"
                placeholder="e.g. Finish database migration proposals"
                value={projMilestone}
                onChange={(e) => setProjMilestone(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Team Members</label>
              <input
                type="text"
                placeholder="e.g. Alex, Lisa, Dave"
                value={projTeam}
                onChange={(e) => setProjTeam(e.target.value)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Risk Level</label>
              <select
                value={projRisk}
                onChange={(e) => setProjRisk(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
              >
                <option value="Low">Low Risk</option>
                <option value="Medium">Medium Risk</option>
                <option value="High">High Risk</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Save Milestone
            </button>
          </form>
        ))}

        {activeForm === "goal" && renderFormBackdrop("Add Semester Goal", (
          <form onSubmit={handleAddGoal} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Goal description</label>
              <input
                type="text"
                placeholder="e.g. Finish read list biology chapter logs"
                value={goalTextVal}
                onChange={(e) => setGoalTextVal(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Goal type</label>
                <select
                  value={goalTypeVal}
                  onChange={(e) => setGoalTypeVal(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
                >
                  <option value="gpa">GPA Achievement</option>
                  <option value="credits">Credit Hours</option>
                  <option value="books">Reference Reading</option>
                  <option value="other">General Other</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Starting Progress %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={goalProgressVal}
                  onChange={(e) => setGoalProgressVal(Number(e.target.value))}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Create Goal
            </button>
          </form>
        ))}

        {activeForm === "meeting" && renderFormBackdrop("Sync Corporate Meeting", (
          <form onSubmit={handleAddMeeting} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Briefing Title</label>
              <input
                type="text"
                placeholder="e.g. Q3 Roadmap Review meeting"
                value={meetTitle}
                onChange={(e) => setMeetTitle(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Meeting Date</label>
                <input
                  type="date"
                  value={meetDate}
                  onChange={(e) => setMeetDate(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Meeting Time</label>
                <input
                  type="time"
                  value={meetTime}
                  onChange={(e) => setMeetTime(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Attendees List</label>
              <input
                type="text"
                placeholder="e.g. Alice, Bob, CEO"
                value={meetAttendees}
                onChange={(e) => setMeetAttendees(e.target.value)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Agenda Summary</label>
              <textarea
                placeholder="e.g. Review client proposals and assign delivery metrics."
                value={meetAgenda}
                onChange={(e) => setMeetAgenda(e.target.value)}
                rows={2}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Sync Briefing
            </button>
          </form>
        ))}

        {activeForm === "proftask" && renderFormBackdrop("Add Corporate Card", (
          <form onSubmit={handleAddProfTask} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Deliverable Title</label>
              <input
                type="text"
                placeholder="e.g. Audit legacy microservices"
                value={pTaskTitle}
                onChange={(e) => setPTaskTitle(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Estimated Hours</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={pTaskHours}
                  onChange={(e) => setPTaskHours(Number(e.target.value))}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Assignee</label>
                <input
                  type="text"
                  placeholder="e.g. Me or Stacy"
                  value={pTaskAssignee}
                  onChange={(e) => setPTaskAssignee(e.target.value)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Initial Pipeline Stage</label>
              <select
                value={pTaskStage}
                onChange={(e) => setPTaskStage(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
              >
                <option value="ToDo">To Do (Backlog)</option>
                <option value="InProgress">In Progress</option>
                <option value="Review">QA Audit Review</option>
                <option value="Done">Shipped Done</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Add Card
            </button>
          </form>
        ))}

        {activeForm === "invoice" && renderFormBackdrop("Issue New Ledger Invoice", (
          <form onSubmit={handleAddInvoice} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Invoice Code</label>
                <input
                  type="text"
                  placeholder="e.g. INV-2026-004"
                  value={invNum}
                  onChange={(e) => setInvNum(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Client Name</label>
                <input
                  type="text"
                  placeholder="e.g. Acme Corp"
                  value={invClient}
                  onChange={(e) => setInvClient(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Amount ($ USD)</label>
                <input
                  type="number"
                  min="1"
                  max="100000"
                  value={invAmount}
                  onChange={(e) => setInvAmount(Number(e.target.value))}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">SLA Due Date</label>
                <input
                  type="date"
                  value={invDate}
                  onChange={(e) => setInvDate(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Status</label>
              <select
                value={invStatus}
                onChange={(e) => setInvStatus(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
              >
                <option value="Sent">Sent (Unsettled)</option>
                <option value="Paid">Paid (Settled)</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Log Invoice
            </button>
          </form>
        ))}

        {activeForm === "clientdl" && renderFormBackdrop("Add Client SLA Delivery", (
          <form onSubmit={handleAddClientDeadline} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Client Organization</label>
              <input
                type="text"
                placeholder="e.g. Apex Investors"
                value={clClient}
                onChange={(e) => setClClient(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">SLA Deliverable Item</label>
              <input
                type="text"
                placeholder="e.g. Pitch deck pitch slides draft"
                value={clDeliverable}
                onChange={(e) => setClDeliverable(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Target Due Date</label>
                <input
                  type="date"
                  value={clDate}
                  onChange={(e) => setClDate(e.target.value)}
                  required
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Priority</label>
                <select
                  value={clPriority}
                  onChange={(e) => setClPriority(e.target.value as any)}
                  className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
                >
                  <option value="Low">Low Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="High">High Priority</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Add SLA Target
            </button>
          </form>
        ))}

        {activeForm === "agenda" && renderFormBackdrop("Schedule Workday Block", (
          <form onSubmit={handleSetAgenda} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Hour Slot Selection</label>
              <select
                value={agendaSlot}
                onChange={(e) => setAgendaSlot(e.target.value)}
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-300 outline-none"
              >
                <option value="08:00">08:00 AM</option>
                <option value="09:00">09:00 AM</option>
                <option value="10:00">10:00 AM</option>
                <option value="11:00">11:00 AM</option>
                <option value="12:00">12:00 PM</option>
                <option value="13:00">01:00 PM</option>
                <option value="14:00">02:00 PM</option>
                <option value="15:00">03:00 PM</option>
                <option value="16:00">04:00 PM</option>
                <option value="17:00">05:00 PM</option>
                <option value="18:00">06:00 PM</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Block Activity / Topic</label>
              <input
                type="text"
                placeholder="e.g. focused task deployment session"
                value={agendaTitle}
                onChange={(e) => setAgendaTitle(e.target.value)}
                required
                className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 focus:border-indigo-500 text-white outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer mt-2"
            >
              Schedule Block
            </button>
          </form>
        ))}
      </AnimatePresence>
    </div>
  );
}
