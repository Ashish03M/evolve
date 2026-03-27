import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  X,
  Minus,
  Loader2,
  Coffee,
  Sun,
  Moon,
  Cookie,
  MapPin,
} from "lucide-react";
import api from "../api/client";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";

/* ────────────────────────────── constants ────────────────────────────── */

const DIET_FILTERS = [
  { value: "all", label: "All" },
  { value: "veg", label: "Veg" },
  { value: "non_veg", label: "Non-Veg" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "vegan", label: "Vegan" },
];

const MEALS = [
  { value: "breakfast", label: "Breakfast", icon: Coffee },
  { value: "lunch", label: "Lunch", icon: Sun },
  { value: "dinner", label: "Dinner", icon: Moon },
  { value: "snack", label: "Snack", icon: Cookie },
];

const SERVING_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];

const REGION_COLORS = {
  north: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  south: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  west: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
  east: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  all: "bg-gray-500/15 text-gray-400 border-gray-500/30",
};

/* ───────────────────── small circular progress ring ──────────────────── */

function MacroRing({ value, max, label, unit, color, size = 56 }) {
  const pct = max > 0 ? Math.min(value / max, 1) : 0;
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={4}
          className="text-dark-700"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <span className="text-xs text-gray-400">{label}</span>
      <span className="text-xs text-white font-semibold">
        {Math.round(value)}/{max}
        {unit}
      </span>
    </div>
  );
}

/* ─────────────────────────── main component ──────────────────────────── */

export default function Nutrition() {
  const { profile } = useAuthStore();
  const { foodLogs, addFoodLog, showToast } = useAppStore();

  /* targets from profile */
  const targets = useMemo(
    () => ({
      calories: profile?.target_calories || 2000,
      protein: profile?.target_protein || 150,
      carbs: profile?.target_carbs || 250,
      fat: profile?.target_fat || 65,
    }),
    [profile]
  );

  /* consumed totals */
  const consumed = useMemo(() => {
    return foodLogs.reduce(
      (acc, l) => ({
        calories: acc.calories + (l.calories || 0),
        protein: acc.protein + (l.protein || 0),
        carbs: acc.carbs + (l.carbs || 0),
        fat: acc.fat + (l.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [foodLogs]);

  const remaining = Math.max(
    0,
    Math.round(targets.calories - consumed.calories)
  );

  /* ── search state ── */
  const [query, setQuery] = useState("");
  const [diet, setDiet] = useState("all");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef(null);

  /* ── log modal state ── */
  const [modalFood, setModalFood] = useState(null);
  const [servings, setServings] = useState(1);
  const [meal, setMeal] = useState("lunch");

  /* ── remove food log helper (by index) ── */
  const removeFoodLog = useCallback(
    (index) => {
      useAppStore.setState((s) => ({
        foodLogs: s.foodLogs.filter((_, i) => i !== index),
      }));
    },
    []
  );

  /* ── debounced search ── */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const params = { q: query.trim() };
        if (diet !== "all") params.diet = diet;
        const { data } = await api.get("/nutrition/food/search", { params });
        setResults(Array.isArray(data) ? data : data.results || []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [query, diet]);

  /* ── log food handler ── */
  const handleLog = () => {
    if (!modalFood) return;

    const entry = {
      food_name: modalFood.food_name || modalFood.name,
      calories: Math.round((modalFood.calories || 0) * servings),
      protein: Math.round((modalFood.protein || 0) * servings),
      carbs: Math.round((modalFood.carbs || 0) * servings),
      fat: Math.round((modalFood.fat || 0) * servings),
      meal,
      servings,
    };

    addFoodLog(entry);
    showToast(`Logged ${entry.food_name}!`, "success");
    setModalFood(null);
    setServings(1);
  };

  /* ── group logged foods by meal ── */
  const grouped = useMemo(() => {
    const map = { breakfast: [], lunch: [], dinner: [], snack: [] };
    foodLogs.forEach((log, idx) => {
      const key = log.meal || "snack";
      if (map[key]) map[key].push({ ...log, _idx: idx });
    });
    return map;
  }, [foodLogs]);

  /* ── stepper helpers ── */
  const stepDown = () =>
    setServings((s) => {
      const idx = SERVING_STEPS.indexOf(s);
      return idx > 0 ? SERVING_STEPS[idx - 1] : SERVING_STEPS[0];
    });
  const stepUp = () =>
    setServings((s) => {
      const idx = SERVING_STEPS.indexOf(s);
      return idx < SERVING_STEPS.length - 1
        ? SERVING_STEPS[idx + 1]
        : SERVING_STEPS[SERVING_STEPS.length - 1];
    });

  /* ──────────────────────────── render ────────────────────────────────── */

  return (
    <div className="min-h-screen bg-dark-900 pb-28">
      <div className="max-w-lg mx-auto px-4 pt-6 space-y-6">
        {/* ───────── 1. Daily Summary ───────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5 border border-dark-500"
        >
          <p className="text-emerald-400 text-2xl font-bold mb-1">
            {remaining}{" "}
            <span className="text-base font-medium text-gray-400">
              cal remaining
            </span>
          </p>
          <div className="flex justify-between mt-4">
            <MacroRing
              value={consumed.calories}
              max={targets.calories}
              label="Calories"
              unit=""
              color="#10B981"
            />
            <MacroRing
              value={consumed.protein}
              max={targets.protein}
              label="Protein"
              unit="g"
              color="#3B82F6"
            />
            <MacroRing
              value={consumed.carbs}
              max={targets.carbs}
              label="Carbs"
              unit="g"
              color="#F59E0B"
            />
            <MacroRing
              value={consumed.fat}
              max={targets.fat}
              label="Fat"
              unit="g"
              color="#EF4444"
            />
          </div>
        </motion.div>

        {/* ───────── 2. Search & Filter ───────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="space-y-3"
        >
          {/* search input */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Indian foods..."
              className="w-full pl-12 pr-4 py-3.5 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all text-base"
            />
            {searching && (
              <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 animate-spin" />
            )}
          </div>

          {/* diet filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {DIET_FILTERS.map((d) => (
              <button
                key={d.value}
                onClick={() => setDiet(d.value)}
                className={`shrink-0 px-4 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
                  diet === d.value
                    ? "bg-emerald-600/20 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/50"
                    : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* search results */}
          <AnimatePresence>
            {results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2 overflow-hidden"
              >
                {results.map((food, i) => {
                  const name = food.food_name || food.name || "Food";
                  const hindi = food.hindi_name || food.name_hi;
                  const serving =
                    food.serving_description || food.serving || "";
                  const region = food.region || "all";

                  return (
                    <motion.div
                      key={food.id || `${name}-${i}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ delay: i * 0.04 }}
                      className="glass rounded-xl p-4 border border-dark-500 flex items-start gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <p className="text-white font-semibold truncate">
                            {name}
                          </p>
                          {region && region !== "all" && (
                            <span
                              className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded border ${
                                REGION_COLORS[region] || REGION_COLORS.all
                              }`}
                            >
                              <MapPin className="inline w-2.5 h-2.5 mr-0.5 -mt-px" />
                              {region}
                            </span>
                          )}
                        </div>
                        {hindi && (
                          <p className="text-gray-500 text-xs italic mb-1">
                            {hindi}
                          </p>
                        )}
                        {serving && (
                          <p className="text-gray-400 text-xs mb-2">
                            {serving}
                          </p>
                        )}
                        <div className="flex gap-3 text-xs">
                          <span className="text-emerald-400 font-medium">
                            {Math.round(food.calories || 0)} cal
                          </span>
                          <span className="text-blue-400">
                            P {Math.round(food.protein || 0)}g
                          </span>
                          <span className="text-amber-400">
                            C {Math.round(food.carbs || 0)}g
                          </span>
                          <span className="text-red-400">
                            F {Math.round(food.fat || 0)}g
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setModalFood(food);
                          setServings(1);
                          setMeal("lunch");
                        }}
                        className="shrink-0 w-9 h-9 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 hover:bg-emerald-600/30 transition-colors"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ───────── 4. Today's Log ───────── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h3 className="text-white font-semibold text-lg">Today's Log</h3>

          {MEALS.map(({ value: mealKey, label: mealLabel, icon: MealIcon }) => {
            const items = grouped[mealKey];
            if (!items || items.length === 0) return null;

            const mealCals = items.reduce((s, l) => s + (l.calories || 0), 0);

            return (
              <div key={mealKey}>
                <div className="flex items-center gap-2 mb-2">
                  <MealIcon className="w-4 h-4 text-emerald-400" />
                  <span className="text-gray-400 text-sm font-medium">
                    {mealLabel}
                  </span>
                  <span className="text-gray-600 text-xs ml-auto">
                    {Math.round(mealCals)} cal
                  </span>
                </div>

                <div className="space-y-1.5">
                  <AnimatePresence>
                    {items.map((log) => (
                      <motion.div
                        key={log._idx}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 40 }}
                        layout
                        className="glass rounded-xl px-4 py-3 border border-dark-500 flex items-center gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm truncate">
                            {log.food_name}
                          </p>
                          <p className="text-gray-500 text-xs">
                            {log.servings}x serving
                          </p>
                        </div>
                        <span className="text-emerald-400 text-sm font-medium shrink-0">
                          {Math.round(log.calories)} cal
                        </span>
                        <button
                          onClick={() => removeFoodLog(log._idx)}
                          className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}

          {foodLogs.length === 0 && (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 text-emerald-400" />
              </div>
              <p className="text-gray-300 font-medium text-sm mb-1">No meals logged yet</p>
              <p className="text-gray-600 text-xs max-w-[220px] mx-auto">
                Search for your favorite Indian dish above — try "paneer", "dal", or "biryani"
              </p>
            </div>
          )}
        </motion.div>
      </div>

      {/* ───────── 3. Log Modal ───────── */}
      <AnimatePresence>
        {modalFood && (
          <>
            {/* backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40"
              onClick={() => setModalFood(null)}
            />

            {/* bottom sheet */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 glass rounded-t-3xl border-t border-dark-500 px-5 pt-5 pb-8 max-w-lg mx-auto"
            >
              {/* drag handle */}
              <div className="w-10 h-1 bg-dark-500 rounded-full mx-auto mb-4" />

              {/* food name */}
              <h3 className="text-white font-bold text-lg mb-1">
                {modalFood.food_name || modalFood.name}
              </h3>
              {(modalFood.hindi_name || modalFood.name_hi) && (
                <p className="text-gray-500 text-sm italic mb-4">
                  {modalFood.hindi_name || modalFood.name_hi}
                </p>
              )}

              {/* serving stepper */}
              <div className="flex items-center justify-between mb-5">
                <span className="text-gray-400 text-sm">Servings</span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={stepDown}
                    className="w-9 h-9 rounded-lg bg-dark-700 border border-dark-500 flex items-center justify-center text-gray-300 hover:border-emerald-500 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-white font-bold text-lg w-10 text-center">
                    {servings}
                  </span>
                  <button
                    onClick={stepUp}
                    className="w-9 h-9 rounded-lg bg-dark-700 border border-dark-500 flex items-center justify-center text-gray-300 hover:border-emerald-500 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* live macro preview */}
              <div className="grid grid-cols-4 gap-2 mb-5">
                {[
                  {
                    label: "Calories",
                    val: Math.round((modalFood.calories || 0) * servings),
                    color: "text-emerald-400",
                  },
                  {
                    label: "Protein",
                    val: Math.round((modalFood.protein || 0) * servings) + "g",
                    color: "text-blue-400",
                  },
                  {
                    label: "Carbs",
                    val: Math.round((modalFood.carbs || 0) * servings) + "g",
                    color: "text-amber-400",
                  },
                  {
                    label: "Fat",
                    val: Math.round((modalFood.fat || 0) * servings) + "g",
                    color: "text-red-400",
                  },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="bg-dark-700 rounded-xl py-2.5 text-center"
                  >
                    <p className={`text-sm font-bold ${m.color}`}>{m.val}</p>
                    <p className="text-[10px] text-gray-500">{m.label}</p>
                  </div>
                ))}
              </div>

              {/* meal selector */}
              <div className="flex gap-2 mb-6">
                {MEALS.map(({ value: mv, label: ml, icon: MI }) => (
                  <button
                    key={mv}
                    onClick={() => setMeal(mv)}
                    className={`flex-1 py-2.5 rounded-xl border text-xs font-medium transition-all duration-200 flex flex-col items-center gap-1 ${
                      meal === mv
                        ? "bg-emerald-600/20 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/50"
                        : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                    }`}
                  >
                    <MI className="w-4 h-4" />
                    {ml}
                  </button>
                ))}
              </div>

              {/* log button */}
              <button
                onClick={handleLog}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 text-white font-semibold hover:from-emerald-500 hover:to-green-500 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Log Food
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
