import { memo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

/* ── Rotating Dumbbell (Workout) ─────────────────────────────── */
function RotatingDumbbell() {
  return (
    <motion.svg
      className="absolute bottom-32 right-4 w-52 h-52"
      viewBox="0 0 120 40"
      fill="none"
      animate={{ rotate: 360 }}
      transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
    >
      <rect x="0" y="5" width="18" height="30" rx="4" stroke="rgba(59,130,246,0.15)" strokeWidth="1.5" />
      <rect x="18" y="14" width="84" height="12" rx="3" stroke="rgba(59,130,246,0.12)" strokeWidth="1.5" />
      <rect x="102" y="5" width="18" height="30" rx="4" stroke="rgba(59,130,246,0.15)" strokeWidth="1.5" />
      {/* Inner plate detail */}
      <rect x="3" y="10" width="12" height="20" rx="2" stroke="rgba(59,130,246,0.08)" strokeWidth="0.8" />
      <rect x="105" y="10" width="12" height="20" rx="2" stroke="rgba(59,130,246,0.08)" strokeWidth="0.8" />
    </motion.svg>
  );
}

/* ── Kettlebell Pendulum (Dashboard / Profile) ───────────────── */
function KettlebellPendulum() {
  return (
    <motion.svg
      className="absolute top-28 left-2 w-32 h-32"
      viewBox="0 0 60 80"
      fill="none"
      style={{ transformOrigin: '50% 15%' }}
      animate={{ rotate: [-15, 15, -15] }}
      transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
    >
      <circle cx="30" cy="55" r="20" stroke="rgba(245,158,11,0.12)" strokeWidth="1.5" />
      <path d="M18,38 Q18,14 30,14 Q42,14 42,38" stroke="rgba(245,158,11,0.12)" strokeWidth="1.5" fill="none" />
      {/* Weight marking */}
      <circle cx="30" cy="55" r="8" stroke="rgba(245,158,11,0.06)" strokeWidth="0.8" />
    </motion.svg>
  );
}

/* ── Heart Pulse Rings (Recovery) ────────────────────────────── */
function PulseRings() {
  return (
    <svg className="absolute top-1/3 right-2 w-56 h-56" viewBox="0 0 200 200" fill="none">
      {[0, 1.2, 2.4].map((delay, i) => (
        <motion.circle
          key={i}
          cx="100"
          cy="100"
          r="40"
          stroke="rgba(139,92,246,0.15)"
          strokeWidth="1.5"
          fill="none"
          animate={{ scale: [0.5, 1.8], opacity: [0.15, 0] }}
          transition={{ duration: 3.6, delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
      {/* Center dot */}
      <circle cx="100" cy="100" r="3" fill="rgba(139,92,246,0.1)" />
    </svg>
  );
}

/* ── Floating Leaf (Nutrition) ───────────────────────────────── */
function FloatingLeaf() {
  return (
    <motion.svg
      className="absolute top-20 right-4 w-28 h-28"
      viewBox="0 0 40 50"
      animate={{
        y: [0, -15, 0, 10, 0],
        x: [0, 8, 0, -8, 0],
        rotate: [-8, 8, -8],
      }}
      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
    >
      <path
        d="M20,5 Q35,15 30,35 Q25,48 20,50 Q15,48 10,35 Q5,15 20,5 Z"
        fill="rgba(16,185,129,0.08)"
        stroke="rgba(16,185,129,0.15)"
        strokeWidth="1"
      />
      <path d="M20,8 L20,46" stroke="rgba(16,185,129,0.12)" strokeWidth="0.8" fill="none" />
      <path d="M20,18 Q27,16 31,20" stroke="rgba(16,185,129,0.10)" strokeWidth="0.6" fill="none" />
      <path d="M20,26 Q13,24 10,28" stroke="rgba(16,185,129,0.10)" strokeWidth="0.6" fill="none" />
      <path d="M20,34 Q26,32 28,36" stroke="rgba(16,185,129,0.10)" strokeWidth="0.6" fill="none" />
    </motion.svg>
  );
}

/* ── Route → Elements map ────────────────────────────────────── */
const ROUTE_ELEMENTS = {
  '/':        KettlebellPendulum,
  '/workout': RotatingDumbbell,
  '/nutrition': FloatingLeaf,
  '/recovery': PulseRings,
  '/profile': KettlebellPendulum,
};

function FitnessAmbient() {
  const { pathname } = useLocation();
  const Element = ROUTE_ELEMENTS[pathname];
  if (!Element) return null;
  return (
    <div className="hidden sm:block">
      <Element />
    </div>
  );
}

export default memo(FitnessAmbient);
