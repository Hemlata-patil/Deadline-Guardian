/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";

// Initialize Gemini client lazily to avoid crash if API key is missing.
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({ apiKey });
    }
  }
  return aiClient;
}

interface RiskAnalysisResult {
  riskPercentage: number;
  riskReasoning: string;
  rescuePlan: string;
  emergencyPlan: string;
}

/**
 * Predict risk parameters dynamically using Gemini or fallback rules.
 */
export async function analyzeTaskRisk(
  title: string,
  description: string,
  deadline: string,
  estimatedDuration: number,
  difficulty: "Easy" | "Medium" | "Hard",
  tags: string[],
  userType: "student" | "professional"
): Promise<RiskAnalysisResult> {
  const client = getAiClient();
  const now = new Date();
  const dueDate = new Date(deadline);
  const hoursLeft = Math.max(0, (dueDate.getTime() - now.getTime()) / (1000 * 60 * 60));

  // Base rule calculation for absolute safety and accuracy
  let baseRisk = 10;
  if (hoursLeft < 12) {
    baseRisk += 65;
  } else if (hoursLeft < 24) {
    baseRisk += 45;
  } else if (hoursLeft < 72) {
    baseRisk += 25;
  }

  if (difficulty === "Hard") {
    baseRisk += 20;
  } else if (difficulty === "Medium") {
    baseRisk += 10;
  }

  if (estimatedDuration > hoursLeft) {
    baseRisk += 30; // Impossible without severe crunch
  } else if (estimatedDuration > hoursLeft * 0.5) {
    baseRisk += 15;
  }

  const finalRiskPercentage = Math.min(99, Math.max(5, Math.round(baseRisk)));

  if (!client) {
    // Return structured, helpful local content if Gemini API key is not configured yet
    return {
      riskPercentage: finalRiskPercentage,
      riskReasoning: `Local Analysis: You have ${Math.round(hoursLeft)} hours remaining for a '${difficulty}' task requiring an estimated ${estimatedDuration} hours. ${
        finalRiskPercentage > 70 
          ? "This task is at extreme risk because the estimated effort is very close to or exceeds the remaining time window." 
          : finalRiskPercentage > 40 
          ? "This task is at moderate risk. Efficient focus sessions will be required to guarantee delivery." 
          : "This task has low risk. Standard scheduling should be sufficient to complete it."
      }`,
      rescuePlan: `### 🚨 LOCAL RESCUE PLAN (AI offline)
1. **Break it Down**: Spend the first 15 minutes detailing smaller subtasks.
2. **Remove Distractions**: Close social tabs and put your phone in another room.
3. **Commit 2 Hours**: Work for 2 consecutive Pomodoro sessions right now.`,
      emergencyPlan: `### ⏱️ STEP-BY-STEP SEQUENCE
* **Step 1**: Review instructions and assemble prerequisites (30 mins).
* **Step 2**: Focus strictly on the core delivery requirement (90 mins).
* **Step 3**: Perform a quick self-review and proofing check (15 mins).`
    };
  }

  try {
    const prompt = `Analyze deadline risk for a task under "Deadline Guardian AI":
Task Title: "${title}"
Task Description: "${description}"
User Class: "${userType}"
Task Difficulty: "${difficulty}"
Tags: ${tags.join(", ")}
Estimated Hours Required: ${estimatedDuration} hours
Time Left to Deadline: ${hoursLeft.toFixed(1)} hours

Respond with a JSON object in the following format:
{
  "riskPercentage": <number between 0 and 100>,
  "riskReasoning": "<1-2 sentences detailing exactly why the risk is this percentage based on hours left versus duration>",
  "rescuePlan": "<markdown detailed rescue action plan with 3 bulleted instructions>",
  "emergencyPlan": "<markdown short step-by-step minute-by-minute attack plan>"
}`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (text) {
      const data = JSON.parse(text);
      return {
        riskPercentage: typeof data.riskPercentage === "number" ? data.riskPercentage : finalRiskPercentage,
        riskReasoning: data.riskReasoning || "Calculated risk based on time remaining.",
        rescuePlan: data.rescuePlan || "Focus on primary deliverables first.",
        emergencyPlan: data.emergencyPlan || "Use Pomodoro chunks immediately."
      };
    }
  } catch (err) {
    console.error("Gemini analyzeTaskRisk failed, falling back to local analysis:", err);
  }

  return {
    riskPercentage: finalRiskPercentage,
    riskReasoning: `Dynamic Analysis: ${Math.round(hoursLeft)} hours left to complete a task requiring ${estimatedDuration} hours.`,
    rescuePlan: `### 🚨 EMERGENCY ACTION ITEMS\n\n1. **Focus on Core Features**: Limit scope to essential components.\n2. **Set a timer**: Spend 25 minutes studying or coding without distractions.\n3. **De-clutter Workspace**: Disable social notifications immediately.`,
    emergencyPlan: `### ⏱️ TASK COMBAT PROTOCOL\n\n* **00:00 - 00:30**: Outline main parts.\n* **00:30 - 01:30**: Execute largest block.\n* **01:30 - 02:00**: Verify and test deliverables.`
  };
}

interface WhatIfSimulatorResult {
  riskPercentage: number;
  newDeadline: string;
  completionProbability: number;
  alternativePlans: string;
  scheduleImpact: string;
  affectedTasks: string[];
  recommendedBestOption: string;
}

/**
 * AI what-if simulator to recalculate consequences of delaying a task.
 */
export async function simulateWhatIfDelay(
  title: string,
  deadline: string,
  estimatedDuration: number,
  difficulty: "Easy" | "Medium" | "Hard",
  delayDays: number,
  userType: "student" | "professional"
): Promise<WhatIfSimulatorResult> {
  const client = getAiClient();
  const origDeadlineDate = new Date(deadline);
  const newDeadlineDate = new Date(origDeadlineDate.getTime() + delayDays * 24 * 60 * 60 * 1000);
  
  const now = new Date();
  const origHoursLeft = Math.max(0, (origDeadlineDate.getTime() - now.getTime()) / (1000 * 3600));
  const newHoursLeft = Math.max(0, (newDeadlineDate.getTime() - now.getTime()) / (1000 * 3600));

  // Fallback simulator calculations
  const originalRisk = Math.min(99, Math.max(5, Math.round((estimatedDuration / Math.max(1, origHoursLeft)) * 100)));
  const newRisk = Math.min(99, Math.max(5, Math.round((estimatedDuration / Math.max(1, newHoursLeft)) * 100)));
  const completionProbability = Math.max(1, 100 - newRisk);

  const fallbackAlternativePlans = `### 📋 ALTERNATIVE RECOMMENDATIONS
* **Plan A: Buffer Mitigation**: Complete 30% of the task (${(estimatedDuration * 0.3).toFixed(1)} hours) before postponing, leaving less work for the new deadline window.
* **Plan B: The Split Strategy**: Work for 2 smaller 30-minute intervals over the weekend instead of pushback.
* **Plan C: AI Collaboration**: Ask for help early to reduce estimated duration.`;

  const fallbackScheduleImpact = `Postponing by ${delayDays} days delays final delivery, increasing risk level from ${originalRisk}% to ${newRisk}%. This reduces available buffer space by ${delayDays * 24} hours.`;
  const fallbackAffectedTasks = [`Other upcoming high-priority ${userType === "student" ? "academic submissions" : "deliverables"} in this ${delayDays}-day window.`];
  const fallbackRecommendedBestOption = "Mitigate risk by starting the first phase today. Do not delay more than 1 day to preserve productivity momentum.";

  if (!client) {
    return {
      riskPercentage: newRisk,
      newDeadline: newDeadlineDate.toISOString(),
      completionProbability,
      alternativePlans: fallbackAlternativePlans,
      scheduleImpact: fallbackScheduleImpact,
      affectedTasks: fallbackAffectedTasks,
      recommendedBestOption: fallbackRecommendedBestOption
    };
  }

  try {
    const prompt = `You are a What-If simulator engine for deadlines.
Task Name: "${title}"
Original Deadline: "${deadline}" (hours left originally: ${origHoursLeft.toFixed(1)})
Delay requested: Postponing by ${delayDays} days.
New proposed Deadline: "${newDeadlineDate.toISOString()}" (hours left with delay: ${newHoursLeft.toFixed(1)})
Estimated duration of work: ${estimatedDuration} hours
Difficulty: ${difficulty}
User Class: ${userType}

Analyze the consequences of this delay. Calculate a new deadline risk percentage, completion probability, schedule impact, list of affected tasks, and recommend the best option.
Respond only with a JSON object in this format:
{
  "riskPercentage": <number 0-100>,
  "completionProbability": <number 0-100 indicating likelihood of completing on time after delay>,
  "alternativePlans": "<markdown detailed bullet list of 3 specific plans to manage this delay>",
  "scheduleImpact": "<1-2 sentences explaining how delaying affects overall calendar schedule and buffers>",
  "affectedTasks": ["<name of affected category or hypothetical concurrent task 1>", "<hypothetical concurrent task 2>"],
  "recommendedBestOption": "<specific recommendation on whether to accept postponement, reject it, or do partial work>"
}`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (text) {
      const data = JSON.parse(text);
      return {
        riskPercentage: typeof data.riskPercentage === "number" ? data.riskPercentage : newRisk,
        newDeadline: newDeadlineDate.toISOString(),
        completionProbability: typeof data.completionProbability === "number" ? data.completionProbability : completionProbability,
        alternativePlans: data.alternativePlans || fallbackAlternativePlans,
        scheduleImpact: data.scheduleImpact || fallbackScheduleImpact,
        affectedTasks: Array.isArray(data.affectedTasks) ? data.affectedTasks : fallbackAffectedTasks,
        recommendedBestOption: data.recommendedBestOption || fallbackRecommendedBestOption
      };
    }
  } catch (err) {
    console.error("Gemini simulateWhatIfDelay failed, returning calculated values:", err);
  }

  return {
    riskPercentage: newRisk,
    newDeadline: newDeadlineDate.toISOString(),
    completionProbability,
    alternativePlans: fallbackAlternativePlans,
    scheduleImpact: fallbackScheduleImpact,
    affectedTasks: fallbackAffectedTasks,
    recommendedBestOption: fallbackRecommendedBestOption
  };
}

/**
 * Generate weekly report or smart tips for a user based on productivity data.
 */
export async function generateWeeklyDiagnostics(
  name: string,
  userType: "student" | "professional",
  score: number,
  streak: number,
  completedCount: number,
  missedCount: number,
  bestWorkingHours: { start: string; end: string }
): Promise<string> {
  const client = getAiClient();

  const localReport = `### 📊 AI Personal Diagnostic for ${name}

* **Peak Focus State**: Excellent job maintaining a **${streak}-day streak**! Your best hours are between **${bestWorkingHours.start} - ${bestWorkingHours.end}**.
* **Success Rate**: You completed **${completedCount} tasks** recently with only **${missedCount} misses**.
* **Personal Growth Tip**: Try scheduling your hardest tasks right at the start of your peak hour window (${bestWorkingHours.start}) to benefit from high cognitive performance.
* **Strategy Goal**: Reduce evening backlog by setting a soft deadline at 5:00 PM.`;

  if (!client) {
    return localReport;
  }

  try {
    const prompt = `Generate a short weekly productivity report diagnostic.
User: ${name} (${userType})
Score: ${score}/100
Streak: ${streak} days
Completed tasks: ${completedCount}
Missed tasks: ${missedCount}
Peak hours: ${bestWorkingHours.start} to ${bestWorkingHours.end}

Provide 3 actionable tips formatted in clean, professional Markdown. Use encouraging, high-performance coaching language. Keep it brief.`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text || localReport;
  } catch (err) {
    console.error("Gemini generateWeeklyDiagnostics failed:", err);
    return localReport;
  }
}
