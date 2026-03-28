import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dumbbell,
  Zap,
  Target,
  ChevronDown,
  ChevronUp,
  Plus,
  Check,
  Timer,
  Trophy,
  Loader2,
  RotateCcw,
  Play,
  Square,
  ArrowRight,
  Flame,
  Weight,
  User,
  Cable,
  Cog,
} from "lucide-react";
import api from "../api/client";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";

// ─── Constants ────────────────────────────────────────────────────────────────

const SPLIT_TYPES = [
  { id: "push_pull_legs", label: "Push Pull Legs", icon: Dumbbell },
  { id: "upper_lower", label: "Upper Lower", icon: Target },
  { id: "full_body", label: "Full Body", icon: Zap },
];

const GOALS = [
  { id: "build_muscle", label: "Build Muscle" },
  { id: "lose_fat", label: "Lose Fat" },
  { id: "maintain", label: "Maintain" },
];

const EQUIPMENT_OPTIONS = [
  { id: "barbell", label: "Barbell", icon: Weight },
  { id: "dumbbell", label: "Dumbbell", icon: Dumbbell },
  { id: "bodyweight", label: "Bodyweight", icon: User },
  { id: "cable", label: "Cable", icon: Cable },
  { id: "machine", label: "Machine", icon: Cog },
];

const MUSCLE_COLORS = {
  chest: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  back: "bg-green-500/20 text-green-400 border-green-500/30",
  shoulders: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  biceps: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  triceps: "bg-orange-500/20 text-orange-400 border-orange-500/30",
  legs: "bg-red-500/20 text-red-400 border-red-500/30",
  quads: "bg-red-500/20 text-red-400 border-red-500/30",
  hamstrings: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  glutes: "bg-pink-500/20 text-pink-400 border-pink-500/30",
  core: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  abs: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  calves: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  forearms: "bg-lime-500/20 text-lime-400 border-lime-500/30",
};

const EQUIPMENT_COLORS = {
  barbell: "bg-blue-500/10 text-blue-400",
  dumbbell: "bg-purple-500/10 text-purple-400",
  bodyweight: "bg-green-500/10 text-green-400",
  cable: "bg-yellow-500/10 text-yellow-400",
  machine: "bg-orange-500/10 text-orange-400",
};

const DEFAULT_REST = 90;

function mapGoalToId(goal) {
  if (!goal) return "build_muscle";
  const g = goal.toLowerCase();
  if (g.includes("muscle") || g.includes("bulk") || g.includes("gain")) return "build_muscle";
  if (g.includes("fat") || g.includes("lose") || g.includes("cut")) return "lose_fat";
  if (g.includes("maintain") || g.includes("recomp")) return "maintain";
  return "build_muscle";
}

// ─── Rest Timer Component ─────────────────────────────────────────────────────

function RestTimer({ duration = DEFAULT_REST, onComplete }) {
  const [remaining, setRemaining] = useState(duration);
  const [isRunning, setIsRunning] = useState(true);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning && remaining > 0) {
      intervalRef.current = setInterval(() => {
        setRemaining((r) => {
          if (r <= 1) {
            clearInterval(intervalRef.current);
            onComplete?.();
            return 0;
          }
          return r - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, remaining, onComplete]);

  const progress = remaining / duration;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference * (1 - progress);

  const toggleTimer = () => setIsRunning((r) => !r);
  const resetTimer = () => {
    setRemaining(duration);
    setIsRunning(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="flex flex-col items-center gap-3 py-4"
    >
      <p className="text-sm text-gray-400 font-medium">Rest Timer</p>
      <div className="relative w-28 h-28">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" stroke="rgba(42,43,58,0.6)" strokeWidth="6" fill="none" />
          <circle
            cx="50"
            cy="50"
            r="45"
            stroke={remaining <= 10 ? "#ef4444" : "#3B82F6"}
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-2xl font-bold ${remaining <= 10 ? "text-red-400" : "text-white"}`}>
            {remaining}s
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={toggleTimer}
          className="p-2 rounded-xl bg-dark-700 hover:bg-dark-600 text-gray-400 hover:text-white transition-all"
        >
          {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          onClick={resetTimer}
          className="p-2 rounded-xl bg-dark-700 hover:bg-dark-600 text-gray-400 hover:text-white transition-all"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => onComplete?.()}
          className="px-3 py-2 rounded-xl bg-dark-700 hover:bg-dark-600 text-gray-400 hover:text-white text-sm transition-all"
        >
          Skip
        </button>
      </div>
    </motion.div>
  );
}

// ─── Exercise Card (Active Session) ───────────────────────────────────────────

function ActiveExerciseCard({ exercise, exerciseIndex, onUpdate }) {
  const [sets, setSets] = useState(
    () =>
      exercise.sets_detail ||
      Array.from({ length: exercise.sets || 3 }, (_, i) => ({
        id: i,
        weight: "",
        reps: exercise.reps || 10,
        completed: false,
      }))
  );
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [restDuration, setRestDuration] = useState(exercise.rest_seconds || DEFAULT_REST);

  const muscleKey = (exercise.muscle_group || "").toLowerCase();
  const muscleClass = MUSCLE_COLORS[muscleKey] || "bg-gray-500/20 text-gray-400 border-gray-500/30";
  const equipKey = (exercise.equipment || "").toLowerCase();
  const equipClass = EQUIPMENT_COLORS[equipKey] || "bg-gray-500/10 text-gray-400";

  const updateSet = (setIndex, field, value) => {
    setSets((prev) => {
      const next = prev.map((s, i) =>
        i === setIndex ? { ...s, [field]: value } : s
      );
      onUpdate?.(exerciseIndex, next);
      return next;
    });
  };

  const completeSet = (setIndex) => {
    const wasCompleted = sets[setIndex].completed;
    updateSet(setIndex, "completed", !wasCompleted);
    if (!wasCompleted) setShowRestTimer(true);
  };

  const addSet = () => {
    setSets((prev) => {
      const next = [...prev, { id: prev.length, weight: "", reps: exercise.reps || 10, completed: false }];
      onUpdate?.(exerciseIndex, next);
      return next;
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: exerciseIndex * 0.05 }}
      className="glass rounded-2xl p-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="text-white font-semibold text-lg">{exercise.name}</h4>
          <div className="flex items-center gap-2 mt-1.5">
            {exercise.muscle_group && (
              <span className={`text-xs px-2.5 py-1 rounded-full border ${muscleClass}`}>
                {exercise.muscle_group}
              </span>
            )}
            {exercise.equipment && (
              <span className={`text-xs px-2.5 py-1 rounded-full ${equipClass}`}>
                {exercise.equipment}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Set Headers */}
      <div className="grid grid-cols-[40px_1fr_1fr_40px] gap-2 mb-2 px-1">
        <span className="text-xs text-gray-500 font-medium">SET</span>
        <span className="text-xs text-gray-500 font-medium">KG</span>
        <span className="text-xs text-gray-500 font-medium">REPS</span>
        <span />
      </div>

      {/* Set Rows */}
      <div className="space-y-2">
        {sets.map((set, si) => (
          <motion.div
            key={si}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: si * 0.03 }}
            className={`grid grid-cols-[40px_1fr_1fr_40px] gap-2 items-center px-1 py-1.5 rounded-xl transition-all ${
              set.completed ? "bg-green-500/5" : ""
            }`}
          >
            <span className={`text-sm font-medium text-center ${set.completed ? "text-green-400" : "text-gray-500"}`}>
              {si + 1}
            </span>
            <input
              type="number"
              min="0"
              value={set.weight}
              onChange={(e) => updateSet(si, "weight", e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-dark-700 border border-dark-500 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <input
              type="number"
              min="0"
              value={set.reps}
              onChange={(e) => updateSet(si, "reps", e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2 bg-dark-700 border border-dark-500 rounded-xl text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              onClick={() => completeSet(si)}
              className={`w-9 h-9 flex items-center justify-center rounded-xl transition-all ${
                set.completed
                  ? "bg-green-500/20 text-green-400 border border-green-500/30"
                  : "bg-dark-700 text-gray-500 hover:text-white border border-dark-500"
              }`}
            >
              <Check className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </div>

      {/* Add Set */}
      <button
        onClick={addSet}
        className="mt-3 flex items-center gap-1.5 text-sm text-gray-400 hover:text-blue-400 transition-colors"
      >
        <Plus className="w-3.5 h-3.5" />
        Add Set
      </button>

      {/* Rest Timer */}
      <AnimatePresence>
        {showRestTimer && (
          <RestTimer
            duration={restDuration}
            onComplete={() => setShowRestTimer(false)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Day Card (Generated Plan) ───────────────────────────────────────────────

function DayCard({ day, onStart }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden"
    >
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <div>
          <h3 className="text-white font-semibold text-lg">{day.name}</h3>
          <p className="text-gray-400 text-sm mt-0.5">
            {day.exercises?.length || 0} exercises
          </p>
        </div>
        <div className="flex items-center gap-3">
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-400" />
          )}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-3">
              {day.exercises?.map((ex, i) => {
                const muscleKey = (ex.muscle_group || "").toLowerCase();
                const muscleClass = MUSCLE_COLORS[muscleKey] || "bg-gray-500/20 text-gray-400 border-gray-500/30";
                const equipKey = (ex.equipment || "").toLowerCase();
                const equipClass = EQUIPMENT_COLORS[equipKey] || "bg-gray-500/10 text-gray-400";

                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center justify-between p-3.5 bg-dark-800 rounded-xl border border-dark-500"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-medium text-sm truncate">{ex.name}</p>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {ex.muscle_group && (
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${muscleClass}`}>
                            {ex.muscle_group}
                          </span>
                        )}
                        {ex.equipment && (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${equipClass}`}>
                            {ex.equipment}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right ml-4 shrink-0">
                      <p className="text-white text-sm font-medium">
                        {ex.sets} x {ex.reps}
                      </p>
                      {ex.rest_seconds && (
                        <p className="text-gray-500 text-xs mt-0.5 flex items-center justify-end gap-1">
                          <Timer className="w-3 h-3" />
                          {ex.rest_seconds}s
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}

              <button
                onClick={() => onStart(day)}
                className="w-full mt-2 py-3 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 font-semibold text-sm hover:bg-blue-600/30 transition-all flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start This Workout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Workout() {
  const { profile } = useAuthStore();
  const { showToast, setActiveWorkout, clearActiveWorkout } = useAppStore();

  // Tab state
  const [activeTab, setActiveTab] = useState("generate");

  // Generate tab state
  const [splitType, setSplitType] = useState("push_pull_legs");
  const [goal, setGoal] = useState(() => mapGoalToId(profile?.goal));
  const [equipment, setEquipment] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState(null);
  const [genError, setGenError] = useState("");

  // Active workout state
  const [workout, setWorkout] = useState(null);
  const [exerciseSets, setExerciseSets] = useState({});
  const [startTime, setStartTime] = useState(null);

  // Sync goal from profile
  useEffect(() => {
    if (profile?.goal) setGoal(mapGoalToId(profile.goal));
  }, [profile?.goal]);

  const toggleEquipment = (id) => {
    setEquipment((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  // ─── Generate Plan ────────────────────────────────────────────────────────

  const generatePlan = async () => {
    setGenerating(true);
    setGenError("");
    setPlan(null);
    try {
      const payload = { split_type: splitType, goal };
      if (equipment.length > 0) payload.equipment = equipment;
      const { data } = await api.post("/workout/split-plan", payload);
      setPlan(data);
    } catch (err) {
      const msg = err?.response?.data?.detail || err?.message || "Failed to generate plan";
      setGenError(msg);
    } finally {
      setGenerating(false);
    }
  };

  // ─── Start / Finish Workout ───────────────────────────────────────────────

  const startWorkout = (day) => {
    const w = {
      name: day.name,
      exercises: day.exercises.map((ex) => ({
        ...ex,
        sets_detail: Array.from({ length: ex.sets || 3 }, (_, i) => ({
          id: i,
          weight: "",
          reps: ex.reps || 10,
          completed: false,
        })),
      })),
    };
    setWorkout(w);
    setExerciseSets({});
    setStartTime(Date.now());
    setActiveWorkout(w);
    setActiveTab("session");
  };

  const handleSetUpdate = useCallback((exerciseIndex, sets) => {
    setExerciseSets((prev) => ({ ...prev, [exerciseIndex]: sets }));
  }, []);

  const finishWorkout = () => {
    const allSets = Object.values(exerciseSets).flat();
    const completedSets = allSets.filter((s) => s.completed);
    const totalVolume = completedSets.reduce(
      (acc, s) => acc + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0),
      0
    );
    const durationMin = startTime ? Math.round((Date.now() - startTime) / 60000) : 0;

    setSummary({
      totalSets: completedSets.length,
      totalVolume: Math.round(totalVolume),
      duration: durationMin,
    });

    showToast("Workout complete!", "success");
    clearActiveWorkout();
  };

  const [summary, setSummary] = useState(null);

  const resetWorkout = () => {
    setWorkout(null);
    setExerciseSets({});
    setStartTime(null);
    setSummary(null);
  };

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-dark-900 pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        {/* Page Title */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Dumbbell className="w-6 h-6 text-blue-400" />
            Workout
          </h1>
        </motion.div>

        {/* Tab Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass rounded-xl p-1 flex mb-6"
        >
          {[
            { id: "generate", label: "Generate Plan" },
            { id: "session", label: "My Workout" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* ─── Tab 1: Generate Plan ─────────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeTab === "generate" && (
            <motion.div
              key="generate"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Split Type */}
              <div>
                <label className="block text-sm text-gray-400 font-medium mb-3">
                  Split Type
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {SPLIT_TYPES.map((s) => {
                    const Icon = s.icon;
                    const active = splitType === s.id;
                    return (
                      <motion.button
                        key={s.id}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => setSplitType(s.id)}
                        className={`glass rounded-2xl p-4 flex flex-col items-center gap-2 transition-all duration-200 ${
                          active
                            ? "border-blue-500 !border-blue-500 glow-workout"
                            : "hover:border-dark-400"
                        }`}
                        style={active ? { borderColor: "rgb(59,130,246)" } : {}}
                      >
                        <Icon className={`w-6 h-6 ${active ? "text-blue-400" : "text-gray-400"}`} />
                        <span className={`text-xs font-medium text-center ${active ? "text-white" : "text-gray-400"}`}>
                          {s.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Goal */}
              <div>
                <label className="block text-sm text-gray-400 font-medium mb-3">Goal</label>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map((g) => {
                    const active = goal === g.id;
                    return (
                      <button
                        key={g.id}
                        onClick={() => setGoal(g.id)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                          active
                            ? "bg-blue-600/20 border-blue-500/50 text-blue-400"
                            : "bg-dark-700 border-dark-500 text-gray-400 hover:text-white hover:border-dark-400"
                        }`}
                      >
                        {g.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Equipment */}
              <div>
                <label className="block text-sm text-gray-400 font-medium mb-3">
                  Equipment <span className="text-gray-600">(optional)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((eq) => {
                    const active = equipment.includes(eq.id);
                    const Icon = eq.icon;
                    return (
                      <button
                        key={eq.id}
                        onClick={() => toggleEquipment(eq.id)}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                          active
                            ? "bg-blue-600/20 border-blue-500/50 text-blue-400"
                            : "bg-dark-700 border-dark-500 text-gray-400 hover:text-white hover:border-dark-400"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {eq.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Generate Button */}
              <button
                onClick={generatePlan}
                disabled={generating}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold hover:from-blue-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Generate Workout
                  </>
                )}
              </button>

              {/* Error */}
              {genError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
                >
                  {genError}
                </motion.div>
              )}

              {/* Results */}
              {plan && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <h2 className="text-lg font-semibold text-white">Your Plan</h2>
                  {(plan.days || plan).map((day, i) => (
                    <DayCard key={i} day={day} onStart={startWorkout} />
                  ))}
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ─── Tab 2: Active Workout / Session ────────────────────────── */}
          {activeTab === "session" && (
            <motion.div
              key="session"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Summary after finish */}
              {summary && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="glass rounded-2xl p-6 text-center space-y-5"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30">
                    <Trophy className="w-8 h-8 text-green-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Workout Complete!</h2>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-dark-800 rounded-xl p-3">
                      <p className="text-2xl font-bold text-blue-400">{summary.totalSets}</p>
                      <p className="text-xs text-gray-400 mt-1">Sets</p>
                    </div>
                    <div className="bg-dark-800 rounded-xl p-3">
                      <p className="text-2xl font-bold text-purple-400">{summary.totalVolume.toLocaleString()}</p>
                      <p className="text-xs text-gray-400 mt-1">Volume (kg)</p>
                    </div>
                    <div className="bg-dark-800 rounded-xl p-3">
                      <p className="text-2xl font-bold text-green-400">{summary.duration}</p>
                      <p className="text-xs text-gray-400 mt-1">Minutes</p>
                    </div>
                  </div>
                  <button
                    onClick={resetWorkout}
                    className="w-full py-3 rounded-xl bg-dark-700 border border-dark-500 text-gray-300 font-medium hover:bg-dark-600 transition-all"
                  >
                    Done
                  </button>
                </motion.div>
              )}

              {/* Empty state */}
              {!workout && !summary && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="relative glass rounded-2xl p-10 text-center overflow-hidden"
                >
                  {/* Treadmill belt lines */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <svg className="w-44 h-28 opacity-100" viewBox="0 0 200 120" fill="none">
                      <defs>
                        <clipPath id="belt-clip">
                          <polygon points="30,0 170,0 200,120 0,120" />
                        </clipPath>
                      </defs>
                      <g clipPath="url(#belt-clip)">
                        <motion.g
                          animate={{ y: [0, 30] }}
                          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                        >
                          {Array.from({ length: 12 }).map((_, i) => (
                            <line
                              key={i}
                              x1="10" y1={i * 15 - 30}
                              x2="190" y2={i * 15 - 30}
                              stroke="rgba(59,130,246,0.12)"
                              strokeWidth="1"
                            />
                          ))}
                        </motion.g>
                      </g>
                    </svg>
                  </div>

                  <Dumbbell className="w-12 h-12 text-gray-600 mx-auto mb-4 relative z-10" />
                  <h3 className="text-white font-semibold text-lg mb-2 relative z-10">No Workout Loaded</h3>
                  <p className="text-gray-400 text-sm mb-5 relative z-10">
                    Generate a plan first or pick a workout to get started.
                  </p>
                  <button
                    onClick={() => setActiveTab("generate")}
                    className="relative z-10 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 font-medium text-sm hover:bg-blue-600/30 transition-all"
                  >
                    <ArrowRight className="w-4 h-4" />
                    Go to Generate Plan
                  </button>
                </motion.div>
              )}

              {/* Active workout */}
              {workout && !summary && (
                <div className="space-y-4">
                  {/* Workout Header */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h2 className="text-xl font-bold text-white">{workout.name}</h2>
                      <p className="text-gray-400 text-sm mt-0.5">
                        {workout.exercises.length} exercises
                        {startTime && (
                          <span className="ml-2 text-blue-400">
                            <Timer className="w-3 h-3 inline mr-0.5" />
                            In progress
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Exercise Cards */}
                  {workout.exercises.map((ex, i) => (
                    <ActiveExerciseCard
                      key={i}
                      exercise={ex}
                      exerciseIndex={i}
                      onUpdate={handleSetUpdate}
                    />
                  ))}

                  {/* Finish Button */}
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={finishWorkout}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg hover:from-green-500 hover:to-emerald-500 transition-all duration-200 shadow-lg shadow-green-600/20 flex items-center justify-center gap-2 mt-2"
                  >
                    <Flame className="w-5 h-5" />
                    Finish Workout
                  </motion.button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
