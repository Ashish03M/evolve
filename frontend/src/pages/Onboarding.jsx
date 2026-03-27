import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  Dumbbell,
  Heart,
  ArrowRight,
  Loader2,
  Sparkles,
  User,
  Ruler,
  Weight,
  Calendar,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";

const GOALS = [
  {
    value: "lose_fat",
    label: "Lose Fat",
    description: "Burn fat and get lean with a caloric deficit plan",
    icon: Flame,
    color: "red",
    ring: "ring-red-500/50",
    border: "border-red-500",
    bg: "bg-red-500/10",
    text: "text-red-400",
  },
  {
    value: "build_muscle",
    label: "Build Muscle",
    description: "Pack on size with a structured surplus plan",
    icon: Dumbbell,
    color: "orange",
    ring: "ring-amber-500/50",
    border: "border-orange-500",
    bg: "bg-orange-500/10",
    text: "text-orange-400",
  },
  {
    value: "maintain",
    label: "Stay Fit",
    description: "Maintain your physique and stay healthy",
    icon: Heart,
    color: "amber",
    ring: "ring-amber-500/50",
    border: "border-amber-500",
    bg: "bg-amber-500/10",
    text: "text-amber-400",
  },
];

const ACTIVITY_LEVELS = [
  { value: "sedentary", label: "Sedentary" },
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "active", label: "Active" },
  { value: "very_active", label: "Very Active" },
];

const DIETS = [
  { value: "veg", label: "Vegetarian" },
  { value: "non_veg", label: "Non-Veg" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "vegan", label: "Vegan" },
];

const stepVariants = {
  enter: (direction) => ({ x: direction > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction > 0 ? -80 : 80, opacity: 0 }),
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { onboard } = useAuthStore();
  const { showToast } = useAppStore();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [targets, setTargets] = useState(null);

  const [form, setForm] = useState({
    goal: "",
    age: "",
    gender: "",
    height_cm: "",
    weight_kg: "",
    activity_level: "",
    diet_preference: "",
  });

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const canContinue = () => {
    if (step === 1) return !!form.goal;
    if (step === 2)
      return form.age && form.gender && form.height_cm && form.weight_kg;
    if (step === 3) return form.activity_level && form.diet_preference;
    return false;
  };

  const next = () => {
    setDirection(1);
    setStep((s) => s + 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const payload = {
        goal: form.goal,
        age: Number(form.age),
        gender: form.gender,
        height_cm: Number(form.height_cm),
        weight_kg: Number(form.weight_kg),
        activity_level: form.activity_level,
        diet_preference: form.diet_preference,
      };
      const res = await onboard(payload);
      const t = res?.data?.targets || res?.targets || res;
      setTargets(t);
      showToast("Your plan is ready!", "success");

      setTimeout(() => navigate("/"), 5000);
    } catch (err) {
      showToast(
        err?.response?.data?.detail || "Onboarding failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // ---- Targets screen ----
  if (targets) {
    const items = [
      { label: "Calories", value: targets.calories, unit: "kcal", color: "text-orange-400" },
      { label: "Protein", value: targets.protein, unit: "g", color: "text-blue-400" },
      { label: "Carbs", value: targets.carbs, unit: "g", color: "text-green-400" },
      { label: "Fat", value: targets.fat, unit: "g", color: "text-yellow-400" },
    ];

    return (
      <div className="min-h-screen bg-[#12110F] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
             className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-6"
             style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}
          >
            <Sparkles className="w-8 h-8 text-white" />
          </motion.div>

          <h2 className="text-2xl font-bold text-white mb-2">
            Your Daily Targets
          </h2>
          <p className="text-gray-400 mb-3">
            Based on your stats, here's your daily blueprint
          </p>
          <p className="text-gray-500 text-sm mb-8">
            These will adapt as you progress — this is just the starting point
          </p>

          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
            {items.map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                className="glass rounded-2xl p-5 border border-dark-500"
              >
                <p className="text-gray-400 text-sm mb-1">{item.label}</p>
                <p className={`text-2xl font-bold ${item.color}`}>
                  {Math.round(item.value)}
                </p>
                <p className="text-gray-500 text-xs">{item.unit}</p>
              </motion.div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-gray-500 text-sm mt-8"
          >
            Redirecting to dashboard...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  // ---- Main onboarding flow ----
  return (
    <div className="min-h-screen bg-[#12110F] flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-lg">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">
              Step {step} of 3
            </span>
            <span className="text-sm text-gray-500">~60 seconds</span>
          </div>
          <div className="h-1.5 bg-dark-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="relative overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            {/* Step 1 — Goal */}
            {step === 1 && (
              <motion.div
                key="step1"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-2">
                  What's your goal?
                </h2>
                <p className="text-gray-400 mb-6">
                  We'll build your workout plan and nutrition targets around this
                </p>
                <div className="space-y-3">
                  {GOALS.map((g) => {
                    const Icon = g.icon;
                    const selected = form.goal === g.value;
                    return (
                      <button
                        key={g.value}
                        onClick={() => set("goal", g.value)}
                        className={`w-full flex items-center gap-4 p-5 rounded-2xl glass border transition-all duration-200 text-left ${
                          selected
                            ? `${g.border} ring-2 ${g.ring}`
                            : "border-dark-500 hover:border-dark-400"
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-xl flex items-center justify-center ${g.bg}`}
                        >
                          <Icon className={`w-6 h-6 ${g.text}`} />
                        </div>
                        <div>
                          <p className="text-white font-semibold">
                            {g.label}
                          </p>
                          <p className="text-gray-400 text-sm">
                            {g.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 2 — Stats */}
            {step === 2 && (
              <motion.div
                key="step2"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-2">
                  Basic Stats
                </h2>
                <p className="text-gray-400 mb-6">
                  We'll use this to calculate your targets
                </p>

                <div className="space-y-4">
                  {/* Age */}
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Age
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="25"
                        value={form.age}
                        onChange={(e) => set("age", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-orange-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Gender
                    </label>
                    <div className="flex gap-3">
                      {["male", "female"].map((g) => (
                        <button
                          key={g}
                          onClick={() => set("gender", g)}
                          className={`flex-1 py-3 rounded-xl border font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
                            form.gender === g
                              ? "bg-amber-600/20 border-amber-500 text-amber-400 ring-2 ring-amber-500/50"
                              : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                          }`}
                        >
                          <User className="w-4 h-4" />
                          {g.charAt(0).toUpperCase() + g.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Height */}
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Height (cm)
                    </label>
                    <div className="relative">
                      <Ruler className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="170"
                        value={form.height_cm}
                        onChange={(e) => set("height_cm", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-orange-500 transition-all"
                      />
                    </div>
                  </div>

                  {/* Weight */}
                  <div>
                    <label className="block text-sm text-gray-400 mb-1.5">
                      Weight (kg)
                    </label>
                    <div className="relative">
                      <Weight className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        placeholder="70"
                        value={form.weight_kg}
                        onChange={(e) => set("weight_kg", e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-orange-500 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3 — Activity & Diet */}
            {step === 3 && (
              <motion.div
                key="step3"
                custom={direction}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-white mb-2">
                  Lifestyle
                </h2>
                <p className="text-gray-400 mb-6">
                  This helps us know when to push you and when to suggest rest
                </p>

                {/* Activity Level */}
                <div className="mb-6">
                  <label className="block text-sm text-gray-400 mb-3">
                    Activity Level
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ACTIVITY_LEVELS.map((a) => (
                      <button
                        key={a.value}
                        onClick={() => set("activity_level", a.value)}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                          form.activity_level === a.value
                            ? "bg-amber-600/20 border-amber-500 text-amber-400 ring-2 ring-amber-500/50"
                            : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                        }`}
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Diet Preference */}
                <div>
                  <label className="block text-sm text-gray-400 mb-3">
                    Diet Preference
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {DIETS.map((d) => (
                      <button
                        key={d.value}
                        onClick={() => set("diet_preference", d.value)}
                        className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                          form.diet_preference === d.value
                            ? "bg-amber-600/20 border-amber-500 text-amber-400 ring-2 ring-amber-500/50"
                            : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Action Button */}
        <motion.div className="mt-8" layout>
          <button
            disabled={!canContinue() || loading}
            onClick={step < 3 ? next : handleSubmit}
            className="w-full py-3.5 rounded-xl text-white font-semibold transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:-translate-y-px"
            style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)', boxShadow: '0 4px 20px rgba(232,134,12,0.25)' }}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Calculating your plan...
              </>
            ) : step < 3 ? (
              <>
                Continue
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Get My Plan
              </>
            )}
          </button>
        </motion.div>
      </div>
    </div>
  );
}
