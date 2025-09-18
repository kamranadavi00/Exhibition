// src/lib/mock-api.ts
import type { User } from "./auth";

// ۸ غرفه: BE-1 ... BE-8
export type BoothCode = `BE-${1|2|3|4|5|6|7|8}`;

type Question = {
  id: string;
  booth: BoothCode;
  stem: string;
  options: string[];
  correctIndex: number;
  basePoints: number;   // مثلا 1000
  timeDecayS: number;   // مثلا 30
};

type Attempt = {
  userId: string;
  questionId: string;
  booth: BoothCode;
  answerIndex: number;
  elapsedMs: number;
  isCorrect: boolean;
  points: number;
  createdAt: string;
};

// DB محلی
const LS_Q = "questions_v1";
const LS_A = "attempts_v1";

// دیتای نمونه (برای هر غرفه یک سؤال)
const seedQuestions: Question[] = [
  { id:"q1", booth:"BE-1", stem:"Which gas is NH3?", options:["Methane","Ammonia","Oxygen","Hydrogen"], correctIndex:1, basePoints:1000, timeDecayS:30 },
  { id:"q2", booth:"BE-2", stem:"2+2=?", options:["3","4","5","6"], correctIndex:1, basePoints:1000, timeDecayS:30 },
  { id:"q3", booth:"BE-3", stem:"Capital of France?", options:["Berlin","Paris","Rome","Madrid"], correctIndex:1, basePoints:1000, timeDecayS:30 },
  { id:"q4", booth:"BE-4", stem:"H2O is…", options:["Water","Oxygen","Hydrogen","CO2"], correctIndex:0, basePoints:1000, timeDecayS:30 },
  { id:"q5", booth:"BE-5", stem:"HTML stands for…", options:["HyperText Markup Language","HighText ML","Home Tool ML","None"], correctIndex:0, basePoints:1000, timeDecayS:30 },
  { id:"q6", booth:"BE-6", stem:"Earth is the … planet from Sun", options:["2nd","3rd","4th","5th"], correctIndex:1, basePoints:1000, timeDecayS:30 },
  { id:"q7", booth:"BE-7", stem:"Boiling point of water (°C)", options:["90","95","100","105"], correctIndex:2, basePoints:1000, timeDecayS:30 },
  { id:"q8", booth:"BE-8", stem:"CSS is used for…", options:["Structure","Styling","Database","Hosting"], correctIndex:1, basePoints:1000, timeDecayS:30 },
];

function loadQuestions(): Question[] {
  const raw = localStorage.getItem(LS_Q);
  if (raw) try { return JSON.parse(raw); } catch {}
  localStorage.setItem(LS_Q, JSON.stringify(seedQuestions));
  return seedQuestions;
}

function loadAttempts(): Attempt[] {
  const raw = localStorage.getItem(LS_A);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function saveAttempts(atts: Attempt[]) {
  localStorage.setItem(LS_A, JSON.stringify(atts));
}

export async function getQuestionByBooth(booth: BoothCode): Promise<Omit<Question,"correctIndex"> & { id:string }> {
  const qs = loadQuestions();
  const q = qs.find(x => x.booth === booth);
  if (!q) throw new Error("No question for this booth");
  // correctIndex را به کلاینت نده
  const { correctIndex, ...rest } = q;
  return rest;
}

export async function submitAttempt(user: User, booth: BoothCode, questionId: string, answerIndex: number, elapsedMs: number) {
  const qs = loadQuestions();
  const q = qs.find(x => x.id === questionId && x.booth === booth);
  if (!q) throw new Error("Invalid question");

  const atts = loadAttempts();
  // هر کاربر برای هر booth فقط یک بار امتیاز
  const exists = atts.find(a => a.userId === user.id && a.booth === booth);
  if (exists) return { isCorrect: exists.isCorrect, points: exists.points, totalPoints: totalForUser(user.id) };

  const isCorrect = answerIndex === q.correctIndex;
  const score = isCorrect ? Math.round(q.basePoints * Math.exp(-elapsedMs / (q.timeDecayS * 1000))) : 0;

  const att: Attempt = {
    userId: user.id,
    questionId,
    booth,
    answerIndex,
    elapsedMs,
    isCorrect,
    points: score,
    createdAt: new Date().toISOString(),
  };
  atts.push(att);
  saveAttempts(atts);

  return { isCorrect, points: score, totalPoints: totalForUser(user.id) };
}

export function totalForUser(userId: string) {
  return loadAttempts().filter(a => a.userId === userId).reduce((s,a)=>s+a.points,0);
}

export function leaderboard() {
  const byUser = new Map<string, number>();
  for (const a of loadAttempts()) {
    byUser.set(a.userId, (byUser.get(a.userId) ?? 0) + a.points);
  }
  return Array.from(byUser.entries())
    .map(([userId,points]) => ({ userId, points }))
    .sort((a,b)=>b.points-a.points);
}


// src/lib/mock-api.ts

export const ALL_BOOTHS: BoothCode[] = ["BE-1","BE-2","BE-3","BE-4","BE-5","BE-6","BE-7","BE-8"];

// ... بقیه کدهای قبلی



// غرفه‌هایی که کاربر پاسخ داده
export function answeredBoothsForUser(userId: string): Set<BoothCode> {
  const set = new Set<BoothCode>();
  for (const a of loadAttempts()) {
    if (a.userId === userId) set.add(a.booth);
  }
  return set;
}

// اولین غرفه‌ای که هنوز جواب نداده
export function nextUnansweredBooth(userId: string): BoothCode | null {
  const answered = answeredBoothsForUser(userId);
  for (const b of ALL_BOOTHS) {
    if (!answered.has(b)) return b;
  }
  return null; // همه را جواب داده
}
