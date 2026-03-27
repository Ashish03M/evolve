import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Mail,
  Target,
  Calendar,
  Ruler,
  Weight,
  Activity,
  Leaf,
  Pencil,
  Check,
  X,
  LogOut,
  Loader2,
  Flame,
  Zap,
  Sparkles,
  Star,
} from "lucide-react";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";

const GOALS = [
  { value: "lose_fat", label: "Lose Fat" },
  { value: "build_muscle", label: "Build Muscle" },
  { value: "maintain", label: "Stay Fit" },
];

const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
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

const PROFILE_FIELDS = [
  {
    key: "goal",
    label: "Goal",
    icon: Target,
    type: "select",
    options: GOALS,
    color: "text-red-400",
    bg: "bg-red-500/10",
  },
  {
    key: "age",
    label: "Age",
    icon: Calendar,
    type: "number",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    key: "gender",
    label: "Gender",
    icon: User,
    type: "select",
    options: GENDERS,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    key: "height_cm",
    label: "Height",
    icon: Ruler,
    type: "number",
    suffix: "cm",
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    key: "weight_kg",
    label: "Weight",
    icon: Weight,
    type: "number",
    suffix: "kg",
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
  {
    key: "activity_level",
    label: "Activity Level",
    icon: Activity,
    type: "select",
    options: ACTIVITY_LEVELS,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    key: "diet_preference",
    label: "Diet Preference",
    icon: Leaf,
    type: "select",
    options: DIETS,
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
  },
];

function getInitials(email) {
  if (!email) return "??";
  return email.slice(0, 2).toUpperCase();
}

function displayValue(field, value) {
  if (!value && value !== 0) return "Not set";
  if (field.type === "select" && field.options) {
    const opt = field.options.find((o) => o.value === value);
    return opt ? opt.label : value;
  }
  if (field.suffix) return `${value} ${field.suffix}`;
  return String(value);
}

export default function Profile() {
  const navigate = useNavigate();
  const { user, profile, logout, updateProfile, fetchProfile, fetchUser } =
    useAuthStore();
  const { showToast } = useAppStore();

  const [editingField, setEditingField] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);

  // Mock XP data
  const level = 2;
  const xp = 750;
  const xpMax = 1500;

  useEffect(() => {
    if (!user) fetchUser();
    if (!profile) fetchProfile();
  }, []);

  const startEdit = (field) => {
    setEditingField(field.key);
    setEditValue(profile?.[field.key] ?? "");
  };

  const cancelEdit = () => {
    setEditingField(null);
    setEditValue("");
  };

  const saveField = async (fieldKey) => {
    setSaving(true);
    try {
      const payload = { [fieldKey]: editValue };
      // Convert numeric fields
      const field = PROFILE_FIELDS.find((f) => f.key === fieldKey);
      if (field?.type === "number") {
        payload[fieldKey] = Number(editValue);
      }
      await updateProfile(payload);
      showToast("Profile updated!", "success");
      setEditingField(null);
      setEditValue("");
    } catch (err) {
      showToast(
        err?.response?.data?.detail || "Failed to update profile",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const targets = profile?.targets || profile;

  return (
    <div className="min-h-screen bg-dark-900 pb-24">
      {/* Header */}
      <div className="px-4 pt-6 pb-2">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-bold text-white"
        >
          Profile
        </motion.h1>
      </div>

      <div className="px-4 space-y-6">
        {/* ========== USER INFO ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-6"
        >
          <div className="flex items-center gap-4 mb-5">
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-purple-500/20">
              {getInitials(user?.email)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Mail className="w-4 h-4 text-gray-500" />
                <p className="text-gray-300 text-sm truncate">
                  {user?.email || "Loading..."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                <span className="text-yellow-400 text-sm font-semibold">
                  Level {level}
                </span>
              </div>
            </div>
          </div>

          {/* XP Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-gray-500">Experience</span>
              <span className="text-xs text-gray-400 tabular-nums">
                {xp} / {xpMax} XP
              </span>
            </div>
            <div className="h-2.5 bg-dark-700 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(xp / xpMax) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.section>

        {/* ========== PROFILE STATS ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-400" />
            Your Stats
          </h2>

          <div className="space-y-3">
            {PROFILE_FIELDS.map((field) => {
              const Icon = field.icon;
              const isEditing = editingField === field.key;
              const value = profile?.[field.key];

              return (
                <motion.div
                  key={field.key}
                  layout
                  className="glass rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl ${field.bg} flex items-center justify-center`}
                      >
                        <Icon className={`w-4.5 h-4.5 ${field.color}`} />
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">{field.label}</p>
                        {!isEditing && (
                          <p className="text-white text-sm font-medium">
                            {displayValue(field, value)}
                          </p>
                        )}
                      </div>
                    </div>

                    {!isEditing && (
                      <button
                        onClick={() => startEdit(field)}
                        className="w-8 h-8 rounded-lg bg-dark-600 flex items-center justify-center hover:bg-dark-500 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5 text-gray-400" />
                      </button>
                    )}
                  </div>

                  {/* Inline edit */}
                  <AnimatePresence>
                    {isEditing && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 overflow-hidden"
                      >
                        {field.type === "number" ? (
                          <input
                            type="number"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            autoFocus
                            className="w-full px-4 py-2.5 bg-dark-700 border border-dark-500 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all text-sm"
                          />
                        ) : field.type === "select" ? (
                          <div className="flex flex-wrap gap-2">
                            {field.options.map((opt) => (
                              <button
                                key={opt.value}
                                onClick={() => setEditValue(opt.value)}
                                className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all duration-200 ${
                                  editValue === opt.value
                                    ? "bg-purple-600/20 border-purple-500 text-purple-400 ring-2 ring-purple-500/50"
                                    : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        ) : null}

                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => saveField(field.key)}
                            disabled={saving}
                            className="flex-1 py-2 rounded-xl bg-purple-600 text-white text-sm font-medium hover:bg-purple-500 transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
                          >
                            {saving ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="px-4 py-2 rounded-xl bg-dark-700 border border-dark-500 text-gray-400 text-sm font-medium hover:border-dark-400 transition-colors flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </motion.section>

        {/* ========== CALCULATED TARGETS ========== */}
        {targets?.calories && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              Daily Targets
            </h2>

            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  label: "Calories",
                  value: targets.calories,
                  unit: "kcal",
                  color: "text-orange-400",
                  bg: "bg-orange-500/10",
                  icon: Flame,
                },
                {
                  label: "Protein",
                  value: targets.protein,
                  unit: "g",
                  color: "text-blue-400",
                  bg: "bg-blue-500/10",
                  icon: Zap,
                },
                {
                  label: "Carbs",
                  value: targets.carbs,
                  unit: "g",
                  color: "text-green-400",
                  bg: "bg-green-500/10",
                  icon: Leaf,
                },
                {
                  label: "Fat",
                  value: targets.fat,
                  unit: "g",
                  color: "text-yellow-400",
                  bg: "bg-yellow-500/10",
                  icon: Activity,
                },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + i * 0.08 }}
                    className="glass rounded-2xl p-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div
                        className={`w-7 h-7 rounded-lg ${item.bg} flex items-center justify-center`}
                      >
                        <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      </div>
                      <span className="text-gray-500 text-xs">
                        {item.label}
                      </span>
                    </div>
                    <p className={`text-2xl font-bold ${item.color}`}>
                      {Math.round(item.value)}
                    </p>
                    <p className="text-gray-600 text-xs">{item.unit}</p>
                  </motion.div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ========== PREFERENCES ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-400" />
            Preferences
          </h2>

          {/* Diet preference */}
          <div className="glass rounded-2xl p-5 mb-3">
            <p className="text-gray-400 text-sm mb-3 font-medium">
              Diet Preference
            </p>
            <div className="flex flex-wrap gap-2">
              {DIETS.map((d) => {
                const selected = profile?.diet_preference === d.value;
                return (
                  <button
                    key={d.value}
                    onClick={async () => {
                      try {
                        await updateProfile({ diet_preference: d.value });
                        showToast("Diet preference updated!", "success");
                      } catch {
                        showToast("Failed to update", "error");
                      }
                    }}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      selected
                        ? "bg-emerald-600/20 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/50"
                        : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Activity level */}
          <div className="glass rounded-2xl p-5">
            <p className="text-gray-400 text-sm mb-3 font-medium">
              Activity Level
            </p>
            <div className="flex flex-wrap gap-2">
              {ACTIVITY_LEVELS.map((a) => {
                const selected = profile?.activity_level === a.value;
                return (
                  <button
                    key={a.value}
                    onClick={async () => {
                      try {
                        await updateProfile({ activity_level: a.value });
                        showToast("Activity level updated!", "success");
                      } catch {
                        showToast("Failed to update", "error");
                      }
                    }}
                    className={`px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      selected
                        ? "bg-blue-600/20 border-blue-500 text-blue-400 ring-2 ring-blue-500/50"
                        : "bg-dark-700 border-dark-500 text-gray-400 hover:border-dark-400"
                    }`}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* ========== LOGOUT ========== */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <button
            onClick={handleLogout}
            className="w-full py-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold hover:bg-red-500/20 hover:border-red-500/50 transition-all duration-200 flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </motion.section>
      </div>
    </div>
  );
}
