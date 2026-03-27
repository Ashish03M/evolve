import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Moon,
  Calendar,
  Flame,
  Activity,
  ChevronUp,
  ChevronDown,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Sparkles,
  Zap,
  StretchHorizontal,
} from "lucide-react";
import api from "../api/client";
import useAppStore from "../store/appStore";

const SORENESS_AREAS = ["Chest", "Back", "Shoulders", "Legs", "Arms", "Core"];

const MOBILITY_TARGETS = [
  {
    key: "upper_body",
    label: "Upper Body",
    description: "Shoulders, chest & thoracic spine",
    icon: StretchHorizontal,
  },
  {
    key: "lower_body",
    label: "Lower Body",
    description: "Hips, hamstrings & ankles",
    icon: Activity,
  },
  {
    key: "full_body",
    label: "Full Body",
    description: "Head-to-toe flow routine",
    icon: Zap,
  },
];

function NumberStepper({ value, onChange, min = 0, max = 7, label, icon: Icon }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-purple-400" />
        </div>
        <span className="text-gray-300 text-sm font-medium">{label}</span>
      </div>
      <div className="flex items-center justify-between">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          disabled={value <= min}
          className="w-10 h-10 rounded-xl bg-dark-700 border border-dark-500 flex items-center justify-center text-gray-400 hover:border-purple-500/50 hover:text-purple-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
        <span className="text-3xl font-bold text-white tabular-nums">{value}</span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          disabled={value >= max}
          className="w-10 h-10 rounded-xl bg-dark-700 border border-dark-500 flex items-center justify-center text-gray-400 hover:border-purple-500/50 hover:text-purple-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

function CircularGauge({ score }) {
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const progress = (score / 100) * circumference;
  const color =
    score < 30 ? "#22c55e" : score <= 60 ? "#eab308" : "#ef4444";
  const bgColor =
    score < 30
      ? "rgba(34,197,94,0.1)"
      : score <= 60
        ? "rgba(234,179,8,0.1)"
        : "rgba(239,68,68,0.1)";

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="180" height="180" className="-rotate-90">
        <circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke="rgba(42,43,58,0.6)"
          strokeWidth="10"
        />
        <motion.circle
          cx="90"
          cy="90"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference - progress }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <motion.span
          className="text-4xl font-bold"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          {score}
        </motion.span>
        <span className="text-gray-500 text-xs mt-1">/ 100</span>
      </div>
    </div>
  );
}

function ExerciseTimer({ duration }) {
  const [seconds, setSeconds] = useState(duration);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, seconds]);

  const reset = () => {
    setRunning(false);
    setSeconds(duration);
    clearInterval(intervalRef.current);
  };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-mono text-purple-300 tabular-nums w-12">
        {mins}:{secs.toString().padStart(2, "0")}
      </span>
      <button
        onClick={() => setRunning(!running)}
        className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center hover:bg-purple-500/30 transition-colors"
      >
        {running ? (
          <Pause className="w-3.5 h-3.5 text-purple-400" />
        ) : (
          <Play className="w-3.5 h-3.5 text-purple-400" />
        )}
      </button>
      <button
        onClick={reset}
        className="w-7 h-7 rounded-lg bg-dark-600 flex items-center justify-center hover:bg-dark-500 transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5 text-gray-400" />
      </button>
    </div>
  );
}

export default function Recovery() {
  const { showToast } = useAppStore();

  // Fatigue form
  const [sleepHours, setSleepHours] = useState(7);
  const [sessionsLast7, setSessionsLast7] = useState(3);
  const [consecutiveDays, setConsecutiveDays] = useState(1);
  const [sorenessAreas, setSorenessAreas] = useState([]);

  // Results
  const [loading, setLoading] = useState(false);
  const [fatigueResult, setFatigueResult] = useState(null);
  const [decision, setDecision] = useState(null);
  const [decisionLoading, setDecisionLoading] = useState(false);

  // Mobility
  const [mobilityTarget, setMobilityTarget] = useState(null);
  const [mobilityRoutine, setMobilityRoutine] = useState(null);
  const [mobilityLoading, setMobilityLoading] = useState(false);

  const toggleSoreness = (area) => {
    setSorenessAreas((prev) =>
      prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]
    );
  };

  const assessFatigue = async () => {
    setLoading(true);
    setFatigueResult(null);
    setDecision(null);
    try {
      const { data } = await api.post("/recovery/assess-fatigue", {
        sleep_hours: sleepHours,
        sessions_last_7_days: sessionsLast7,
        consecutive_training_days: consecutiveDays,
        soreness_areas: sorenessAreas,
      });
      setFatigueResult(data);
      showToast("Fatigue assessed!", "success");

      // Auto-call rest-or-train
      setDecisionLoading(true);
      try {
        const { data: dec } = await api.post("/recovery/rest-or-train", data);
        setDecision(dec);
      } catch (err) {
        showToast(
          err?.response?.data?.detail || "Could not get recommendation",
          "error"
        );
      } finally {
        setDecisionLoading(false);
      }
    } catch (err) {
      showToast(
        err?.response?.data?.detail || "Fatigue assessment failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchMobility = async (target) => {
    setMobilityTarget(target);
    setMobilityRoutine(null);
    setMobilityLoading(true);
    try {
      const { data } = await api.get(`/recovery/mobility/${target}`);
      setMobilityRoutine(data);
    } catch (err) {
      showToast(
        err?.response?.data?.detail || "Failed to load routine",
        "error"
      );
      setMobilityTarget(null);
    } finally {
      setMobilityLoading(false);
    }
  };

  const getLevelBadge = (level) => {
    const map = {
      Low: { color: "text-green-400", bg: "bg-green-500/15", border: "border-green-500/30" },
      Mild: { color: "text-yellow-400", bg: "bg-yellow-500/15", border: "border-yellow-500/30" },
      Moderate: { color: "text-orange-400", bg: "bg-orange-500/15", border: "border-orange-500/30" },
      High: { color: "text-red-400", bg: "bg-red-500/15", border: "border-red-500/30" },
    };
    return map[level] || map.Mild;
  };

  const getDecisionStyle = (d) => {
    const lower = (d || "").toLowerCase();
    if (lower.includes("train"))
      return { color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30", icon: CheckCircle2 };
    if (lower.includes("modify") || lower.includes("light"))
      return { color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/30", icon: AlertTriangle };
    return { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30", icon: XCircle };
  };

  return (
    <div className="min-h-screen bg-dark-900 pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-1"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">Recovery</h1>
            <p className="text-gray-500 text-sm">Check fatigue & mobility</p>
          </div>
        </motion.div>
      </div>

      <div className="px-4 space-y-6">
        {/* ========== FATIGUE CHECK ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            How are you feeling?
          </h2>

          {/* Sleep slider */}
          <div className="glass rounded-2xl p-5 mb-3">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                <Moon className="w-5 h-5 text-purple-400" />
              </div>
              <div className="flex-1">
                <span className="text-gray-300 text-sm font-medium">
                  Hours slept last night
                </span>
              </div>
              <span className="text-2xl font-bold text-white tabular-nums">
                {sleepHours}
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="12"
              step="0.5"
              value={sleepHours}
              onChange={(e) => setSleepHours(parseFloat(e.target.value))}
              className="w-full h-2 bg-dark-600 rounded-full appearance-none cursor-pointer accent-purple-500
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-purple-500
                [&::-webkit-slider-thumb]:shadow-[0_0_10px_rgba(139,92,246,0.5)]
                [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-purple-500 [&::-moz-range-thumb]:border-0"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>3h</span>
              <span>12h</span>
            </div>
          </div>

          {/* Steppers */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <NumberStepper
              value={sessionsLast7}
              onChange={setSessionsLast7}
              min={0}
              max={7}
              label="Sessions in last 7 days"
              icon={Calendar}
            />
            <NumberStepper
              value={consecutiveDays}
              onChange={setConsecutiveDays}
              min={0}
              max={7}
              label="Days trained in a row"
              icon={Flame}
            />
          </div>

          {/* Soreness multi-select */}
          <div className="glass rounded-2xl p-5 mb-4">
            <p className="text-gray-300 text-sm font-medium mb-3">
              Soreness areas
            </p>
            <div className="flex flex-wrap gap-2">
              {SORENESS_AREAS.map((area) => {
                const selected = sorenessAreas.includes(area);
                return (
                  <button
                    key={area}
                    onClick={() => toggleSoreness(area)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      selected
                        ? "bg-purple-600/20 border-purple-500 text-purple-400 ring-2 ring-purple-500/50"
                        : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Check Fatigue button */}
          <button
            onClick={assessFatigue}
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 text-white font-semibold hover:from-purple-500 hover:to-purple-700 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 glow-recovery"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Assessing...
              </>
            ) : (
              <>
                <Activity className="w-4 h-4" />
                Check Fatigue
              </>
            )}
          </button>
        </motion.section>

        {/* ========== FATIGUE RESULTS ========== */}
        <AnimatePresence>
          {fatigueResult && (
            <motion.section
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <div className="glass rounded-2xl p-6 glow-recovery">
                <h3 className="text-lg font-semibold text-white mb-5 text-center">
                  Fatigue Assessment
                </h3>

                {/* Circular Gauge */}
                <div className="flex justify-center mb-5">
                  <CircularGauge score={fatigueResult.fatigue_score ?? fatigueResult.score ?? 0} />
                </div>

                {/* Level badge */}
                {fatigueResult.fatigue_level && (
                  <div className="flex justify-center mb-5">
                    {(() => {
                      const badge = getLevelBadge(fatigueResult.fatigue_level);
                      return (
                        <span
                          className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${badge.color} ${badge.bg} ${badge.border}`}
                        >
                          {fatigueResult.fatigue_level} Fatigue
                        </span>
                      );
                    })()}
                  </div>
                )}

                {/* Contributing factors */}
                {fatigueResult.contributing_factors &&
                  fatigueResult.contributing_factors.length > 0 && (
                    <div className="mt-4">
                      <p className="text-gray-400 text-sm mb-2 font-medium">
                        Contributing factors
                      </p>
                      <ul className="space-y-1.5">
                        {fatigueResult.contributing_factors.map((f, i) => (
                          <motion.li
                            key={i}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + i * 0.1 }}
                            className="flex items-start gap-2 text-sm text-gray-300"
                          >
                            <span className="text-purple-400 mt-0.5">&#8226;</span>
                            {f}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              {/* Decision card */}
              {decisionLoading && (
                <div className="flex items-center justify-center gap-2 mt-4 text-gray-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Getting recommendation...</span>
                </div>
              )}

              {decision && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-4"
                >
                  {(() => {
                    const style = getDecisionStyle(decision.decision);
                    const DecIcon = style.icon;
                    return (
                      <div
                        className={`glass rounded-2xl p-5 border ${style.border}`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div
                            className={`w-10 h-10 rounded-xl ${style.bg} flex items-center justify-center`}
                          >
                            <DecIcon className={`w-5 h-5 ${style.color}`} />
                          </div>
                          <span className={`text-lg font-bold ${style.color}`}>
                            {decision.decision}
                          </span>
                        </div>
                        {decision.reasoning && (
                          <p className="text-gray-300 text-sm leading-relaxed mb-3">
                            {decision.reasoning}
                          </p>
                        )}
                        {decision.alternative && (
                          <div className="bg-dark-700/50 rounded-xl p-3">
                            <p className="text-gray-500 text-xs mb-1">
                              Alternative
                            </p>
                            <p className="text-gray-300 text-sm">
                              {decision.alternative}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </motion.section>
          )}
        </AnimatePresence>

        {/* ========== MOBILITY ROUTINES ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <StretchHorizontal className="w-5 h-5 text-purple-400" />
            Mobility Routines
          </h2>

          <div className="grid grid-cols-3 gap-3 mb-4">
            {MOBILITY_TARGETS.map((t) => {
              const Icon = t.icon;
              const active = mobilityTarget === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => fetchMobility(t.key)}
                  disabled={mobilityLoading}
                  className={`glass rounded-2xl p-4 text-center transition-all duration-200 ${
                    active
                      ? "border-purple-500 ring-2 ring-purple-500/50"
                      : "border-dark-500 hover:border-dark-400"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl mx-auto mb-2 flex items-center justify-center ${
                      active ? "bg-purple-500/20" : "bg-dark-600"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${active ? "text-purple-400" : "text-gray-400"}`}
                    />
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      active ? "text-purple-300" : "text-gray-300"
                    }`}
                  >
                    {t.label}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Loading */}
          {mobilityLoading && (
            <div className="glass rounded-2xl p-8 flex items-center justify-center gap-2 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin text-purple-400" />
              <span className="text-sm">Loading routine...</span>
            </div>
          )}

          {/* Routine list */}
          <AnimatePresence>
            {mobilityRoutine && !mobilityLoading && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass rounded-2xl overflow-hidden"
              >
                {mobilityRoutine.routine_name && (
                  <div className="px-5 pt-5 pb-3 border-b border-dark-500">
                    <h3 className="text-white font-semibold">
                      {mobilityRoutine.routine_name}
                    </h3>
                    {mobilityRoutine.duration && (
                      <p className="text-gray-500 text-sm">
                        {mobilityRoutine.duration}
                      </p>
                    )}
                  </div>
                )}
                <div className="divide-y divide-dark-600">
                  {(mobilityRoutine.exercises || []).map((ex, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-5 py-4 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-lg bg-purple-500/15 flex items-center justify-center text-xs font-bold text-purple-400">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-white text-sm font-medium">
                            {ex.name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {ex.reps || ex.duration || ex.sets}
                          </p>
                        </div>
                      </div>
                      {ex.duration_seconds && (
                        <ExerciseTimer duration={ex.duration_seconds} />
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      </div>
    </div>
  );
}
