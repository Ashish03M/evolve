import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Zap, Mail, Lock, Loader2, ArrowLeft } from "lucide-react";
import useAuthStore from "../store/authStore";
import useAppStore from "../store/appStore";

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuthStore();
  const { showToast } = useAppStore();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        showToast("Welcome back!", "success");
        navigate("/");
      } else {
        await register(email, password);
        showToast("Account created!", "success");
        navigate("/onboarding");
      }
    } catch (err) {
      const msg =
        err?.response?.data?.detail || err?.message || "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden"
      style={{ background: '#12110F' }}>
      {/* Ignite background orbs */}
      <motion.div className="absolute w-[600px] h-[600px] rounded-full -top-48 -left-48"
        style={{ background: 'radial-gradient(circle, rgba(232,134,12,0.07) 0%, transparent 65%)' }}
        animate={{ scale: [1, 1.15, 1], x: [0, 25, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div className="absolute w-[500px] h-[500px] rounded-full -bottom-48 -right-48"
        style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.06) 0%, transparent 65%)' }}
        animate={{ scale: [1, 0.9, 1], y: [0, -20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Subtle dot grid */}
      <div className="absolute inset-0 opacity-[0.012]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        {/* Back to landing */}
        <Link to="/welcome" className="inline-flex items-center gap-1 text-gray-500 hover:text-gray-300 text-sm mb-6 transition-colors">
          <ArrowLeft size={14} /> Back
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
            style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
            <Zap className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>Evolve</h1>
          <p className="text-gray-400 mt-1">Your fitness companion, for life</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl p-8 border border-white/[0.06]"
          style={{ background: 'rgba(26, 24, 22, 0.85)', backdropFilter: 'blur(16px)' }}>
          {/* Tabs */}
          <div className="flex rounded-xl p-1 mb-6" style={{ background: '#1A1816' }}>
            {["Login", "Register"].map((tab) => {
              const active =
                (tab === "Login" && isLogin) ||
                (tab === "Register" && !isLogin);
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setIsLogin(tab === "Login");
                    setError("");
                  }}
                  className={`flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${
                    active
                      ? "text-white shadow"
                      : "text-gray-400 hover:text-gray-300"
                  }`}
                  style={active ? { background: 'linear-gradient(135deg, rgba(232,134,12,0.15), rgba(217,119,6,0.15))', boxShadow: '0 0 12px rgba(232,134,12,0.08)' } : {}}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
            >
              {error}
            </motion.div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none transition-all"
                  style={{
                    background: '#22201D',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(232,134,12,0.4)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(232,134,12,0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.06)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-white placeholder-gray-600 focus:outline-none transition-all"
                  style={{
                    background: '#22201D',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(232,134,12,0.4)';
                    e.target.style.boxShadow = '0 0 0 3px rgba(232,134,12,0.1)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.06)';
                    e.target.style.boxShadow = 'none';
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-white font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 hover:-translate-y-px"
              style={{
                background: 'linear-gradient(135deg, #E8860C, #D97706)',
                boxShadow: '0 4px 20px rgba(232,134,12,0.25)',
              }}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {isLogin ? "Signing in..." : "Creating account..."}
                </>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
