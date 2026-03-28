import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Flame,
  Zap,
  Utensils,
  Dumbbell,
  MessageSquare,
  Heart,
  ChevronRight,
  Loader2,
  Clock,
  Target,
  CheckCircle2,
  Circle,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";
import api from "../api/client";

const MUSCLE_ROTATION = [
  ["chest", "triceps"],
  ["back", "biceps"],
  ["legs", "glutes"],
  ["shoulders", "abs"],
  ["chest", "shoulders"],
  ["back", "legs"],
  ["arms", "abs"],
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function formatDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/* ── Calorie Arc ── */
function CalorieArc({ consumed, target }) {
  const radius = 90;
  const stroke = 12;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(consumed / Math.max(target, 1), 1);
  const dashOffset = circumference * (1 - pct);
  const remaining = Math.max(target - consumed, 0);

  return (
    <div className="flex flex-col items-center">
      <svg width="220" height="220" viewBox="0 0 220 220" className="drop-shadow-lg">
        <defs>
          <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E8860C" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
        </defs>
        <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <motion.circle
          cx="110" cy="110" r={radius} fill="none" stroke="url(#arcGrad)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          transform="rotate(-90 110 110)"
        />
        <text x="110" y="100" textAnchor="middle" className="fill-white" style={{ fontSize: 36, fontWeight: 700 }}>
          {consumed}
        </text>
        <text x="110" y="125" textAnchor="middle" className="fill-gray-400" style={{ fontSize: 14 }}>
          / {target} kcal
        </text>
      </svg>
      <p className="text-gray-400 text-sm mt-2">
        <span className="text-white font-medium">{remaining}</span> calories remaining
      </p>
    </div>
  );
}

/* ── Macro Bar ── */
function MacroBar({ label, consumed, target, color, delay = 0 }) {
  const pct = Math.min((consumed / Math.max(target, 1)) * 100, 100);
  const colorMap = {
    blue: "from-blue-500 to-blue-400",
    emerald: "from-emerald-500 to-emerald-400",
    amber: "from-amber-500 to-amber-400",
  };
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-400">{label}</span>
        <span className="text-sm text-gray-300">
          {consumed}g <span className="text-gray-500">/ {target}g</span>
        </span>
      </div>
      <div className="h-2.5 bg-dark-700 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${colorMap[color]}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

/* ── Celebration text based on progress ── */
function getProgressMessage(totals, targets) {
  const proteinPct = totals.protein / Math.max(targets.protein, 1);
  const calPct = totals.calories / Math.max(targets.calories, 1);

  if (calPct >= 0.9) return "Almost at your calorie target — great tracking today!";
  if (proteinPct >= 0.7) return `Nice — ${Math.round(totals.protein)}g protein logged. ${Math.max(0, Math.round(targets.protein - totals.protein))}g to go.`;
  if (calPct >= 0.4) return "You're on track. Keep logging to hit your targets.";
  return null;
}

/* ── Dashboard ── */
export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, fetchProfile } = useAuthStore();
  const { foodLogs } = useAppStore();

  const [workout, setWorkout] = useState(null);
  const [workoutLoading, setWorkoutLoading] = useState(true);

  const streak = 3;
  const xp = 750;
  const level = 2;
  const xpForNext = 1000;

  useEffect(() => {
    if (!profile) fetchProfile();
  }, [profile, fetchProfile]);

  useEffect(() => {
    const day = new Date().getDay();
    const muscleGroups = MUSCLE_ROTATION[day];
    const goal = profile?.goal || "build_muscle";

    setWorkoutLoading(true);
    api
      .post("/workout/generate", { muscle_groups: muscleGroups, goal })
      .then(({ data }) => setWorkout(data))
      .catch(() =>
        setWorkout({ name: "Push Day", exercises: 6, duration_minutes: 45, fallback: true })
      )
      .finally(() => setWorkoutLoading(false));
  }, [profile?.goal]);

  const totals = useMemo(() => {
    return foodLogs.reduce(
      (acc, log) => ({
        calories: acc.calories + (log.calories || 0),
        protein: acc.protein + (log.protein || 0),
        carbs: acc.carbs + (log.carbs || 0),
        fat: acc.fat + (log.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [foodLogs]);

  const targets = {
    calories: profile?.target_calories || 2200,
    protein: profile?.target_protein || 150,
    carbs: profile?.target_carbs || 250,
    fat: profile?.target_fat || 65,
  };

  const hasLoggedFood = foodLogs.length > 0;
  const displayName = user?.name || user?.email?.split("@")[0] || "there";
  const progressMessage = hasLoggedFood ? getProgressMessage(totals, targets) : null;

  // Figure out what the next meal to log is
  const getMealSuggestion = () => {
    const h = new Date().getHours();
    const logged = new Set(foodLogs.map(l => l.meal));
    if (h < 11 && !logged.has("breakfast")) return "Log breakfast";
    if (h < 15 && !logged.has("lunch")) return "Log lunch";
    if (h < 21 && !logged.has("dinner")) return "Log dinner";
    if (!logged.has("snack")) return "Log a snack";
    return "Log a meal";
  };

  const todayActions = [
    { label: getMealSuggestion(), done: hasLoggedFood, action: () => navigate("/nutrition"), icon: Utensils, iconColor: "text-emerald-400" },
    { label: "Complete today's workout", done: false, action: () => navigate("/workout"), icon: Dumbbell, iconColor: "text-blue-400" },
    { label: "Talk to your coaches", done: false, action: () => navigate("/chat"), icon: MessageSquare, iconColor: "text-amber-400" },
  ];

  const quickActions = [
    { icon: Utensils, label: "Log Food", path: "/nutrition", color: "text-emerald-400" },
    { icon: Dumbbell, label: "Workout", path: "/workout", color: "text-blue-400" },
    { icon: MessageSquare, label: "Coaches", path: "/chat", color: "text-amber-400" },
    { icon: Heart, label: "Recovery", path: "/recovery", color: "text-purple-400" },
  ];

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="min-h-screen bg-dark-900 px-4 pt-6 pb-28 max-w-lg mx-auto"
    >
      {/* ═══ ZONE 1: STATUS ═══ */}

      {/* Greeting + Streak inline */}
      <motion.div variants={item} className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {getGreeting()}, {displayName}!
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">{formatDate()}</p>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <motion.div
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Flame className="w-5 h-5 text-amber-400" />
          </motion.div>
          <span className="text-amber-400 font-bold text-sm">{streak}</span>
          <div className="w-px h-4 bg-dark-500 mx-1" />
          <Zap className="w-4 h-4 text-purple-400" />
          <span className="text-purple-400 text-xs font-semibold">Lvl {level}</span>
        </div>
      </motion.div>

      {/* ═══ ZONE 2: NEXT ACTIONS ═══ */}

      {/* Today's Actions — the hero section */}
      <motion.div variants={item} className="mb-8">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
          What's next
        </h3>
        <div className="space-y-2">
          {todayActions.map(({ label, done, action, icon: ActionIcon, iconColor }) => (
            <motion.button
              key={label}
              whileTap={{ scale: 0.98 }}
              onClick={action}
              className="w-full flex items-center gap-3 glass rounded-xl px-4 py-3.5 text-left transition-all hover:bg-dark-600/50"
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <div className="w-5 h-5 shrink-0 flex items-center justify-center">
                  <ActionIcon className={`w-4.5 h-4.5 ${iconColor}`} />
                </div>
              )}
              <span className={`text-sm font-medium ${done ? "text-gray-500 line-through" : "text-gray-200"}`}>
                {label}
              </span>
              {!done && <ChevronRight className="w-4 h-4 text-gray-600 ml-auto" />}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Today's Focus — Workout card */}
      <motion.div variants={item} className="glass rounded-2xl p-5 border-l-4 border-blue-500 mb-8">
        <p className="text-xs uppercase tracking-wider text-blue-400 font-semibold mb-3">
          Today's Workout
        </p>
        {workoutLoading ? (
          <div className="flex items-center gap-2 text-gray-400">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Building your plan...</span>
          </div>
        ) : workout ? (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-white">
              {workout.name || "Today's Workout"}
            </h3>
            <div className="flex gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1">
                <Target className="w-4 h-4" />
                {Array.isArray(workout.exercises) ? workout.exercises.length : (workout.exercises ?? workout.exercise_count ?? "—")} exercises
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {workout.duration_minutes ?? "45"} min
              </span>
            </div>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate("/workout")}
              className="mt-1 flex items-center gap-1 text-sm font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              Start Workout <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        ) : null}
      </motion.div>

      {/* ═══ ZONE 3: TRACKING & PROGRESS ═══ */}

      {/* Calorie Ring */}
      <motion.div variants={item} className="glass rounded-2xl p-6 mb-2">
        {hasLoggedFood ? (
          <CalorieArc consumed={Math.round(totals.calories)} target={targets.calories} />
        ) : (
          <div className="flex flex-col items-center text-center py-6">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-800 flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/20">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <p className="text-gray-300 font-medium text-sm mb-1">No meals logged yet</p>
            <p className="text-gray-500 text-xs mb-4 max-w-[240px]">
              Log your first meal and watch your calorie ring fill up
            </p>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/nutrition")}
              className="px-5 py-2 rounded-xl bg-dark-600 border border-dark-400 text-sm text-gray-300 hover:text-white hover:border-gray-400 transition-all"
            >
              Log a meal <ChevronRight className="w-3.5 h-3.5 inline ml-1" />
            </motion.button>
          </div>
        )}
      </motion.div>

      {/* Progress celebration message */}
      {progressMessage && (
        <motion.div
          variants={item}
          className="px-1 mb-6"
        >
          <p className="text-xs text-amber-400/80 font-medium">{progressMessage}</p>
        </motion.div>
      )}

      {!progressMessage && <div className="mb-6" />}

      {/* Macro Bars */}
      <motion.div variants={item} className="glass rounded-2xl p-5 space-y-4 mb-8">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          Macros
        </h3>
        {hasLoggedFood ? (
          <>
            <MacroBar label="Protein" consumed={Math.round(totals.protein)} target={targets.protein} color="blue" delay={0.1} />
            <MacroBar label="Carbs" consumed={Math.round(totals.carbs)} target={targets.carbs} color="emerald" delay={0.2} />
            <MacroBar label="Fat" consumed={Math.round(totals.fat)} target={targets.fat} color="amber" delay={0.3} />
          </>
        ) : (
          <div className="py-3 text-center">
            <p className="text-gray-500 text-sm">Log food to see your macro breakdown</p>
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <motion.div variants={item} className="mb-8">
        <div className="grid grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <motion.button
              key={action.label}
              whileTap={{ scale: 0.92 }}
              onClick={() => navigate(action.path)}
              className="glass rounded-2xl p-3 flex flex-col items-center gap-2 hover:bg-dark-600/50 transition-colors"
            >
              <action.icon className={`w-5 h-5 ${action.color}`} />
              <span className="text-[11px] text-gray-400 leading-tight text-center">
                {action.label}
              </span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* XP Progress — compact */}
      <motion.div variants={item} className="glass rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-gray-300 font-medium">Level {level}</span>
          </div>
          <span className="text-xs text-gray-500">{xp} / {xpForNext} XP</span>
        </div>
        <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 to-fuchsia-500"
            initial={{ width: 0 }}
            animate={{ width: `${(xp / xpForNext) * 100}%` }}
            transition={{ duration: 1, delay: 0.4, ease: "easeOut" }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
