/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  ShieldAlert,
  Calendar as CalendarIcon,
  CheckCircle,
  Clock,
  Plus,
  Trash2,
  AlertTriangle,
  Flame,
  User,
  Sliders,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  X,
  FileText,
  Search,
  Filter,
  Check,
  TrendingUp,
  BrainCircuit,
  GraduationCap,
  Briefcase,
  ChevronRight,
  Menu,
  ChevronDown,
  LogOut,
  Sun,
  Moon,
  Bell,
  Info,
  Calendar,
  Lock,
  Mail,
  UserPlus,
  Compass,
  LineChart,
  HelpCircle,
  Clock3
} from "lucide-react";

import DocsDrawer from "./components/DocsDrawer";
import RoleDashboard from "./components/RoleDashboard";
import { Task, FocusSession, ProductivityProfile, Notification, AIRecommendation, TaskHistory, getRiskLevel } from "./types";

export default function App() {
  // Theme State
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Authentication States
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [authView, setAuthView] = useState<"login" | "register">("login");
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>("");

  // Register Fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regUserType, setRegUserType] = useState<"student" | "professional">("student");

  // Login Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // App Core States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const [profile, setProfile] = useState<ProductivityProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<string>("");
  const [taskHistory, setTaskHistory] = useState<TaskHistory[]>([]);

  // Navigation / Tabs
  // Added "simulator" and "analytics" to active tabs for the new Modules
  const [activeTab, setActiveTab] = useState<"dashboard" | "tasks" | "analytics" | "focus" | "calendar" | "simulator" | "profile">("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Task Filter / Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedPriority, setSelectedPriority] = useState<string>("All");
  const [selectedRisk, setSelectedRisk] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("Pending");

  // Create Task Modal
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskDeadline, setTaskDeadline] = useState("");
  const [taskCategory, setTaskCategory] = useState("Academic");
  const [taskPriority, setTaskPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [taskEstimatedHrs, setTaskEstimatedHrs] = useState<number>(3);
  const [taskDifficulty, setTaskDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [taskTagsText, setTaskTagsText] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  // Focus Timer States
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [selectedFocusTaskId, setSelectedFocusTaskId] = useState<string>("general");
  const [focusNotes, setFocusNotes] = useState("");
  const [isSavingFocus, setIsSavingFocus] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // What-If Simulator States
  const [simTaskId, setSimTaskId] = useState<string>("");
  const [simDelayDays, setSimDelayDays] = useState<number>(2);
  const [simulating, setSimulating] = useState<boolean>(false);
  const [simResult, setSimResult] = useState<any | null>(null);

  // Arbitrary task simulator fields
  const [simCustomTitle, setSimCustomTitle] = useState("Math Homework Postponement");
  const [simCustomDeadline, setSimCustomDeadline] = useState(new Date(Date.now() + 24 * 3600 * 1000).toISOString().split("T")[0]);
  const [simCustomDuration, setSimCustomDuration] = useState<number>(4);
  const [simCustomDifficulty, setSimCustomDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");

  // Email Extraction State
  const [extractorText, setExtractorText] = useState("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionSuccessCount, setExtractionSuccessCount] = useState<number | null>(null);

  // Profile manager states
  const [profileWorkingHoursStart, setProfileWorkingHoursStart] = useState("09:00");
  const [profileWorkingHoursEnd, setProfileWorkingHoursEnd] = useState("17:00");

  // Selected Task View for detail / rescue
  const [detailedTask, setDetailedTask] = useState<Task | null>(null);

  // Calendar Day Selection
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number | null>(28);

  // Docs Drawer state
  const [isDocsOpen, setIsDocsOpen] = useState(false);

  // PWA Banner State
  const [showPwaBanner, setShowPwaBanner] = useState(true);

  // Path routing state
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname;
    const isProtected = ["/dashboard", "/tasks", "/calendar", "/analytics", "/profile"].includes(path);
    const hasAuth = localStorage.getItem("token");
    if (isProtected && !hasAuth) {
      return "/login";
    }
    return path || "/";
  });

  // Auth Modal state
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register">("login");

  // Sync activeTab with currentPath on startup or changes
  useEffect(() => {
    const path = currentPath;
    if (path === "/dashboard") setActiveTab("dashboard");
    else if (path === "/tasks") setActiveTab("tasks");
    else if (path === "/calendar") setActiveTab("calendar");
    else if (path === "/analytics") setActiveTab("analytics");
    else if (path === "/profile") setActiveTab("profile");
  }, [currentPath]);

  // Handle browser navigation (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setCurrentPath(path);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    const isProtected = ["/dashboard", "/tasks", "/calendar", "/analytics", "/profile"].includes(path);
    if (isProtected && (!token || !currentUser)) {
      setAuthModalTab("login");
      setIsAuthModalOpen(true);
      window.history.pushState({}, "", "/login");
      setCurrentPath("/login");
      return;
    }
    window.history.pushState({}, "", path);
    setCurrentPath(path);
  };

  const checkAuthOrOpenModal = (actionDescription?: string): boolean => {
    if (!token || !currentUser) {
      setAuthModalTab("login");
      setIsAuthModalOpen(true);
      return false;
    }
    return true;
  };

  // Refresh user data if token is set
  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setCurrentUser(null);
    }
  }, [token]);

  // Handle active notifications countdown or polling
  useEffect(() => {
    if (token && currentUser) {
      loadAllData();
    }
  }, [currentUser]);

  // Pomodoro Timer Logic
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => {
        if (timerSeconds > 0) {
          setTimerSeconds((prev) => prev - 1);
        } else if (timerSeconds === 0) {
          if (timerMinutes > 0) {
            setTimerMinutes((prev) => prev - 1);
            setTimerSeconds(59);
          } else {
            handleTimerComplete();
          }
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerRunning, timerMinutes, timerSeconds]);

  // Fetch Current User Object
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const u = await res.json();
        setCurrentUser(u);
      } else {
        // Clear stale token
        handleLogout();
      }
    } catch (e) {
      console.error("Error verifying current user:", e);
      handleLogout();
    }
  };

  const loadAllData = async () => {
    fetchTasks();
    fetchSessions();
    fetchProfile();
    fetchNotifications();
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setTasks(data);
        if (data.length > 0 && !simTaskId) {
          setSimTaskId(data[0]._id);
        }
      }
    } catch (e) {
      console.error("Error loading tasks:", e);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/focus", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (e) {
      console.error("Error loading sessions:", e);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProfile(data);
        if (data.bestWorkingHours) {
          setProfileWorkingHoursStart(data.bestWorkingHours.start || "09:00");
          setProfileWorkingHoursEnd(data.bestWorkingHours.end || "17:00");
        }
      }
    } catch (e) {
      console.error("Error loading profile:", e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error("Error loading notifications:", e);
    }
  };

  // Auth Operations
  const handleLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setAuthError("Email and Password are required");
      return;
    }
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        setLoginEmail("");
        setLoginPassword("");
      } else {
        setAuthError(data.error || "Login failed");
      }
    } catch (error) {
      setAuthError("Server unavailable or networking error");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      setAuthError("Name, Email, and Password are required");
      return;
    }
    setAuthLoading(true);
    setAuthError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          userType: regUserType
        })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
        setRegName("");
        setRegEmail("");
        setRegPassword("");
      } else {
        setAuthError(data.error || "Registration failed");
      }
    } catch (error) {
      setAuthError("Server unavailable or networking error");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "judge@deadlineguardian.ai", password: "deadlineguardian" })
      });
      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setCurrentUser(data.user);
      } else {
        setAuthError(data.error || "Guest login failed");
      }
    } catch (error) {
      setAuthError("Server connection error for Guest authentication");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setCurrentUser(null);
    setTasks([]);
    setSessions([]);
    setProfile(null);
    setNotifications([]);
    setSimResult(null);
  };

  // Task Operations
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkAuthOrOpenModal()) return;
    if (!taskTitle || !taskDeadline) return;

    setIsCreatingTask(true);
    const splitTags = taskTagsText
      ? taskTagsText.split(",").map((t) => t.trim()).filter((t) => t.length > 0)
      : [taskCategory];

    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: taskTitle,
          description: taskDesc,
          category: taskCategory,
          priority: taskPriority,
          deadline: new Date(taskDeadline).toISOString(),
          estimatedDuration: Number(taskEstimatedHrs),
          difficulty: taskDifficulty,
          tags: splitTags
        })
      });

      if (res.ok) {
        const created = await res.json();
        setTasks((prev) => [created, ...prev]);
        setIsNewTaskModalOpen(false);
        // Reset form fields
        setTaskTitle("");
        setTaskDesc("");
        setTaskDeadline("");
        setTaskTagsText("");
        setTaskEstimatedHrs(3);
        setTaskDifficulty("Medium");
        loadAllData();
      }
    } catch (e) {
      console.error("Error creating task:", e);
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleToggleTaskStatus = async (id: string, currentStatus: "Pending" | "Completed") => {
    if (!checkAuthOrOpenModal()) return;
    const nextStatus = currentStatus === "Pending" ? "Completed" : "Pending";
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
        // Refresh detail window
        if (detailedTask && detailedTask._id === id) {
          setDetailedTask(updated);
        }
        loadAllData();
      }
    } catch (e) {
      console.error("Error updating task status:", e);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!checkAuthOrOpenModal()) return;
    if (!window.confirm("Are you sure you want to delete this task? This action is irreversible.")) return;

    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t._id !== id));
        if (detailedTask && detailedTask._id === id) {
          setDetailedTask(null);
        }
        if (simTaskId === id) {
          setSimTaskId("");
        }
        loadAllData();
      }
    } catch (e) {
      console.error("Error deleting task:", e);
    }
  };

  // Run customized dynamic Rescue Plan generation
  const handleGenerateRescuePlan = async (taskId: string) => {
    if (!checkAuthOrOpenModal()) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}/rescue`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
        setDetailedTask(updated);
      }
    } catch (e) {
      console.error("Error generating rescue plan:", e);
    }
  };

  // Run customized dynamic Emergency Plan generation
  const handleGenerateEmergencyPlan = async (taskId: string) => {
    if (!checkAuthOrOpenModal()) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}/emergency`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const updated = await res.json();
        setTasks((prev) => prev.map((t) => (t._id === taskId ? updated : t)));
        setDetailedTask(updated);
      }
    } catch (e) {
      console.error("Error generating emergency plan:", e);
    }
  };

  // Focus Session Management
  const startTimer = () => {
    if (!checkAuthOrOpenModal()) return;
    setTimerRunning(true);
  };

  const pauseTimer = () => {
    setTimerRunning(false);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerMinutes(profile?.focusDuration || 25);
    setTimerSeconds(0);
  };

  const handleTimerComplete = async () => {
    setTimerRunning(false);
    setIsSavingFocus(true);

    try {
      const loggedMinutes = profile?.focusDuration || 25;
      const res = await fetch("/api/focus", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          duration: loggedMinutes,
          taskId: selectedFocusTaskId === "general" ? undefined : selectedFocusTaskId,
          notes: focusNotes || "Completed Pomodoro focus session"
        })
      });

      if (res.ok) {
        setFocusNotes("");
        loadAllData();
        alert(`🎉 Focus session successfully saved! Your productivity profile streak has been verified.`);
      }
    } catch (error) {
      console.error("Error saving focus logs:", error);
    } finally {
      setIsSavingFocus(false);
      resetTimer();
    }
  };

  // What-If Simulator Run
  const handleRunSimulator = async () => {
    if (!checkAuthOrOpenModal()) return;
    setSimulating(true);
    setSimResult(null);

    const isCustomTask = simTaskId === "custom";

    const payload = isCustomTask
      ? {
          delayDays: simDelayDays,
          taskData: {
            title: simCustomTitle,
            deadline: new Date(simCustomDeadline).toISOString(),
            estimatedDuration: Number(simCustomDuration),
            difficulty: simCustomDifficulty
          }
        }
      : {
          taskId: simTaskId,
          delayDays: simDelayDays
        };

    try {
      const res = await fetch("/api/ai/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
      } else {
        alert("Failed to parse simulated predictions.");
      }
    } catch (error) {
      console.error("Simulator error:", error);
    } finally {
      setSimulating(false);
    }
  };

  // Apply simulated delay permanently on task in DB
  const handleApplySimulatedDelay = async () => {
    if (!checkAuthOrOpenModal()) return;
    if (!simResult || simTaskId === "custom") return;

    try {
      const res = await fetch(`/api/tasks/${simTaskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          deadline: simResult.newDeadline
        })
      });

      if (res.ok) {
        alert("🗓️ Deadline postponed and calendar slots rescheduled successfully.");
        setSimResult(null);
        loadAllData();
        setActiveTab("tasks");
      }
    } catch (error) {
      console.error("Apply delay error:", error);
    }
  };

  // Extract from Email / Syllabus
  const handleEmailExtract = async () => {
    if (!checkAuthOrOpenModal()) return;
    if (!extractorText.trim()) return;
    setIsExtracting(true);
    setExtractionSuccessCount(null);

    try {
      const res = await fetch("/api/ai/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ textContent: extractorText })
      });

      if (res.ok) {
        const imported = await res.json();
        setExtractionSuccessCount(imported.length);
        setExtractorText("");
        loadAllData();
      } else {
        alert("Failed to extract data. Ensure your prompt contains deadline info.");
      }
    } catch (error) {
      console.error("Extraction error:", error);
    } finally {
      setIsExtracting(false);
    }
  };

  // Update Profile Working metrics
  const handleUpdateProfileWorkingHours = async () => {
    if (!checkAuthOrOpenModal()) return;
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          bestWorkingHours: {
            start: profileWorkingHoursStart,
            end: profileWorkingHoursEnd
          }
        })
      });

      if (res.ok) {
        alert("Saved working energy parameters successfully!");
        loadAllData();
      }
    } catch (error) {
      console.error("Profile updates error:", error);
    }
  };

  // Clear Notification Banner
  const handleClearNotifications = async () => {
    if (!checkAuthOrOpenModal()) return;
    try {
      await fetch("/api/notifications/clear", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications([]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    if (!checkAuthOrOpenModal()) return;
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => n._id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Task Filter Pipeline
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === "All" || task.category === selectedCategory;
    const matchesPriority = selectedPriority === "All" || task.priority === selectedPriority;
    
    const matchesRisk =
      selectedRisk === "All" ||
      getRiskLevel(task.riskPercentage) === selectedRisk;

    const matchesStatus =
      selectedStatus === "All" || task.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesPriority && matchesRisk && matchesStatus;
  });


  // ---------------- PUBLIC LANDING & AUTH SYSTEM ----------------
  const renderPublicPage = () => {
    const isLoginPath = currentPath === "/login";
    const isRegisterPath = currentPath === "/register";
    const isAboutPath = currentPath === "/about";
    const isDemoPath = currentPath === "/demo";
    const isFeaturesPath = currentPath === "/features";
    const isHomePath = currentPath === "/" || currentPath === "";

    return (
      <div className={`min-h-screen font-sans transition-colors duration-300 ${
        darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
      } flex flex-col`}>
        {/* Public Top Navbar */}
        <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          darkMode ? "bg-slate-950/80 border-slate-900" : "bg-white/80 border-slate-200"
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            {/* Brand Logo */}
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigateTo("/")}>
              <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0">
                <ShieldAlert size={20} />
              </div>
              <div>
                <span className="font-display font-bold text-sm block tracking-tight">Deadline Guardian AI</span>
                <span className="text-[9px] font-mono text-indigo-400 font-semibold tracking-wider uppercase">Active Threat Prevention</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center space-x-1.5">
              {[
                { path: "/", label: "Home" },
                { path: "/features", label: "Features" },
                { path: "/demo", label: "AI Showcase & Demo" },
                { path: "/about", label: "About Vision" }
              ].map((link) => (
                <button
                  key={link.path}
                  onClick={() => navigateTo(link.path)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-tight transition-all cursor-pointer ${
                    currentPath === link.path
                      ? "bg-indigo-600/10 text-indigo-400 font-bold"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/20"
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </nav>

            {/* Right Controls */}
            <div className="hidden md:flex items-center space-x-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-full border transition-all ${
                  darkMode ? "bg-slate-900 border-slate-800 text-yellow-400" : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button
                onClick={() => navigateTo("/login")}
                className="py-1.5 px-3 rounded-lg border border-slate-800 hover:border-slate-700 text-xs font-semibold cursor-pointer text-slate-300"
              >
                Sign In
              </button>
              <button
                onClick={handleGuestLogin}
                className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/15 cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles size={13} />
                Try Judge Demo
              </button>
            </div>

            {/* Mobile Nav Toggle */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-1.5 rounded-full border ${
                  darkMode ? "bg-slate-900 border-slate-800 text-yellow-400" : "bg-white border-slate-200 text-slate-800"
                }`}
              >
                {darkMode ? <Sun size={14} /> : <Moon size={14} />}
              </button>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={`p-1.5 rounded-lg border ${
                  darkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-white border-slate-200 text-slate-600"
                }`}
              >
                <Menu size={16} />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {sidebarOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex">
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setSidebarOpen(false)}></div>
            <div className={`relative w-64 max-w-xs flex flex-col p-5 h-full transition-all ${
              darkMode ? "bg-slate-900 text-slate-100" : "bg-white text-slate-900"
            }`}>
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/30">
                <span className="font-display font-bold text-xs">Navigation Menu</span>
                <button onClick={() => setSidebarOpen(false)} className="text-slate-400">
                  <X size={18} />
                </button>
              </div>

              <div className="flex-1 space-y-2">
                {[
                  { path: "/", label: "Home", icon: <Compass size={16} /> },
                  { path: "/features", label: "Features List", icon: <CheckCircle size={16} /> },
                  { path: "/demo", label: "AI Showcase & Demo", icon: <Sparkles size={16} /> },
                  { path: "/about", label: "About Vision", icon: <Info size={16} /> }
                ].map((link) => (
                  <button
                    key={link.path}
                    onClick={() => { navigateTo(link.path); setSidebarOpen(false); }}
                    className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold flex items-center gap-3 transition-all ${
                      currentPath === link.path
                        ? "bg-indigo-600 text-white"
                        : "text-slate-400 hover:bg-slate-800/40"
                    }`}
                  >
                    {link.icon}
                    {link.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t border-slate-800/30">
                <button
                  onClick={() => { navigateTo("/login"); setSidebarOpen(false); }}
                  className="w-full py-2 rounded-lg text-xs font-medium text-slate-300 border border-slate-800 bg-slate-950/20"
                >
                  Sign In
                </button>
                <button
                  onClick={() => { handleGuestLogin(); setSidebarOpen(false); }}
                  className="w-full py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={13} />
                  Launch Judge Demo
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Public Content Panels */}
        <main className="flex-1">
          {/* HOME LANDING */}
          {isHomePath && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 space-y-20">
              {/* Hero Banner */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-7 space-y-6">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase bg-indigo-600/10 border border-indigo-500/20 text-indigo-400">
                    <Sparkles size={12} /> Powered by Gemini & MongoDB Atlas
                  </div>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black font-display tracking-tight leading-[1.1]">
                    Mitigate Deadline Risk <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">Before It's Too Late</span>
                  </h1>
                  <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-xl">
                    Most organizers are passive containers. Deadline Guardian AI actively forecasts deadline failure likelihood, extracts structured timetables from unformatted text, and formats direct emergency playbooks to save last-minute deliverables.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <button
                      onClick={handleGuestLogin}
                      className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/20 transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Sparkles size={16} />
                      Instant 1-Click Demo
                    </button>
                    <button
                      onClick={() => navigateTo("/register")}
                      className="px-6 py-3 rounded-xl border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold text-sm transition-all cursor-pointer"
                    >
                      Create Free Account
                    </button>
                  </div>
                </div>

                {/* Hero Dashboard Preview mockup */}
                <div className="lg:col-span-5">
                  <div className={`p-6 rounded-2xl border ${
                    darkMode ? "bg-slate-900/40 border-slate-900 shadow-2xl" : "bg-white border-slate-200 shadow-xl"
                  } space-y-6`}>
                    <div className="flex justify-between items-center pb-4 border-b border-slate-800/20">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Active Forecast Alert</span>
                      </div>
                      <span className="text-[10px] font-mono text-red-400 font-bold bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">92% Risk Level</span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-sm font-bold font-display">System Architecture Overview</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Client App communicates securely through a production-grade Express REST API Layer to dynamic MongoDB Atlas collections. AI calculations run lazily via Google Gemini 3.5 Flash models to ensure data durability.
                      </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-2">
                      <div className="flex justify-between text-[10px] font-mono text-slate-400">
                        <span>Database Engines</span>
                        <span className="text-indigo-400 font-bold">MongoDB Atlas</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full w-[100%] rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stat callouts */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { value: "0-30", label: "Low Risk State", color: "text-emerald-400" },
                  { value: "31-70", label: "Medium Risk State", color: "text-amber-400" },
                  { value: "71-100", label: "High Risk State", color: "text-red-400" },
                  { value: "3.5 Flash", label: "Gemini Model Engine", color: "text-indigo-400" }
                ].map((stat, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border text-center ${
                    darkMode ? "bg-slate-900/20 border-slate-900" : "bg-white border-slate-200"
                  }`}>
                    <div className={`text-xl md:text-2xl font-black font-display ${stat.color}`}>{stat.value}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-mono tracking-wider mt-1">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEATURES PAGE */}
          {isFeaturesPath && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center max-w-2xl mx-auto space-y-3">
                <h2 className="text-3xl font-black font-display tracking-tight">Tailored Productivity Arsenal</h2>
                <p className="text-sm text-slate-400">
                  Every feature is purposefully integrated to support seamless, fail-safe task management for academics and business professionals.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: "Smart Task Management", desc: "Interactive cards supporting customizable priority flags, tags, and dynamic subtask states.", icon: <CheckCircle className="text-indigo-400" /> },
                  { title: "Deadline Risk Prediction", desc: "Dynamic risk indicators recalculated live using Gemini algorithms (0-30% Low, 31-70% Medium, 71-100% High).", icon: <ShieldAlert className="text-red-400" /> },
                  { title: "AI Rescue Mode", desc: "Generates bespoke strategies and rescue scripts to handle delayed work securely.", icon: <Sparkles className="text-amber-400" /> },
                  { title: "Emergency Planner", desc: "A structured, fast-paced game plan to compile deliverables in high-stakes environments.", icon: <Flame className="text-rose-400" /> },
                  { title: "Email / PDF Extraction", desc: "Parse unformatted copy-paste emails or syllabi. Extracted task matrices compile automatically.", icon: <FileText className="text-indigo-400" /> },
                  { title: "Smart Calendar Matrix", desc: "Interactive calendar visualizes looming deliverables, task densities, and study schedules.", icon: <CalendarIcon className="text-emerald-400" /> },
                  { title: "Intelligent Notifications", desc: "Live in-app notices warning you about high-risk tasks and focus streaks.", icon: <Bell className="text-purple-400" /> },
                  { title: "Productivity Profiles", desc: "Maintains records of best working hours, completed streaks, and target focus metrics.", icon: <User className="text-blue-400" /> },
                  { title: "What-If Simulator", desc: "Evaluate alternative schedules and delays to see impact metrics before changing commitments.", icon: <Sliders className="text-amber-400" /> }
                ].map((f, idx) => (
                  <div key={idx} className={`p-6 rounded-2xl border flex gap-4 ${
                    darkMode ? "bg-slate-900/30 border-slate-900 hover:border-slate-800" : "bg-white border-slate-200 hover:border-slate-300"
                  } transition-all duration-300`}>
                    <div className="p-2.5 rounded-xl bg-indigo-600/10 h-fit text-indigo-400 shrink-0">
                      {f.icon}
                    </div>
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-bold font-display">{f.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI SHOWCASE & DEMO */}
          {isDemoPath && (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
              <div className="text-center space-y-3">
                <h2 className="text-3xl font-black font-display tracking-tight">AI Diagnostic Showcase</h2>
                <p className="text-sm text-slate-400">
                  Observe how the predictive AI architecture actively analyzes unstructured input to mitigate real-world deadline threats.
                </p>
              </div>

              {/* Interactive preview box */}
              <div className={`p-6 md:p-8 rounded-3xl border ${
                darkMode ? "bg-slate-900/30 border-slate-900" : "bg-white border-slate-200 shadow-sm"
              } space-y-6`}>
                <div className="space-y-2">
                  <span className="text-[10px] font-mono tracking-widest text-indigo-400 font-bold uppercase block">Core Machine Engine</span>
                  <h3 className="text-lg font-bold font-display">Calculated Threat Resolution Matrix</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Unlike standard calendars that just log tasks, Deadline Guardian actively queries Gemini models on task description complexity, best productive hours, and remaining duration to supply alternative reschedule paths.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase">Threat Calculation</span>
                    <p className="text-amber-400 font-bold">What-If Postpone</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase">Database Cache</span>
                    <p className="text-indigo-400 font-bold">MongoDB Atlas</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-1">
                    <span className="text-slate-400 text-[10px] uppercase">Calculated Level</span>
                    <p className="text-emerald-400 font-bold">Dynamic (0-100)</p>
                  </div>
                </div>

                {/* 1-Click bypass box */}
                <div className="p-6 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-4">
                  <div className="flex items-start gap-3">
                    <Sparkles className="text-indigo-400 shrink-0 mt-0.5" size={18} />
                    <div>
                      <h4 className="text-xs font-bold text-indigo-300">Hackathon Evaluator Direct Bypass</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        No email verification or sign-ups required. Click below to load into the preloaded Guest Judge account populated with mock data, historical analytics graphs, focus matrices, and pending high-risk projects.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleGuestLogin}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/15 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} />
                    Launch Preloaded Judge Demo (1-Click)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ABOUT VISION */}
          {isAboutPath && (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
              <div className="space-y-4 text-center">
                <h2 className="text-3xl font-black font-display tracking-tight">The Vision: From Panic to Control</h2>
                <p className="text-sm text-slate-400 font-mono tracking-wide uppercase">Mitigating the Last-Minute Threat</p>
              </div>

              <div className="space-y-6 text-sm text-slate-400 leading-relaxed text-center max-w-2xl mx-auto">
                <p>
                  Deadline Guardian AI was crafted as the ultimate companion for the 2026 Vibe2Ship Hackathon. In modern environments, passive task loggers do not prevent overdue work. They merely watch you fall behind.
                </p>
                <p>
                  Our architecture turns task management into an active security system. By using advanced Gemini analysis, structured rest routes, and MongoDB Atlas database caching, we dynamically alert students and professionals before dates slip past recovery.
                </p>
                <p>
                  With specialized Student dashboards tracking exam counts and Professional dashboards coordinating invoice deadlines, every user gets personalized active mitigation scripts.
                </p>
              </div>
            </div>
          )}

          {/* REGISTER & LOGIN PAGES */}
          {(isLoginPath || isRegisterPath) && (
            <div className="max-w-md mx-auto px-4 py-16">
              <div className={`rounded-2xl border p-6 md:p-8 transition-all ${
                darkMode ? "bg-slate-900/40 border-slate-900 shadow-2xl" : "bg-white border-slate-200/80 shadow-lg"
              }`}>
                <div className="flex border-b border-slate-800/20 pb-4 mb-6">
                  <button
                    onClick={() => navigateTo("/login")}
                    className={`flex-1 text-center font-display font-medium pb-2 transition-all cursor-pointer ${
                      isLoginPath
                        ? "text-indigo-500 border-b-2 border-indigo-500"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => navigateTo("/register")}
                    className={`flex-1 text-center font-display font-medium pb-2 transition-all cursor-pointer ${
                      isRegisterPath
                        ? "text-indigo-500 border-b-2 border-indigo-500"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                {authError && (
                  <div className="p-3 mb-5 rounded-lg text-xs bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-2">
                    <AlertTriangle className="shrink-0" size={14} />
                    <span>{authError}</span>
                  </div>
                )}

                {isLoginPath ? (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="email"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none ${
                            darkMode
                              ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                              : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none ${
                            darkMode
                              ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                              : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/15"
                    >
                      {authLoading ? "Verifying..." : "Sign In"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Full Name</label>
                      <div className="relative">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Jane Doe"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none ${
                            darkMode
                              ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                              : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none ${
                            darkMode
                              ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                              : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                          }`}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Password</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                        <input
                          type="password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm transition-all outline-none ${
                            darkMode
                              ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                              : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                          }`}
                          minLength={6}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Select Dashboard Focus</label>
                      <div className="grid grid-cols-2 gap-3 mt-1">
                        <button
                          type="button"
                          onClick={() => setRegUserType("student")}
                          className={`py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            regUserType === "student"
                              ? "bg-indigo-600/15 border-indigo-500 text-indigo-400"
                              : darkMode
                              ? "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                              : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <GraduationCap size={15} />
                          Academic
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegUserType("professional")}
                          className={`py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            regUserType === "professional"
                              ? "bg-indigo-600/15 border-indigo-500 text-indigo-400"
                              : darkMode
                              ? "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                              : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                          }`}
                        >
                          <Briefcase size={15} />
                          Professional
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/15"
                    >
                      {authLoading ? "Creating Account..." : "Create Account"}
                    </button>
                  </form>
                )}

                {/* Direct Demo trigger inside auth views */}
                <div className="relative my-6 text-center">
                  <span className={`px-3 text-[10px] font-bold tracking-widest uppercase relative z-10 ${
                    darkMode ? "bg-slate-900 text-slate-500" : "bg-white text-slate-400"
                  }`}>Or Evaluate Directly</span>
                  <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-slate-800/40 animate-pulse"></div>
                </div>

                <button
                  onClick={handleGuestLogin}
                  disabled={authLoading}
                  className={`w-full py-3 rounded-xl border flex items-center justify-center gap-2 font-display text-sm font-semibold transition-all cursor-pointer ${
                    darkMode
                      ? "bg-indigo-950/40 hover:bg-indigo-900/50 border-indigo-800/50 text-indigo-300"
                      : "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
                  }`}
                >
                  <Sparkles size={16} />
                  Log in as Guest Judge
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Public Footer */}
        <footer className={`py-8 text-center text-xs border-t ${
          darkMode ? "bg-slate-950 border-slate-900 text-slate-500" : "bg-slate-100 border-slate-200 text-slate-600"
        }`}>
          <p>© 2026 Deadline Guardian AI. Built for the Vibe2Ship Hackathon. Active threat forecast engine.</p>
        </footer>
      </div>
    );
  };

  // If there is no session token and user is on a public route, render the public page instead of block!
  const isPublicRoute = ["/", "/features", "/about", "/demo", "/login", "/register", ""].includes(currentPath);
  if ((!token || !currentUser) && isPublicRoute) {
    return renderPublicPage();
  }

  // Redirect guard for unauthenticated users accessing protected routes
  if (!token || !currentUser) {
    // Force set path to login if they landed on a protected route with no token
    navigateTo("/login");
    return renderPublicPage();
  }

  // ---------------- MAIN AUTHORIZED APP RENDER ----------------
  return (
    <div className={`min-h-screen font-sans flex flex-col md:flex-row transition-all duration-300 ${
      darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
    }`}>

      {/* DESKTOP SIDEBAR */}
      <aside className={`hidden md:flex flex-col w-64 border-r shrink-0 ${
        darkMode ? "bg-slate-900/70 border-slate-800/80" : "bg-white border-slate-200/80"
      }`}>
        {/* Sidebar Header Brand */}
        <div className="p-5 border-b border-slate-800/30 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600 text-white">
            <ShieldAlert size={20} />
          </div>
          <div>
            <span className="font-display font-bold text-sm block tracking-tight">Deadline Guardian</span>
            <span className="text-[10px] font-mono text-slate-400">MongoDB Atlas Connection</span>
          </div>
        </div>

        {/* User Mini Profile */}
        <div className="p-4 mx-3 my-4 rounded-xl flex items-center gap-3 border border-slate-800/20 bg-slate-800/10">
          <img src={currentUser.avatar} alt="avatar" className="w-9 h-9 rounded-full ring-2 ring-indigo-500/30" />
          <div className="min-w-0">
            <p className="text-xs font-semibold truncate text-slate-200">{currentUser.name}</p>
            <div className="flex items-center gap-1">
              {(currentUser.role || currentUser.userType) === "student" ? (
                <GraduationCap size={11} className="text-indigo-400" />
              ) : (
                <Briefcase size={11} className="text-emerald-400" />
              )}
              <span className="text-[10px] capitalize text-slate-400 font-medium">{currentUser.role || currentUser.userType}</span>
            </div>
          </div>
        </div>

        {/* Navigation Link list */}
        <nav className="flex-1 px-3 space-y-1">
          {[
            { id: "dashboard", label: "Dashboard", icon: <Compass size={16} /> },
            { id: "tasks", label: "Task Board", icon: <CheckCircle size={16} /> },
            { id: "simulator", label: "What-If Simulator", icon: <Sliders size={16} /> },
            { id: "analytics", label: "Productivity Analytics", icon: <LineChart size={16} /> },
            { id: "focus", label: "Pomodoro Engine", icon: <Clock3 size={16} /> },
            { id: "calendar", label: "Deadlines Calendar", icon: <CalendarIcon size={16} /> },
            { id: "profile", label: "Account Profile", icon: <User size={16} /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigateTo("/" + tab.id)}
              className={`w-full py-2.5 px-3 rounded-lg text-xs font-medium flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/15 font-semibold"
                  : darkMode
                  ? "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-slate-800/30 space-y-2">
          <button
            onClick={() => setIsDocsOpen(true)}
            className={`w-full py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 border cursor-pointer ${
              darkMode ? "border-slate-800 text-slate-300 bg-slate-950/20" : "border-slate-200 text-slate-700 bg-slate-50"
            }`}
          >
            <BookOpen size={14} />
            System Docs
          </button>
          <button
            onClick={handleLogout}
            className="w-full py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut size={14} />
            Log Out
          </button>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className={`md:hidden flex items-center justify-between p-4 border-b ${
        darkMode ? "bg-slate-900/90 border-slate-800/80" : "bg-white border-slate-200/80"
      }`}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
            <ShieldAlert size={16} />
          </div>
          <span className="font-display font-bold text-xs">Deadline Guardian AI</span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-1.5 rounded-full border ${
              darkMode ? "bg-slate-950 border-slate-800 text-yellow-400" : "bg-slate-100 border-slate-200 text-slate-800"
            }`}
          >
            {darkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-1.5 rounded-lg border ${
              darkMode ? "bg-slate-950 border-slate-800 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600"
            }`}
          >
            <Menu size={16} />
          </button>
        </div>
      </header>

      {/* MOBILE BACKDROP DRAWER NAV */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)}></div>
          <div className={`relative w-64 max-w-xs flex flex-col p-5 h-full transition-all ${
            darkMode ? "bg-slate-900" : "bg-white"
          }`}>
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/30">
              <span className="font-display font-bold text-xs">Menu Navigation</span>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400">
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: <Compass size={16} /> },
                { id: "tasks", label: "Task Board", icon: <CheckCircle size={16} /> },
                { id: "simulator", label: "What-If Simulator", icon: <Sliders size={16} /> },
                { id: "analytics", label: "Productivity Analytics", icon: <LineChart size={16} /> },
                { id: "focus", label: "Pomodoro Engine", icon: <Clock3 size={16} /> },
                { id: "calendar", label: "Deadlines Calendar", icon: <CalendarIcon size={16} /> },
                { id: "profile", label: "Account Profile", icon: <User size={16} /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => { navigateTo("/" + tab.id); setSidebarOpen(false); }}
                  className={`w-full py-2.5 px-3 rounded-lg text-xs font-medium flex items-center gap-3 transition-all ${
                    activeTab === tab.id
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:bg-slate-800/40"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-800/30">
              <button
                onClick={() => { setIsDocsOpen(true); setSidebarOpen(false); }}
                className="w-full py-2 rounded-lg text-xs font-medium text-slate-300 border border-slate-800 bg-slate-950/20"
              >
                Docs
              </button>
              <button
                onClick={handleLogout}
                className="w-full py-2 rounded-lg text-xs font-medium text-red-400 bg-red-500/10"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN LAYOUT CANVAS */}
      <main className="flex-1 flex flex-col p-4 md:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">

        {/* PWA INSTALL BANNER */}
        {showPwaBanner && (
          <div className="p-4 mb-6 rounded-2xl border bg-gradient-to-r from-indigo-900/40 to-slate-900 border-indigo-500/20 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-600 text-white shrink-0">
                <Sparkles size={16} />
              </div>
              <div>
                <h4 className="text-xs font-bold font-display">Install Deadline Guardian on your phone!</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Supports real-time background push alerts and complete offline sandbox data synchronization.</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => { alert("📲 PWA installation triggered! Click the Share button in Safari or 'Add to home screen' in Chrome settings."); setShowPwaBanner(false); }}
                className="py-1.5 px-3 rounded-lg bg-indigo-600 text-white font-semibold text-[10px] hover:bg-indigo-500 cursor-pointer"
              >
                Install
              </button>
              <button onClick={() => setShowPwaBanner(false)} className="text-slate-400 hover:text-slate-200">
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* HEADER CONTROLS (Desktop Only) */}
        <div className="hidden md:flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold font-display tracking-tight capitalize">
              {activeTab === "focus" ? "Pomodoro Timer" : activeTab === "simulator" ? "What-If Postpone Simulator" : activeTab}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              {activeTab === "dashboard"
                ? "Unified risk indicators and machine learning-guided diagnostics."
                : activeTab === "simulator"
                ? "Simulate postpone choices to recalculate risk before committing."
                : "Continuous deadline assurance powered by Google Gemini and MongoDB Atlas."}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-full border transition-all ${
                darkMode ? "bg-slate-900 border-slate-800 text-yellow-400" : "bg-white border-slate-200 text-slate-800"
              }`}
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              onClick={() => setIsNewTaskModalOpen(true)}
              className="py-2 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
            >
              <Plus size={14} />
              New Guardian Task
            </button>
          </div>
        </div>


        {/* TAB CONTENTS */}

        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            
            {/* Top row widget summaries */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`p-4 rounded-2xl border ${darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 block uppercase">Productivity Score</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-display text-indigo-400">{profile?.score || 80}/100</span>
                  <span className="text-[10px] text-emerald-400 flex items-center font-mono">
                    <TrendingUp size={10} className="mr-0.5" /> +4.2%
                  </span>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 block uppercase">Focus Streak</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-display text-emerald-400">{profile?.streak || 0} Days</span>
                  <Flame size={18} className="text-orange-500 fill-orange-500 animate-pulse" />
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 block uppercase">Pending Deadlines</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-display text-amber-500">
                    {tasks.filter(t => t.status === "Pending").length} Tasks
                  </span>
                </div>
              </div>

              <div className={`p-4 rounded-2xl border ${darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <span className="text-[10px] font-mono font-bold tracking-widest text-slate-400 block uppercase">Logged Focus</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold font-display text-indigo-400">
                    {profile?.focusDuration || 0} Mins
                  </span>
                </div>
              </div>
            </div>

            {/* Notifications Alert Panel */}
            {notifications.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell size={14} className="text-indigo-400" />
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Notifications ({notifications.length})</h3>
                  </div>
                  <button onClick={handleClearNotifications} className="text-[10px] text-slate-400 hover:text-slate-200 font-semibold cursor-pointer">
                    Clear All
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {notifications.map((notif) => (
                    <div key={notif._id} className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${
                      notif.type === "warning"
                        ? "bg-red-500/10 border-red-500/20 text-red-200"
                        : "bg-indigo-500/5 border-indigo-500/10 text-indigo-100"
                    }`}>
                      <div className="flex gap-2">
                        <AlertTriangle className="shrink-0 mt-0.5 text-amber-500" size={14} />
                        <div>
                          <p className="text-xs font-bold font-display">{notif.title}</p>
                          <p className="text-[10px] opacity-80 mt-0.5">{notif.message}</p>
                        </div>
                      </div>
                      <button onClick={() => handleMarkNotificationRead(notif._id)} className="text-[10px] hover:text-white shrink-0 bg-slate-800 px-1.5 py-0.5 rounded cursor-pointer">
                        Mark Read
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Dashboard Bento Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 Columns: Highest Risk Pending Deadlines */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">CRITICAL FOCUS DEADLINES</h3>
                  <button onClick={() => setActiveTab("tasks")} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer flex items-center">
                    All Tasks <ChevronRight size={12} />
                  </button>
                </div>

                <div className="space-y-3">
                  {tasks.filter((t) => t.status === "Pending").length === 0 ? (
                    <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800">
                      <CheckCircle className="mx-auto text-slate-500 mb-2" size={24} />
                      <p className="text-xs text-slate-400 font-medium">No pending deadlines logged.</p>
                      <button onClick={() => setIsNewTaskModalOpen(true)} className="mt-3 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-semibold cursor-pointer">
                        Add Task
                      </button>
                    </div>
                  ) : (
                    tasks
                      .filter((t) => t.status === "Pending")
                      .sort((a, b) => b.riskPercentage - a.riskPercentage)
                      .slice(0, 3)
                      .map((task) => {
                        const riskLvl = getRiskLevel(task.riskPercentage);
                        return (
                          <div
                            key={task._id}
                            onClick={() => { setDetailedTask(task); setActiveTab("tasks"); }}
                            className={`p-4 rounded-2xl border transition-all cursor-pointer hover:border-indigo-500/50 ${
                              darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"
                            }`}
                          >
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold bg-slate-800 text-slate-300">
                                  {task.category}
                                </span>
                                <h4 className="text-xs font-bold font-display mt-2 hover:text-indigo-400 transition-colors">
                                  {task.title}
                                </h4>
                                <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{task.description}</p>
                              </div>

                              {/* Risk percentage Dial */}
                              <div className="text-right shrink-0">
                                <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${
                                  riskLvl === "High"
                                    ? "bg-red-500/10 text-red-400"
                                    : riskLvl === "Medium"
                                    ? "bg-amber-500/10 text-amber-400"
                                    : "bg-emerald-500/10 text-emerald-400"
                                }`}>
                                  {task.riskPercentage}% Risk ({riskLvl})
                                </span>
                                <p className="text-[10px] font-mono text-slate-400 mt-2">
                                  Due {new Date(task.deadline).toLocaleDateString()}
                                </p>
                              </div>
                            </div>

                            {/* Tags and metrics */}
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/20">
                              <div className="flex flex-wrap gap-1">
                                {task.tags.map((tag, idx) => (
                                  <span key={idx} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-800 text-slate-400">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-mono">
                                <span className="flex items-center gap-1">
                                  <Clock size={11} /> {task.estimatedDuration} hrs est
                                </span>
                                <span className="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 text-[9px] font-semibold">
                                  {task.difficulty}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>

              {/* Right Column: AI Insights Engine */}
              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">AI PERSONAL DIAGNOSTIC</h3>
                <div className={`p-4 rounded-2xl border h-full ${
                  darkMode ? "bg-indigo-950/15 border-indigo-500/10" : "bg-indigo-50/50 border-indigo-200"
                }`}>
                  <div className="flex items-center gap-2 text-indigo-400 mb-3">
                    <BrainCircuit size={16} />
                    <span className="text-xs font-bold font-display uppercase tracking-wider">Weekly Report Engine</span>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    * **Your Peak Window**: Tuesdays and Thursdays between **{profile?.bestWorkingHours.start || "9:00 AM"} - {profile?.bestWorkingHours.end || "1:00 PM"}** are highly productive. Focus on complex Hard tasks during these intervals.
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans mt-2">
                    * **Cognitive Fatigue Trigger**: You show a 20% completion drop on Friday afternoons. We recommend scheduling only Low-priority admin tasks during this period.
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans mt-2">
                    * **Action Item**: Complete your Capstone tasks before 1:00 PM to maximize work-rate patterns.
                  </p>

                  <div className="mt-4 pt-4 border-t border-indigo-500/10 flex items-center justify-between">
                    <span className="text-[9px] font-mono text-slate-500">Google Gemini 2.5 Flash</span>
                    <button onClick={() => setActiveTab("analytics")} className="text-[10px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer">
                      Deep Analytics <ChevronRight size={10} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Email / Syllabus Importer widget */}
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={16} className="text-indigo-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Extract Deadlines from Email or Syllabus</h3>
              </div>
              <p className="text-xs text-slate-400 mb-4 leading-relaxed">
                Paste any text containing commitments or deadlines. Our AI Services Layer will extract tasks, calculate risk levels, schedule subtasks, and add them directly to your Atlas database.
              </p>

              {extractionSuccessCount !== null && (
                <div className="p-3 mb-4 rounded-xl text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2">
                  <CheckCircle size={14} />
                  Successfully extracted and synchronized **{extractionSuccessCount} tasks**! Check your Task Board.
                </div>
              )}

              <div className="space-y-3">
                <textarea
                  value={extractorText}
                  onChange={(e) => setExtractorText(e.target.value)}
                  placeholder="Example: 'Hi team, the capstone ML draft must be submitted by Monday morning. Also, we have a biology midterm review study session scheduled for Thursday afternoon.'"
                  rows={3}
                  className={`w-full p-3 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                    darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                  }`}
                />
                <button
                  onClick={handleEmailExtract}
                  disabled={isExtracting || !extractorText.trim()}
                  className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs disabled:opacity-50 transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  {isExtracting ? "Extracting Commitments..." : "Extract & Synchronize"}
                </button>
              </div>
            </div>

            {/* Role-Based Dashboard Section */}
            {currentUser && (
              <RoleDashboard
                userId={currentUser._id}
                userRole={currentUser.role || currentUser.userType || "student"}
                darkMode={darkMode}
                onLaunchPomodoro={(taskName) => {
                  setFocusNotes("Launched study block: " + taskName);
                  setSelectedFocusTaskId("general");
                  setTimerMinutes(25);
                  setTimerSeconds(0);
                }}
                setActiveTab={setActiveTab}
              />
            )}

          </div>
        )}


        {/* TAB 2: TASKS BOARD */}
        {activeTab === "tasks" && (
          <div className="space-y-6">
            
            {/* Filter controls row */}
            <div className={`p-4 rounded-2xl border flex flex-wrap gap-3 items-center justify-between ${
              darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
            }`}>
              <div className="flex flex-wrap items-center gap-2">
                
                {/* Search */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={12} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    className={`pl-7 pr-3 py-1.5 w-40 rounded-lg text-[11px] border outline-none transition-all focus:border-indigo-500 ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>

                {/* Category */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className={`p-1.5 rounded-lg text-[11px] border outline-none ${
                    darkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value="All">All Categories</option>
                  <option value="Academic">Academic</option>
                  <option value="Work">Work</option>
                  <option value="Finance">Finance</option>
                  <option value="Meeting">Meeting</option>
                  <option value="Personal">Personal</option>
                </select>

                {/* Priority */}
                <select
                  value={selectedPriority}
                  onChange={(e) => setSelectedPriority(e.target.value)}
                  className={`p-1.5 rounded-lg text-[11px] border outline-none ${
                    darkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>

                {/* Risk */}
                <select
                  value={selectedRisk}
                  onChange={(e) => setSelectedRisk(e.target.value)}
                  className={`p-1.5 rounded-lg text-[11px] border outline-none ${
                    darkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-800"
                  }`}
                >
                  <option value="All">All Risk Levels</option>
                  <option value="High">High Risk</option>
                  <option value="Medium">Medium Risk</option>
                  <option value="Low">Low Risk</option>
                </select>

                {/* Status Toggle buttons */}
                <div className="flex border border-slate-800 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setSelectedStatus("Pending")}
                    className={`py-1 px-3 text-[10px] font-semibold ${
                      selectedStatus === "Pending" ? "bg-indigo-600 text-white" : "text-slate-400 bg-slate-950/20"
                    }`}
                  >
                    Pending
                  </button>
                  <button
                    onClick={() => setSelectedStatus("Completed")}
                    className={`py-1 px-3 text-[10px] font-semibold ${
                      selectedStatus === "Completed" ? "bg-indigo-600 text-white" : "text-slate-400 bg-slate-950/20"
                    }`}
                  >
                    Completed
                  </button>
                </div>
              </div>

              <button
                onClick={() => setIsNewTaskModalOpen(true)}
                className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-[10px] cursor-pointer"
              >
                Add New Task
              </button>
            </div>

            {/* Main content pane splitting Task card and Detailed Task */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Task Cards Column */}
              <div className="lg:col-span-2 space-y-3">
                {filteredTasks.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800">
                    <CheckCircle className="mx-auto text-slate-500 mb-3" size={32} />
                    <p className="text-xs text-slate-400 font-medium">No tasks match your selected filters.</p>
                  </div>
                ) : (
                  filteredTasks.map((task) => {
                    const riskLvl = getRiskLevel(task.riskPercentage);
                    const isSelected = detailedTask && detailedTask._id === task._id;
                    return (
                      <div
                        key={task._id}
                        onClick={() => setDetailedTask(task)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer hover:translate-y-[-2px] ${
                          isSelected
                            ? "bg-indigo-950/20 border-indigo-500/80"
                            : darkMode
                            ? "bg-slate-900/20 border-slate-800/80 hover:border-slate-700"
                            : "bg-white border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleToggleTaskStatus(task._id, task.status); }}
                              className={`p-1 mt-0.5 rounded-full border transition-all cursor-pointer ${
                                task.status === "Completed"
                                  ? "bg-indigo-600 border-indigo-500 text-white"
                                  : "border-slate-700 text-transparent hover:border-indigo-500"
                              }`}
                            >
                              <Check size={11} />
                            </button>
                            <div>
                              <div className="flex flex-wrap gap-1.5 items-center">
                                <span className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-slate-800 text-slate-300 font-bold uppercase">{task.category}</span>
                                <span className={`text-[8px] font-mono px-1.5 rounded-md ${
                                  task.priority === "High" ? "text-red-400 bg-red-400/10" : "text-slate-400 bg-slate-400/10"
                                }`}>{task.priority} Priority</span>
                              </div>
                              <h4 className={`text-xs font-bold font-display mt-2 ${task.status === "Completed" ? "line-through opacity-50 text-slate-400" : ""}`}>
                                {task.title}
                              </h4>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold ${
                              riskLvl === "High"
                                ? "bg-red-500/10 text-red-400"
                                : riskLvl === "Medium"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-emerald-500/10 text-emerald-400"
                            }`}>
                              {task.status === "Completed" ? "0% (Complete)" : `${task.riskPercentage}% Risk`}
                            </span>
                            <p className="text-[10px] font-mono text-slate-400 mt-2">
                              Due {new Date(task.deadline).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        {/* Description block */}
                        {task.description && (
                          <p className="text-[10px] text-slate-400 mt-2 line-clamp-2 leading-relaxed pl-7">{task.description}</p>
                        )}

                        {/* Bottom Row Tags */}
                        <div className="mt-3 pl-7 flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/10">
                          <div className="flex flex-wrap gap-1">
                            {task.tags.map((tag, idx) => (
                              <span key={idx} className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-slate-800 text-slate-400">#{tag}</span>
                            ))}
                          </div>
                          <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                            <span className="flex items-center gap-1"><Clock size={10} /> {task.estimatedDuration} hrs est</span>
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-semibold">{task.difficulty}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Detail / Rescue Plan Inspector Column */}
              <div className="space-y-4">
                {detailedTask ? (
                  <div className={`p-5 rounded-2xl border ${
                    darkMode ? "bg-slate-900/30 border-slate-800/80" : "bg-white border-slate-200"
                  }`}>
                    <div className="flex justify-between items-start pb-4 border-b border-slate-800/30">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-slate-800 text-[9px] font-mono font-bold text-slate-300">{detailedTask.category}</span>
                        <h3 className="text-sm font-bold font-display mt-2">{detailedTask.title}</h3>
                      </div>
                      <button onClick={() => handleDeleteTask(detailedTask._id)} className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-500/10 cursor-pointer">
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="py-4 space-y-3.5 border-b border-slate-800/20">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Description</span>
                        <p className="text-xs mt-1 text-slate-300 leading-relaxed">{detailedTask.description || "No description provided."}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase block">Estimated Effort</span>
                          <span className="text-xs font-semibold font-display mt-1 block">{detailedTask.estimatedDuration} hours</span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase block">Difficulty</span>
                          <span className="text-xs font-semibold font-display text-indigo-400 mt-1 block">{detailedTask.difficulty}</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Forecast Reasoning</span>
                        <p className="text-xs mt-1 text-slate-300 bg-slate-800/25 p-2 rounded-lg border border-slate-800/50 leading-relaxed font-sans">{detailedTask.riskReasoning}</p>
                      </div>
                    </div>

                    {/* AI PLANS AND TIMELINES */}
                    <div className="py-4 space-y-4">
                      
                      {/* Rescue plan */}
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold block">🚨 Emergency Rescue Plan</span>
                          {!detailedTask.rescuePlan && (
                            <button
                              onClick={() => handleGenerateRescuePlan(detailedTask._id)}
                              className="py-1 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-semibold cursor-pointer"
                            >
                              Generate
                            </button>
                          )}
                        </div>
                        {detailedTask.rescuePlan ? (
                          <div className="text-xs text-slate-300 leading-relaxed bg-indigo-950/20 p-3 rounded-xl border border-indigo-500/10 whitespace-pre-wrap font-sans">
                            {detailedTask.rescuePlan}
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 italic">No rescue plan loaded for this task. Click Generate to trigger AI analysis.</p>
                        )}
                      </div>

                      {/* Minute by minute plan */}
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider font-bold block">⏱️ Minute-by-Minute Attack Protocol</span>
                          {!detailedTask.emergencyPlan && (
                            <button
                              onClick={() => handleGenerateEmergencyPlan(detailedTask._id)}
                              className="py-1 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[9px] font-semibold cursor-pointer"
                            >
                              Generate
                            </button>
                          )}
                        </div>
                        {detailedTask.emergencyPlan ? (
                          <div className="text-xs text-slate-300 leading-relaxed bg-indigo-950/20 p-3 rounded-xl border border-indigo-500/10 whitespace-pre-wrap font-mono">
                            {detailedTask.emergencyPlan}
                          </div>
                        ) : (
                          <p className="text-[10px] text-slate-400 italic">No combat plan loaded. Click Generate to retrieve sequence directions.</p>
                        )}
                      </div>

                    </div>

                  </div>
                ) : (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800 text-slate-400">
                    <Info className="mx-auto mb-2" size={24} />
                    <p className="text-xs font-semibold">Select a task card to inspect AI analysis and rescue plans.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}


        {/* TAB 3: WHAT-IF SIMULATOR */}
        {activeTab === "simulator" && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <h2 className="text-lg font-bold font-display tracking-tight flex items-center gap-2 mb-2">
                <Sliders className="text-indigo-400" size={20} />
                AI Postponement Risk Simulator
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                "If I postpone this task by 2 days, what happens?" Our AI Services Layer recalculates risk percentages, schedules alternative action points, and forecasts final completion probabilities instantly.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-800/30">
                
                {/* Inputs Pane */}
                <div className="space-y-4">
                  
                  {/* Select task target */}
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Select Target Task</label>
                    <select
                      value={simTaskId}
                      onChange={(e) => setSimTaskId(e.target.value)}
                      className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                        darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                      }`}
                    >
                      <option value="custom">Create Arbitrary Test Case...</option>
                      {tasks.filter(t => t.status === "Pending").map((t) => (
                        <option key={t._id} value={t._id}>
                          {t.title} (Est: {t.estimatedDuration} hrs, Current Risk: {t.riskPercentage}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Delay Slider */}
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider flex justify-between">
                      <span>Postpone Period</span>
                      <span className="text-indigo-400 font-bold font-mono">+{simDelayDays} Days</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={7}
                      step={1}
                      value={simDelayDays}
                      onChange={(e) => setSimDelayDays(Number(e.target.value))}
                      className="w-full accent-indigo-600 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1">
                      <span>+1 Day</span>
                      <span>+3 Days</span>
                      <span>+5 Days</span>
                      <span>+7 Days</span>
                    </div>
                  </div>

                  {/* Arbitrary task creator fields shown only if custom is chosen */}
                  {simTaskId === "custom" && (
                    <div className="p-4 rounded-xl bg-slate-800/10 border border-slate-800/40 space-y-3">
                      <span className="text-[10px] font-bold tracking-wider text-indigo-400 block uppercase">Custom Simulator Parameters</span>
                      
                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">Task Title</label>
                        <input
                          type="text"
                          value={simCustomTitle}
                          onChange={(e) => setSimCustomTitle(e.target.value)}
                          className={`w-full p-2 rounded-lg text-xs border outline-none ${
                            darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">Original Deadline</label>
                          <input
                            type="date"
                            value={simCustomDeadline}
                            onChange={(e) => setSimCustomDeadline(e.target.value)}
                            className={`w-full p-2 rounded-lg text-xs border outline-none ${
                              darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-400 mb-1">Estimated Hours</label>
                          <input
                            type="number"
                            value={simCustomDuration}
                            onChange={(e) => setSimCustomDuration(Number(e.target.value))}
                            className={`w-full p-2 rounded-lg text-xs border outline-none ${
                              darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                            }`}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 mb-1">Difficulty</label>
                        <select
                          value={simCustomDifficulty}
                          onChange={(e) => setSimCustomDifficulty(e.target.value as any)}
                          className={`w-full p-2 rounded-lg text-xs border outline-none ${
                            darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                          }`}
                        >
                          <option value="Easy">Easy</option>
                          <option value="Medium">Medium</option>
                          <option value="Hard">Hard</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleRunSimulator}
                    disabled={simulating}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs disabled:opacity-50 transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
                  >
                    {simulating ? "Recalculating Risk Frameworks..." : "Run AI What-If Simulation"}
                  </button>
                </div>

                {/* Results Screen Pane */}
                <div className={`p-5 rounded-2xl border ${
                  darkMode ? "bg-slate-950 border-slate-800/80" : "bg-slate-100 border-slate-200"
                }`}>
                  {simulating ? (
                    <div className="h-64 flex flex-col items-center justify-center text-center space-y-3">
                      <BrainCircuit size={36} className="text-indigo-400 animate-spin" />
                      <p className="text-xs text-slate-400">Gemini recalculating completion probability and drafting alternative contingency plans...</p>
                    </div>
                  ) : simResult ? (
                    <div className="space-y-5">
                      
                      {/* Big metric row */}
                      <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-800/30">
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase">Simulated Risk</span>
                          <span className={`text-xl font-bold font-display block mt-1 ${
                            simResult.simulatedRiskPercentage >= 70 ? "text-red-400" : "text-amber-400"
                          }`}>
                            {simResult.simulatedRiskPercentage}% Risk
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-mono text-slate-400 uppercase">On-Time Probability</span>
                          <span className="text-xl font-bold font-display text-indigo-400 block mt-1">
                            {simResult.completionProbability}% Likely
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Rescheduled Timeline</span>
                        <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs font-semibold">
                          <div>
                            <p className="text-[10px] text-slate-400">Original Deadline</p>
                            <p className="mt-0.5">{new Date(simResult.originalDeadline).toLocaleDateString()}</p>
                          </div>
                          <ChevronRight size={14} className="text-slate-500" />
                          <div className="text-right">
                            <p className="text-[10px] text-indigo-400">Postponed Deadline</p>
                            <p className="mt-0.5 text-indigo-400">{new Date(simResult.newDeadline).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>

                      {simResult.scheduleImpact && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-slate-400 uppercase block">Schedule Impact</span>
                          <div className="text-xs text-slate-300 bg-slate-900 p-3 rounded-xl border border-slate-800">
                            {simResult.scheduleImpact}
                          </div>
                        </div>
                      )}

                      {simResult.affectedTasks && simResult.affectedTasks.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-slate-400 uppercase block">Potentially Affected Tasks/Areas</span>
                          <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-900 border border-slate-800">
                            {simResult.affectedTasks.map((t: string, idx: number) => (
                              <span key={idx} className="px-2 py-1 rounded bg-slate-800 border border-slate-750 text-[10px] font-medium text-amber-400">
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-1">
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Alternative Strategy Plans</span>
                        <div className="text-xs text-slate-300 leading-relaxed bg-indigo-950/20 p-3 rounded-xl border border-indigo-500/10 whitespace-pre-wrap font-sans">
                          {simResult.alternativePlans}
                        </div>
                      </div>

                      {simResult.recommendedBestOption && (
                        <div className="space-y-1">
                          <span className="text-[10px] font-mono text-emerald-400 uppercase block">AI Recommended Option</span>
                          <div className="text-xs text-emerald-300 bg-emerald-950/10 p-3 rounded-xl border border-emerald-500/20 font-medium">
                            💡 {simResult.recommendedBestOption}
                          </div>
                        </div>
                      )}

                      {simTaskId !== "custom" && (
                        <button
                          onClick={handleApplySimulatedDelay}
                          className="w-full py-2.5 rounded-xl border border-indigo-500 bg-indigo-600/10 hover:bg-indigo-600/25 text-indigo-400 font-semibold text-xs transition-all cursor-pointer"
                        >
                          Commit Postponement & Reschedule Tasks
                        </button>
                      )}

                    </div>
                  ) : (
                    <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400">
                      <HelpCircle size={32} className="text-slate-500 mb-2 animate-bounce" />
                      <p className="text-xs font-semibold">Ready to simulate postponement.</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">Choose postponement parameters on the left and run analysis.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}


        {/* TAB 4: PRODUCTIVITY ANALYTICS */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            
            {/* Native SVG responsive graphics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Card 1: Focus History (7 days) */}
              <div className={`p-5 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                  <Clock3 className="text-indigo-400" size={14} />
                  Focus Study Minutes (Last 7 Days)
                </h3>

                {sessions.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-8 text-center">Complete a Pomodoro session to view graphs.</p>
                ) : (
                  <div className="space-y-3">
                    {/* SVG Bar Chart simulation */}
                    <div className="h-40 flex items-end gap-3 px-2 border-b border-slate-800 pb-2">
                      {[25, 50, 0, 75, 25, 50, 100].map((mins, idx) => {
                        const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
                        const percentHeight = Math.max(8, (mins / 100) * 100);
                        return (
                          <div key={idx} className="flex-1 flex flex-col items-center justify-end h-full">
                            <span className="text-[9px] font-mono font-bold text-indigo-400 mb-1">{mins}m</span>
                            <div
                              style={{ height: `${percentHeight}%` }}
                              className="w-full bg-indigo-600 rounded-t-lg hover:bg-indigo-500 transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                            ></div>
                            <span className="text-[9px] font-mono text-slate-500 mt-1.5">{days[idx]}</span>
                          </div>
                        );
                      })}
                    </div>
                    <span className="text-[9px] font-mono text-slate-500 block text-right">Data logged securely in MongoDB</span>
                  </div>
                )}
              </div>

              {/* Card 2: Risk Profile distribution */}
              <div className={`p-5 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                  <ShieldAlert className="text-indigo-400" size={14} />
                  Deadline Risk Distribution
                </h3>

                {tasks.length === 0 ? (
                  <p className="text-xs text-slate-500 italic py-8 text-center">No tasks currently logged.</p>
                ) : (
                  <div className="space-y-5">
                    
                    {/* Horizontal stacks mimicking a donut chart */}
                    <div className="space-y-3.5">
                      {[
                        { label: "High Risk (>=70%)", count: tasks.filter(t => t.status === "Pending" && t.riskPercentage >= 70).length, color: "bg-red-500" },
                        { label: "Medium Risk (30-69%)", count: tasks.filter(t => t.status === "Pending" && t.riskPercentage >= 30 && t.riskPercentage < 70).length, color: "bg-amber-500" },
                        { label: "Low Risk (<30%)", count: tasks.filter(t => t.status === "Pending" && t.riskPercentage < 30).length, color: "bg-emerald-500" },
                        { label: "Completed Deadlines", count: tasks.filter(t => t.status === "Completed").length, color: "bg-indigo-600" }
                      ].map((item, idx) => {
                        const pct = Math.round((item.count / tasks.length) * 100) || 0;
                        return (
                          <div key={idx} className="space-y-1">
                            <div className="flex justify-between text-[11px] font-medium">
                              <span className="text-slate-300">{item.label} ({item.count})</span>
                              <span className="text-slate-400">{pct}%</span>
                            </div>
                            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden">
                              <div style={{ width: `${pct}%` }} className={`h-full ${item.color}`}></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                  </div>
                )}
              </div>

            </div>

            {/* Core task categories bento */}
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">Task Categories Breakdown</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {["Academic", "Work", "Finance", "Meeting", "Personal"].map((cat) => {
                  const total = tasks.filter(t => t.category === cat).length;
                  const done = tasks.filter(t => t.category === cat && t.status === "Completed").length;
                  return (
                    <div key={cat} className="p-4 rounded-xl bg-slate-800/10 border border-slate-800/30 text-center">
                      <span className="text-xs font-bold font-display block">{cat}</span>
                      <span className="text-lg font-extrabold text-indigo-400 mt-2 block">{done}/{total}</span>
                      <span className="text-[10px] text-slate-500 uppercase block font-mono mt-1">Completed</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}


        {/* TAB 5: POMODORO ENGINE */}
        {activeTab === "focus" && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"} flex flex-col items-center max-w-xl mx-auto`}>
              
              <h2 className="text-base font-bold font-display uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Clock className="text-indigo-500 animate-pulse" size={18} />
                Pomodoro Focus Interval
              </h2>
              <p className="text-xs text-slate-400 text-center mb-6 max-w-xs">
                Log consecutive 25-minute study intervals to preserve focus streaks and keep deadline compliance score high.
              </p>

              {/* Huge Timer Indicator */}
              <div className="relative w-48 h-48 rounded-full border-4 border-indigo-500/20 flex flex-col items-center justify-center bg-slate-950 shadow-2xl mb-6">
                <span className="text-4xl font-extrabold font-mono tracking-tighter text-indigo-400">
                  {String(timerMinutes).padStart(2, "0")}:{String(timerSeconds).padStart(2, "0")}
                </span>
                <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 mt-1">
                  {timerRunning ? "Focus Active" : "Paused"}
                </span>
              </div>

              {/* Timer Controls Row */}
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={resetTimer}
                  className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                    darkMode ? "bg-slate-900 border-slate-800 hover:text-white" : "bg-white border-slate-200"
                  }`}
                >
                  <RotateCcw size={16} />
                </button>
                {timerRunning ? (
                  <button
                    onClick={pauseTimer}
                    className="py-3 px-8 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg cursor-pointer"
                  >
                    Pause Study
                  </button>
                ) : (
                  <button
                    onClick={startTimer}
                    className="py-3 px-8 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/10 cursor-pointer"
                  >
                    Start Study
                  </button>
                )}
              </div>

              {/* Task Association dropdown */}
              <div className="w-full max-w-sm space-y-3 pt-6 border-t border-slate-800/30">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Lock Into Task</label>
                  <select
                    value={selectedFocusTaskId}
                    onChange={(e) => setSelectedFocusTaskId(e.target.value)}
                    className={`w-full p-2 rounded-lg text-xs border outline-none ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  >
                    <option value="general">General (No Task)</option>
                    {tasks.filter(t => t.status === "Pending").map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-widest">Focus Session Note</label>
                  <input
                    type="text"
                    value={focusNotes}
                    onChange={(e) => setFocusNotes(e.target.value)}
                    placeholder="e.g. studied machine learning citations"
                    className={`w-full p-2 rounded-lg text-xs border outline-none ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>

            </div>
          </div>
        )}


        {/* TAB 6: DEADLINES CALENDAR */}
        {activeTab === "calendar" && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-base font-bold font-display tracking-tight flex items-center gap-2">
                  <CalendarIcon className="text-indigo-400" size={18} />
                  Deadlines Scheduler
                </h2>
                <div className="flex border border-slate-800 rounded-lg overflow-hidden text-[10px]">
                  <button className="py-1 px-3 bg-indigo-600 text-white">Monthly</button>
                  <button className="py-1 px-3 text-slate-400 bg-slate-950/20">Weekly</button>
                </div>
              </div>

              {/* Static Seeding Calendar Grid (June 2026) */}
              <div className="space-y-4">
                <div className="text-center font-bold text-sm tracking-widest mb-2 font-display uppercase text-indigo-400">June 2026</div>
                <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-bold font-mono text-slate-500 border-b border-slate-800 pb-2">
                  <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                </div>
                
                <div className="grid grid-cols-7 gap-2">
                  {/* Empty offsets for June 2026 starting Monday */}
                  <span className="p-3 bg-transparent text-transparent"></span>
                  
                  {Array.from({ length: 30 }, (_, i) => {
                    const dayNum = i + 1;
                    const hasTask = tasks.some(t => {
                      const d = new Date(t.deadline);
                      return d.getDate() === dayNum && d.getMonth() === 5 && d.getFullYear() === 2026;
                    });
                    const isSelected = selectedCalendarDay === dayNum;

                    return (
                      <div
                        key={dayNum}
                        onClick={() => setSelectedCalendarDay(dayNum)}
                        className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer relative ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/10 font-bold"
                            : darkMode
                            ? "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                            : "bg-slate-100 border-slate-200 text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <span className="text-[11px] font-mono">{dayNum}</span>
                        {hasTask && (
                          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Specific Day Task Listings */}
              {selectedCalendarDay !== null && (
                <div className="mt-6 pt-6 border-t border-slate-800/30 space-y-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Deadlines on June {selectedCalendarDay}, 2026
                  </h3>

                  <div className="space-y-2">
                    {tasks.filter(t => {
                      const d = new Date(t.deadline);
                      return d.getDate() === selectedCalendarDay && d.getMonth() === 5;
                    }).length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No deadlines scheduled for this day.</p>
                    ) : (
                      tasks.filter(t => {
                        const d = new Date(t.deadline);
                        return d.getDate() === selectedCalendarDay && d.getMonth() === 5;
                      }).map(task => (
                        <div key={task._id} className="p-3 rounded-xl bg-slate-900 border border-slate-800/60 flex items-center justify-between text-xs font-semibold">
                          <div>
                            <span className="px-1.5 py-0.5 rounded text-[8px] bg-slate-800 text-slate-400 uppercase">{task.category}</span>
                            <h4 className="mt-1 font-display">{task.title}</h4>
                          </div>
                          <span className="text-indigo-400 text-[10px] font-mono">Due {new Date(task.deadline).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}


        {/* TAB 7: ACCOUNT PROFILE */}
        {activeTab === "profile" && (
          <div className="space-y-6">
            <div className={`p-6 rounded-2xl border ${darkMode ? "bg-slate-900/20 border-slate-800/80" : "bg-white border-slate-200"}`}>
              <h2 className="text-base font-bold font-display tracking-tight flex items-center gap-2 mb-2">
                <User className="text-indigo-400" size={18} />
                Manage Productivity Parameters
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Configure your peak study/working intervals and profile class settings. Our AI Engines utilize these properties to schedule custom deadline forecasts.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-800/30">
                
                {/* Details Form Card */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Account Holder Name</label>
                    <input
                      type="text"
                      value={currentUser.name}
                      disabled
                      className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Email Address</label>
                    <input
                      type="text"
                      value={currentUser.email}
                      disabled
                      className="w-full p-2.5 rounded-xl border text-xs bg-slate-950 border-slate-800 text-slate-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Productivity Class</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={async () => {
                          const res = await fetch("/api/profile", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                            body: JSON.stringify({ userType: "student" })
                          });
                          if (res.ok) { fetchCurrentUser(); fetchProfile(); }
                        }}
                        className={`py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                          (currentUser.role || currentUser.userType) === "student"
                            ? "bg-indigo-600 text-white border-indigo-500"
                            : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                      >
                        <GraduationCap size={14} />
                        Student Mode
                      </button>

                      <button
                        onClick={async () => {
                          const res = await fetch("/api/profile", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                            body: JSON.stringify({ userType: "professional" })
                          });
                          if (res.ok) { fetchCurrentUser(); fetchProfile(); }
                        }}
                        className={`py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                          (currentUser.role || currentUser.userType) === "professional"
                            ? "bg-indigo-600 text-white border-indigo-500"
                            : "bg-slate-950 border-slate-800 text-slate-400"
                        }`}
                      >
                        <Briefcase size={14} />
                        Professional Mode
                      </button>
                    </div>
                  </div>

                </div>

                {/* Energy Windows Form Card */}
                <div className="space-y-4">
                  <span className="text-xs font-bold font-display uppercase tracking-wider text-indigo-400 block">Peak Performance Windows</span>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Focus Start Hours</label>
                      <input
                        type="time"
                        value={profileWorkingHoursStart}
                        onChange={(e) => setProfileWorkingHoursStart(e.target.value)}
                        className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                          darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                        }`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1.5">Focus End Hours</label>
                      <input
                        type="time"
                        value={profileWorkingHoursEnd}
                        onChange={(e) => setProfileWorkingHoursEnd(e.target.value)}
                        className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                          darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleUpdateProfileWorkingHours}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all cursor-pointer shadow-lg shadow-indigo-600/10"
                  >
                    Save Study Cycle Parameters
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

      </main>

      {/* NEW GUARDIAN TASK CREATOR MODAL */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsNewTaskModalOpen(false)}></div>
          
          <div className={`relative w-full max-w-lg p-6 rounded-2xl border transition-all ${
            darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white text-slate-900 border-slate-200"
          }`}>
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-800/30">
              <h3 className="text-sm font-bold font-display uppercase tracking-wider text-slate-300">Create Guardian Task</h3>
              <button onClick={() => setIsNewTaskModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Task Title</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Finalize machine learning dataset model"
                  className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                    darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Description</label>
                <textarea
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Paste details, requirements, or syllabus instructions..."
                  rows={3}
                  className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                    darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Task Category</label>
                  <select
                    value={taskCategory}
                    onChange={(e) => setTaskCategory(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  >
                    <option value="Academic">Academic</option>
                    <option value="Work">Work</option>
                    <option value="Finance">Finance</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Priority Rating</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Target Deadline</label>
                  <input
                    type="datetime-local"
                    required
                    value={taskDeadline}
                    onChange={(e) => setTaskDeadline(e.target.value)}
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Estimated Hours</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={taskEstimatedHrs}
                    onChange={(e) => setTaskEstimatedHrs(Number(e.target.value))}
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Difficulty</label>
                  <select
                    value={taskDifficulty}
                    onChange={(e) => setTaskDifficulty(e.target.value as any)}
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-widest">Comma-separated Tags</label>
                  <input
                    type="text"
                    value={taskTagsText}
                    onChange={(e) => setTaskTagsText(e.target.value)}
                    placeholder="ML, research, capstone"
                    className={`w-full p-2.5 rounded-xl border text-xs outline-none focus:border-indigo-500 transition-all ${
                      darkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-slate-100 border-slate-200 text-slate-900"
                    }`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isCreatingTask}
                className="w-full py-3 mt-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs disabled:opacity-50 transition-all cursor-pointer shadow-lg shadow-indigo-600/15"
              >
                {isCreatingTask ? "Running AI Risk Forecaster..." : "Analyze and Synchronize Task"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AUTHENTICATION REQUIREMENT MODAL */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsAuthModalOpen(false)}></div>
          
          <div className={`relative w-full max-w-md p-6 rounded-2xl border transition-all ${
            darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white text-slate-900 border-slate-200"
          }`}>
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-800/20">
              <div className="flex items-center gap-2">
                <Lock className="text-indigo-500" size={18} />
                <span className="text-xs font-bold uppercase tracking-wider font-mono">Authentication Required</span>
              </div>
              <button onClick={() => setIsAuthModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X size={18} />
              </button>
            </div>

            <div className="text-center space-y-2 my-4">
              <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                Sign in to save your tasks and unlock personalized AI productivity features.
              </p>
            </div>

            <div className="flex border-b border-slate-800/20 pb-2 mb-4">
              <button
                onClick={() => { setAuthModalTab("login"); setAuthError(""); }}
                className={`flex-1 text-center font-display font-medium pb-2 text-xs transition-all cursor-pointer ${
                  authModalTab === "login"
                    ? "text-indigo-500 border-b-2 border-indigo-500"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => { setAuthModalTab("register"); setAuthError(""); }}
                className={`flex-1 text-center font-display font-medium pb-2 text-xs transition-all cursor-pointer ${
                  authModalTab === "register"
                    ? "text-indigo-500 border-b-2 border-indigo-500"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Create Account
              </button>
            </div>

            {authError && (
              <div className="p-2.5 mb-4 rounded-lg text-[11px] bg-red-500/10 border border-red-500/25 text-red-400 flex items-start gap-1.5 animate-pulse">
                <AlertTriangle className="shrink-0" size={13} />
                <span>{authError}</span>
              </div>
            )}

            {authModalTab === "login" ? (
              <form onSubmit={async (e) => {
                e.preventDefault();
                await handleLogin(e);
                setIsAuthModalOpen(false);
              }} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-4 py-2 rounded-xl border text-xs transition-all outline-none ${
                        darkMode
                          ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                          : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className={`w-full pl-9 pr-4 py-2 rounded-xl border text-xs transition-all outline-none ${
                        darkMode
                          ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                          : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                      }`}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  {authLoading ? "Verifying..." : "Sign In"}
                </button>
              </form>
            ) : (
              <form onSubmit={async (e) => {
                e.preventDefault();
                await handleRegister(e);
                setIsAuthModalOpen(false);
              }} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="Jane Doe"
                      className={`w-full pl-9 pr-4 py-2 rounded-xl border text-xs transition-all outline-none ${
                        darkMode
                          ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                          : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={`w-full pl-9 pr-4 py-2 rounded-xl border text-xs transition-all outline-none ${
                        darkMode
                          ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                          : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                      }`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={`w-full pl-9 pr-4 py-2 rounded-xl border text-xs transition-all outline-none ${
                        darkMode
                          ? "bg-slate-950 border-slate-900 focus:border-indigo-500 text-white"
                          : "bg-slate-100 border-slate-200 focus:border-indigo-500 text-slate-900"
                      }`}
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-medium text-slate-400 mb-1 uppercase tracking-wider">Select Dashboard Focus</label>
                  <div className="grid grid-cols-2 gap-2.5 mt-0.5">
                    <button
                      type="button"
                      onClick={() => setRegUserType("student")}
                      className={`py-1.5 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        regUserType === "student"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-400"
                          : darkMode
                          ? "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                          : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <GraduationCap size={13} />
                      Academic
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegUserType("professional")}
                      className={`py-1.5 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        regUserType === "professional"
                          ? "bg-indigo-600/15 border-indigo-500 text-indigo-400"
                          : darkMode
                          ? "bg-slate-950 border-slate-900 text-slate-400 hover:text-slate-200"
                          : "bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <Briefcase size={13} />
                      Professional
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-indigo-600/15"
                >
                  {authLoading ? "Creating Account..." : "Create Account"}
                </button>
              </form>
            )}

            <div className="relative my-4 text-center">
              <span className={`px-2 text-[9px] font-bold tracking-widest uppercase relative z-10 ${
                darkMode ? "bg-slate-900 text-slate-500" : "bg-white text-slate-400"
              }`}>Or Bypass Instantly</span>
              <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-slate-800/40"></div>
            </div>

            <button
              onClick={async () => {
                await handleGuestLogin();
                setIsAuthModalOpen(false);
              }}
              disabled={authLoading}
              className={`w-full py-2.5 rounded-xl border flex items-center justify-center gap-2 font-display text-xs font-semibold transition-all cursor-pointer ${
                darkMode
                  ? "bg-indigo-950/40 hover:bg-indigo-900/50 border-indigo-800/50 text-indigo-300"
                  : "bg-indigo-50 hover:bg-indigo-100 border-indigo-200 text-indigo-700"
              }`}
            >
              <Sparkles size={14} />
              Continue as Guest
            </button>
          </div>
        </div>
      )}

      {/* SYSTEM DOCUMENTATION DRAWER */}
      <DocsDrawer isOpen={isDocsOpen} onClose={() => setIsDocsOpen(false)} />

    </div>
  );
}
