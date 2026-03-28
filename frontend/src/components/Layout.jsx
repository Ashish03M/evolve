import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, MessageCircle, Dumbbell, Apple, User, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import FitnessAmbient from './FitnessAmbient';

const NAV_ITEMS = [
  { path: '/', icon: LayoutDashboard, label: 'Home' },
  { path: '/chat', icon: MessageCircle, label: 'Chat' },
  { path: '/workout', icon: Dumbbell, label: 'Workout' },
  { path: '/nutrition', icon: Apple, label: 'Nutrition' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="flex flex-col h-dvh bg-dark-900 relative overflow-hidden">
      {/* Subtle animated background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <motion.div
          className="absolute w-[400px] h-[400px] rounded-full opacity-[0.04] -top-32 -right-32"
          style={{ background: 'radial-gradient(circle, #3B82F6, transparent 70%)' }}
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute w-[300px] h-[300px] rounded-full opacity-[0.03] bottom-32 -left-20"
          style={{ background: 'radial-gradient(circle, #8B5CF6, transparent 70%)' }}
          animate={{ scale: [1, 0.9, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
        <FitnessAmbient />
      </div>

      {/* Top bar */}
      <header className="relative z-10 glass border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
            <Activity size={14} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm">Evolve</span>
        </div>
        <p className="text-gray-500 text-xs">
          {new Date().toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
        </p>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20 relative z-10">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="max-w-lg mx-auto px-4 py-5"
        >
          <Outlet />
        </motion.div>
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 glass border-t border-white/5 z-50">
        <div className="max-w-lg mx-auto flex justify-around py-2 px-2">
          {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
            const active = location.pathname === path ||
              (path !== '/' && location.pathname.startsWith(path));
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                className="relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all"
              >
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-amber-500/10 rounded-xl"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon
                  size={20}
                  strokeWidth={active ? 2.2 : 1.5}
                  className={active ? 'text-amber-400 relative z-10' : 'text-gray-500 relative z-10'}
                />
                <span className={`text-xs font-medium relative z-10 ${active ? 'text-amber-400' : 'text-gray-500'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
