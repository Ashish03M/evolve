import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView, useMotionValue, useTransform, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import {
  Dumbbell, Apple, Flame, Target, TrendingUp,
  ArrowRight, Heart, Search, Zap, Sparkles,
  Brain, Utensils, Clock, Check, Wind,
  Footprints, Waves, Bike, Salad, Moon, Timer
} from 'lucide-react';
import useAuthStore from '../store/authStore';

/* ─────────────────────────────────────────────
   Background — Ignite gradient mesh
   ───────────────────────────────────────────── */
function IgniteBackground() {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[#12110F]" />
      <motion.div
        className="absolute w-[900px] h-[900px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(232,134,12,0.07) 0%, rgba(232,134,12,0.02) 40%, transparent 65%)',
          top: '-25%', left: '-15%',
        }}
        animate={{ scale: [1, 1.08, 1], x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-[700px] h-[700px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(217,119,6,0.05) 0%, rgba(217,119,6,0.01) 45%, transparent 65%)',
          top: '15%', right: '-10%',
        }}
        animate={{ scale: [1, 1.12, 1], x: [0, -20, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(245,166,35,0.04) 0%, transparent 60%)',
          bottom: '-10%', left: '30%',
        }}
        animate={{ scale: [1, 1.06, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 opacity-[0.012]"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Reveal on scroll
   ───────────────────────────────────────────── */
function Reveal({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div ref={ref} initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}>
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Animated Counter
   ───────────────────────────────────────────── */
function AnimCount({ target, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const dur = 1800;
    const inc = target / (dur / 16);
    const id = setInterval(() => {
      start += inc;
      if (start >= target) { setVal(target); clearInterval(id); }
      else setVal(Math.floor(start));
    }, 16);
    return () => clearInterval(id);
  }, [inView, target]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ─────────────────────────────────────────────
   Word-by-word blur reveal
   ───────────────────────────────────────────── */
function BlurRevealText({ text, className = '', delay = 0, igniteWords = [] }) {
  const words = text.split(' ');
  return (
    <motion.span
      className={className}
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: 0.08, delayChildren: delay } },
      }}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          className={`inline-block mr-[0.3em] ${igniteWords.includes(word.replace(/[.,!]/g, '')) ? 'text-ignite' : ''}`}
          variants={{
            hidden: { opacity: 0, y: 20, filter: 'blur(12px)' },
            visible: {
              opacity: 1, y: 0, filter: 'blur(0px)',
              transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
            },
          }}
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
}

/* ─────────────────────────────────────────────
   Cursor spotlight effect
   ───────────────────────────────────────────── */
function CursorSpotlight() {
  const ref = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 150, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 150, damping: 20 });

  useEffect(() => {
    const handleMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      ref={ref}
      className="fixed inset-0 z-[1] pointer-events-none"
      style={{
        background: useTransform(
          [smoothX, smoothY],
          ([x, y]) => `radial-gradient(800px circle at ${x}px ${y}px, rgba(232,134,12,0.04), transparent 60%)`
        ),
      }}
    />
  );
}

/* ─────────────────────────────────────────────
   Iridescent gradient orb (NeedNap-inspired)
   ───────────────────────────────────────────── */
function IridescentOrb() {
  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] md:w-[700px] md:h-[700px] pointer-events-none">
      {/* Layer 1 — amber core */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(232,134,12,0.10) 0%, transparent 60%)' }}
        animate={{ scale: [1, 1.15, 1], rotate: [0, 30, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Layer 2 — gold ring */}
      <motion.div
        className="absolute inset-[15%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(245,166,35,0.08) 0%, transparent 55%)' }}
        animate={{ scale: [1.1, 0.95, 1.1], rotate: [0, -45, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Layer 3 — warm orange glow */}
      <motion.div
        className="absolute inset-[10%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(217,119,6,0.06) 0%, transparent 50%)' }}
        animate={{ scale: [0.9, 1.2, 0.9], rotate: [0, 60, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Layer 4 — purple accent (depth) */}
      <motion.div
        className="absolute inset-[25%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 50%)' }}
        animate={{ scale: [1.05, 0.85, 1.05] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Layer 5 — blue accent (coolness) */}
      <motion.div
        className="absolute inset-[30%] rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.03) 0%, transparent 45%)' }}
        animate={{ scale: [0.95, 1.1, 0.95], rotate: [0, -30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Outer pulsing ring */}
      <motion.div
        className="absolute inset-0 rounded-full border border-amber-500/[0.06]"
        animate={{ scale: [1, 1.05, 1], opacity: [0.06, 0.12, 0.06] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />
      {/* Inner pulsing ring */}
      <motion.div
        className="absolute inset-[20%] rounded-full border border-amber-500/[0.04]"
        animate={{ scale: [1.03, 0.97, 1.03], opacity: [0.04, 0.08, 0.04] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Corner bracket accents (WorldQuant-inspired)
   ───────────────────────────────────────────── */
function CornerBrackets({ color = 'rgba(232,134,12,0.3)', size = 12 }) {
  const bracket = (rotate) => (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none"
      className="transition-opacity duration-500"
      style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M0,12 L0,0 L12,0" stroke={color} strokeWidth="1.5" fill="none" />
    </svg>
  );
  return (
    <>
      <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{bracket(0)}</div>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{bracket(90)}</div>
      <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{bracket(180)}</div>
      <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">{bracket(270)}</div>
    </>
  );
}

/* ─────────────────────────────────────────────
   Falling equipment — dumbbells, plates, kettlebells
   fall, land, and fade out continuously
   ───────────────────────────────────────────── */
const EQUIPMENT_ITEMS = [
  // Dumbbell (side view)
  (o) => (
    <svg width="48" height="22" viewBox="0 0 48 22" fill="none" style={{ opacity: o }}>
      <rect x="0" y="2" width="8" height="18" rx="2.5" stroke="rgba(232,134,12,0.18)" strokeWidth="1.2" />
      <rect x="8" y="7" width="32" height="8" rx="4" stroke="rgba(232,134,12,0.12)" strokeWidth="1" />
      <rect x="40" y="2" width="8" height="18" rx="2.5" stroke="rgba(232,134,12,0.18)" strokeWidth="1.2" />
    </svg>
  ),
  // Weight plate (front view)
  (o) => (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" style={{ opacity: o }}>
      <circle cx="18" cy="18" r="16" stroke="rgba(232,134,12,0.16)" strokeWidth="1.2" />
      <circle cx="18" cy="18" r="10" stroke="rgba(232,134,12,0.10)" strokeWidth="0.8" />
      <circle cx="18" cy="18" r="4" stroke="rgba(232,134,12,0.14)" strokeWidth="1" />
    </svg>
  ),
  // Kettlebell
  (o) => (
    <svg width="28" height="38" viewBox="0 0 28 38" fill="none" style={{ opacity: o }}>
      <circle cx="14" cy="26" r="11" stroke="rgba(232,134,12,0.16)" strokeWidth="1.2" />
      <path d="M8,18 Q8,6 14,6 Q20,6 20,18" stroke="rgba(232,134,12,0.14)" strokeWidth="1.2" fill="none" />
    </svg>
  ),
  // Barbell plate (thin, side view)
  (o) => (
    <svg width="12" height="32" viewBox="0 0 12 32" fill="none" style={{ opacity: o }}>
      <rect x="1" y="0" width="10" height="32" rx="3" stroke="rgba(232,134,12,0.15)" strokeWidth="1" />
      <line x1="6" y1="6" x2="6" y2="26" stroke="rgba(232,134,12,0.08)" strokeWidth="0.6" />
    </svg>
  ),
  // Small dumbbell (compact)
  (o) => (
    <svg width="32" height="16" viewBox="0 0 32 16" fill="none" style={{ opacity: o }}>
      <rect x="0" y="1" width="6" height="14" rx="2" stroke="rgba(232,134,12,0.16)" strokeWidth="1" />
      <rect x="6" y="5" width="20" height="6" rx="3" stroke="rgba(232,134,12,0.10)" strokeWidth="0.8" />
      <rect x="26" y="1" width="6" height="14" rx="2" stroke="rgba(232,134,12,0.16)" strokeWidth="1" />
    </svg>
  ),
];

function FallingEquipment() {
  // Generate a set of falling items with random properties
  const items = useRef(
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      equipIdx: i % EQUIPMENT_ITEMS.length,
      left: 5 + Math.random() * 90,           // random x position %
      delay: i * 1.1 + Math.random() * 2,     // staggered start
      duration: 4 + Math.random() * 3,         // 4-7s fall time
      rotation: -30 + Math.random() * 60,      // tumble angle
      scale: 0.6 + Math.random() * 0.6,        // size variation
    }))
  ).current;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {items.map((item) => (
        <motion.div
          key={item.id}
          className="absolute"
          style={{
            left: `${item.left}%`,
            top: -60,
            scale: item.scale,
          }}
          animate={{
            y: ['0vh', '105vh'],
            rotate: [0, item.rotation],
            opacity: [0, 0.9, 0.9, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: [0.25, 0.1, 0.25, 1],
            times: [0, 0.1, 0.75, 1],
          }}
        >
          {EQUIPMENT_ITEMS[item.equipIdx](1)}
        </motion.div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Activity Marquee — scrolling fitness ticker
   ───────────────────────────────────────────── */
function ActivityMarquee({ reverse = false }) {
  const row1 = [
    { icon: Dumbbell, label: 'Strength' },
    { icon: Footprints, label: 'Running' },
    { icon: Wind, label: 'Yoga' },
    { icon: Salad, label: 'Meal Prep' },
    { icon: Bike, label: 'Cycling' },
    { icon: Moon, label: 'Recovery' },
    { icon: Waves, label: 'Swimming' },
    { icon: Flame, label: 'HIIT' },
    { icon: Target, label: 'CrossFit' },
    { icon: Timer, label: 'Marathon' },
    { icon: Apple, label: 'Nutrition' },
    { icon: Heart, label: 'Cardio' },
  ];
  const row2 = [
    { icon: TrendingUp, label: 'Progress' },
    { icon: Brain, label: 'Mental' },
    { icon: Zap, label: 'Power' },
    { icon: Utensils, label: 'Clean Eating' },
    { icon: Dumbbell, label: 'Bodyweight' },
    { icon: Heart, label: 'Wellness' },
    { icon: Flame, label: 'Fat Burn' },
    { icon: Target, label: 'Goals' },
    { icon: Wind, label: 'Stretching' },
    { icon: Footprints, label: 'Walking' },
    { icon: Waves, label: 'Endurance' },
    { icon: Moon, label: 'Sleep' },
  ];

  const MarqueeRow = ({ items, dur, rev }) => (
    <div className="overflow-hidden relative">
      <div className="absolute left-0 top-0 bottom-0 w-16 z-10" style={{ background: 'linear-gradient(to right, #12110F, transparent)' }} />
      <div className="absolute right-0 top-0 bottom-0 w-16 z-10" style={{ background: 'linear-gradient(to left, #12110F, transparent)' }} />
      <motion.div
        className="flex gap-3 w-max"
        animate={{ x: rev ? ['0%', '-50%'] : ['-50%', '0%'] }}
        transition={{ duration: dur, repeat: Infinity, ease: 'linear' }}
      >
        {[...items, ...items].map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/[0.04] bg-white/[0.02] backdrop-blur-sm flex-shrink-0">
            <item.icon size={13} className="text-amber-400/50" />
            <span className="text-gray-500 text-xs font-medium whitespace-nowrap">{item.label}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );

  return (
    <div className={`relative z-10 py-8 space-y-3 ${reverse ? '-rotate-[0.5deg]' : 'rotate-[0.5deg]'}`}>
      <MarqueeRow items={row1} dur={40} rev={false} />
      <MarqueeRow items={row2} dur={35} rev={true} />
    </div>
  );
}

/* ─────────────────────────────────────────────
   Fitness Scene — animated SVG illustration
   ───────────────────────────────────────────── */
function FitnessScene() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  const floatingIcons = [
    { Icon: Dumbbell, x: '10%', y: '20%', delay: 0, dur: 6 },
    { Icon: Apple, x: '85%', y: '15%', delay: 0.5, dur: 7 },
    { Icon: Heart, x: '25%', y: '70%', delay: 1, dur: 5.5 },
    { Icon: Brain, x: '75%', y: '65%', delay: 1.5, dur: 6.5 },
    { Icon: Flame, x: '50%', y: '10%', delay: 0.3, dur: 5 },
    { Icon: Zap, x: '90%', y: '50%', delay: 0.8, dur: 7.5 },
    { Icon: TrendingUp, x: '5%', y: '50%', delay: 1.2, dur: 6 },
    { Icon: Target, x: '60%', y: '80%', delay: 0.6, dur: 5.5 },
  ];

  return (
    <div ref={ref} className="relative z-10 h-[200px] md:h-[240px] overflow-hidden">
      {/* Heartbeat line */}
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1200 200">
        <motion.path
          d="M0,100 L200,100 L230,100 L250,40 L270,160 L290,60 L310,140 L330,80 L350,100 L500,100 L530,100 L550,30 L570,170 L590,50 L610,150 L630,70 L650,100 L800,100 L830,100 L850,45 L870,155 L890,55 L910,145 L930,75 L950,100 L1200,100"
          fill="none"
          stroke="url(#heartGrad)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={inView ? { pathLength: 1, opacity: 1 } : {}}
          transition={{ duration: 3, ease: 'easeInOut' }}
        />
        {/* Glow version */}
        <motion.path
          d="M0,100 L200,100 L230,100 L250,40 L270,160 L290,60 L310,140 L330,80 L350,100 L500,100 L530,100 L550,30 L570,170 L590,50 L610,150 L630,70 L650,100 L800,100 L830,100 L850,45 L870,155 L890,55 L910,145 L930,75 L950,100 L1200,100"
          fill="none"
          stroke="url(#heartGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.15"
          filter="blur(4px)"
          initial={{ pathLength: 0 }}
          animate={inView ? { pathLength: 1 } : {}}
          transition={{ duration: 3, ease: 'easeInOut' }}
        />
        <defs>
          <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E8860C" stopOpacity="0.2" />
            <stop offset="30%" stopColor="#E8860C" stopOpacity="0.8" />
            <stop offset="50%" stopColor="#F5A623" stopOpacity="1" />
            <stop offset="70%" stopColor="#D97706" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#D97706" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* Central decorative ring */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <svg width="140" height="140" viewBox="0 0 140 140" className="-rotate-90">
          <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,255,255,0.02)" strokeWidth="2" />
          <motion.circle
            cx="70" cy="70" r="60" fill="none" stroke="url(#ringGrad)" strokeWidth="2.5" strokeLinecap="round"
            strokeDasharray={377}
            initial={{ strokeDashoffset: 377 }}
            animate={inView ? { strokeDashoffset: 100 } : {}}
            transition={{ duration: 2.5, delay: 0.5, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E8860C" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Floating icons */}
      {floatingIcons.map(({ Icon, x, y, delay, dur }, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: x, top: y }}
          animate={{
            y: [0, -12, 0, 8, 0],
            x: [0, 6, 0, -6, 0],
            rotate: [0, 5, 0, -5, 0],
          }}
          transition={{
            duration: dur,
            delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center justify-center backdrop-blur-sm">
            <Icon size={16} className="text-amber-400/40" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Live Metrics — animated stats bar
   ───────────────────────────────────────────── */
function LiveMetrics() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [counts, setCounts] = useState([0, 0, 0, 0]);

  const metrics = [
    { icon: Flame, label: 'workouts today', target: 2847, color: '#E8860C' },
    { icon: Apple, label: 'meals logged', target: 14291, color: '#F5A623' },
    { icon: Dumbbell, label: 'PRs this week', target: 892, color: '#D97706' },
    { icon: Zap, label: 'active users', target: 5102, color: '#E8860C' },
  ];

  useEffect(() => {
    if (!inView) return;
    const dur = 2500;
    const startTime = Date.now();
    const id = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / dur, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCounts(metrics.map(m => Math.floor(m.target * eased)));
      if (progress >= 1) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [inView]);

  return (
    <div ref={ref} className="relative z-10 py-6">
      <div className="max-w-6xl mx-auto px-6">
        <div className="rounded-2xl border border-white/[0.04] overflow-hidden"
          style={{ background: 'rgba(22,20,18,0.6)', backdropFilter: 'blur(12px)' }}>
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/[0.04]">
            {metrics.map((m, i) => (
              <div key={m.label} className="flex items-center gap-3 px-5 py-4 relative overflow-hidden group">
                {/* Pulse glow */}
                <motion.div
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full"
                  style={{ background: m.color }}
                  animate={{ opacity: [0.3, 0.8, 0.3], scale: [1, 1.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                />
                <m.icon size={16} style={{ color: m.color }} className="opacity-60 flex-shrink-0 ml-3" />
                <div className="min-w-0">
                  <p className="text-white font-bold text-sm tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                    {counts[i].toLocaleString()}
                  </p>
                  <p className="text-gray-600 text-[10px] truncate">{m.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Floating Elements — decorative drifting icons
   ───────────────────────────────────────────── */
function FloatingElements() {
  const items = [
    { Icon: Dumbbell, left: '5%', top: '15%', dur: 8, delay: 0 },
    { Icon: Apple, left: '90%', top: '25%', dur: 9, delay: 1 },
    { Icon: Heart, left: '12%', top: '75%', dur: 7, delay: 0.5 },
    { Icon: Zap, left: '85%', top: '70%', dur: 10, delay: 1.5 },
    { Icon: Flame, left: '50%', top: '5%', dur: 8.5, delay: 0.8 },
  ];
  return (
    <>
      {items.map(({ Icon, left, top, dur, delay }, i) => (
        <motion.div
          key={i}
          className="absolute pointer-events-none"
          style={{ left, top }}
          animate={{
            y: [0, -20, 0, 15, 0],
            x: [0, 10, 0, -10, 0],
            rotate: [0, 8, 0, -8, 0],
          }}
          transition={{ duration: dur, delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon size={20} className="text-amber-400/[0.07]" />
        </motion.div>
      ))}
    </>
  );
}

/* ─────────────────────────────────────────────
   Interactive Phone Mockup
   ───────────────────────────────────────────── */
function PhoneMockup() {
  const [screen, setScreen] = useState(0);

  const screens = [
    // Dashboard
    <div key="dash" className="p-4 space-y-3">
      <div className="flex justify-between items-center">
        <div><p className="text-[9px] text-gray-600">Today's Focus</p><p className="text-xs font-semibold text-white">Push Day</p></div>
        <div className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 text-[8px] font-medium">3 exercises</div>
      </div>
      <div className="flex justify-center py-3">
        <div className="relative w-28 h-28">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="7" />
            <motion.circle cx="50" cy="50" r="42" fill="none" stroke="url(#igcg)" strokeWidth="7" strokeLinecap="round"
              strokeDasharray={264} initial={{ strokeDashoffset: 264 }} animate={{ strokeDashoffset: 90 }}
              transition={{ duration: 2, delay: 0.3, ease: 'easeOut' }} />
            <defs><linearGradient id="igcg" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E8860C" /><stop offset="100%" stopColor="#D97706" />
            </linearGradient></defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-white">1,420</span>
            <span className="text-[7px] text-gray-600">of 2,200 cal</span>
          </div>
        </div>
      </div>
      {[{ l: 'Protein', v: 72, m: 140, c: '#E8860C' }, { l: 'Carbs', v: 180, m: 275, c: '#F5A623' }, { l: 'Fat', v: 45, m: 60, c: '#D97706' }].map((b, i) => (
        <div key={b.l}>
          <div className="flex justify-between text-[8px] mb-0.5"><span className="text-gray-500">{b.l}</span><span className="text-gray-600">{b.v}g/{b.m}g</span></div>
          <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden">
            <motion.div className="h-full rounded-full" style={{ background: b.c }}
              initial={{ width: 0 }} animate={{ width: `${(b.v / b.m) * 100}%` }}
              transition={{ duration: 1.2, delay: 0.6 + i * 0.15 }} />
          </div>
        </div>
      ))}
      <div className="flex items-center gap-1.5 pt-1">
        <Flame size={10} className="text-amber-400" />
        <span className="text-amber-400 text-[9px] font-semibold">12 day streak</span>
      </div>
    </div>,
    // Chat
    <div key="chat" className="p-4 space-y-2">
      <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
        className="ml-auto rounded-2xl rounded-br-sm px-3 py-2 max-w-[78%]"
        style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
        <p className="text-[9px] text-white">I slept only 5 hours, should I train legs today?</p>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }} className="space-y-1">
        <span className="text-[7px] text-amber-400 font-medium">Recovery</span>
        <div className="bg-white/[0.03] border-l-2 border-amber-500/60 rounded-xl rounded-bl-sm px-3 py-2 max-w-[85%]">
          <p className="text-[9px] text-gray-300">Your fatigue score is <span className="text-amber-400 font-semibold">55/100</span>. With low sleep, I'd suggest a <span className="text-amber-400 font-semibold">lighter session</span> — reduce volume by 25%.</p>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.3 }} className="space-y-1">
        <span className="text-[7px] text-amber-400 font-medium">Workout</span>
        <div className="bg-white/[0.03] border-l-2 border-amber-500/60 rounded-xl rounded-bl-sm px-3 py-2 max-w-[85%]">
          <p className="text-[9px] text-gray-300">Here's an adjusted leg day:</p>
          <div className="mt-1 space-y-0.5 text-[8px] text-gray-500">
            <p>• Squat — 3x8 (down from 4x8)</p>
            <p>• Leg Press — 3x10</p>
            <p>• Leg Curl — 2x12</p>
          </div>
        </div>
      </motion.div>
    </div>,
    // Nutrition
    <div key="nutr" className="p-4 space-y-2.5">
      <div className="flex items-center gap-2 bg-white/[0.03] rounded-lg px-2.5 py-1.5">
        <Search size={10} className="text-gray-600" />
        <span className="text-[9px] text-gray-500">paneer tikka</span>
      </div>
      {[
        { n: 'Paneer Tikka', h: 'पनीर टिक्का', cal: 200, p: '14g', s: '6 pieces (150g)' },
        { n: 'Palak Paneer', h: 'पालक पनीर', cal: 170, p: '10g', s: '1 bowl (200g)' },
        { n: 'Paneer Bhurji', h: 'पनीर भुर्जी', cal: 220, p: '15g', s: '1 serving (150g)' },
      ].map((f, i) => (
        <motion.div key={f.n} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.15 }}
          className="bg-white/[0.02] rounded-lg p-2.5 border border-white/[0.03]">
          <div className="flex justify-between">
            <div>
              <p className="text-[10px] text-white font-medium">{f.n}</p>
              <p className="text-[7px] text-gray-600 italic">{f.h}</p>
              <p className="text-[7px] text-gray-700 mt-0.5">{f.s}</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold text-amber-400">{f.cal} cal</p>
              <p className="text-[7px] text-gray-600">{f.p} protein</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>,
  ];

  useEffect(() => {
    const t = setInterval(() => setScreen(s => (s + 1) % screens.length), 5000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative">
      <div className="absolute -inset-16 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(232,134,12,0.08) 0%, rgba(217,119,6,0.04) 50%, transparent 70%)' }} />
      <div className="relative w-[260px] h-[520px] rounded-[36px] border border-white/[0.08] overflow-hidden"
        style={{ background: 'linear-gradient(160deg, rgba(18,17,15,0.97), rgba(12,11,10,0.99))' }}>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-b-xl z-20" />
        <div className="flex justify-between items-center px-5 pt-7 pb-1 relative z-10">
          <span className="text-[7px] text-gray-600 font-medium">9:41</span>
          <div className="flex gap-0.5 items-center"><div className="w-2.5 h-1.5 rounded-sm border border-gray-700" /><div className="w-0.5 h-1 rounded-r bg-gray-700" /></div>
        </div>
        <div className="relative h-[430px] overflow-hidden">
          {screens.map((s, i) => (
            <motion.div key={i} initial={false}
              animate={{ opacity: i === screen ? 1 : 0, scale: i === screen ? 1 : 0.96 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0" style={{ pointerEvents: i === screen ? 'auto' : 'none' }}>
              {s}
            </motion.div>
          ))}
        </div>
        <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-1.5 py-3 z-10">
          {screens.map((_, i) => (
            <button key={i} onClick={() => setScreen(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === screen ? 'w-5 bg-gradient-to-r from-amber-500 to-amber-600' : 'w-1.5 bg-white/10'}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Adaptation Showcase
   ───────────────────────────────────────────── */
function AdaptationShowcase() {
  const features = [
    {
      icon: Utensils,
      title: 'Adapts to your food',
      desc: 'Log what you actually eat — home-cooked meals, street food, or restaurant dishes. We know the macros so you don\'t have to guess.',
      visual: (
        <div className="mt-4 space-y-1.5">
          {[
            { n: 'Dal Chawal', cal: 310, p: '10g' },
            { n: 'Grilled Chicken Wrap', cal: 280, p: '26g' },
            { n: 'Açaí Bowl', cal: 340, p: '6g' },
          ].map((f, i) => (
            <motion.div key={f.n} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.1 }}
              className="flex items-center justify-between bg-white/[0.02] rounded-lg px-3 py-2 hover:bg-white/[0.04] transition-colors">
              <span className="text-xs text-gray-400">{f.n}</span>
              <div className="flex items-center gap-3 text-[10px]">
                <span className="text-amber-400/80">{f.cal} cal</span>
                <span className="text-gray-600">{f.p}</span>
              </div>
            </motion.div>
          ))}
        </div>
      ),
    },
    {
      icon: Dumbbell,
      title: 'Adapts to your equipment',
      desc: 'Full gym, home setup, or just a pair of dumbbells — your workout plan adjusts to what you have access to.',
      visual: (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {['Full Gym', 'Home Setup', 'Dumbbells Only', 'Bodyweight', 'Resistance Bands'].map((d, i) => (
            <motion.span key={d} initial={{ scale: 0 }} whileInView={{ scale: 1 }}
              viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.06, type: 'spring' }}
              className="px-2.5 py-1 rounded-lg bg-amber-500/[0.08] text-amber-400/70 text-[10px] font-medium">{d}</motion.span>
          ))}
        </div>
      ),
    },
    {
      icon: TrendingUp,
      title: 'Adapts to your progress',
      desc: 'Plateaued? Sleeping badly? Crushed your PRs? Evolve adjusts intensity, volume, and recovery every week.',
      visual: (
        <div className="mt-4 flex items-end gap-1 h-12">
          {[35, 45, 40, 55, 50, 65, 60, 75, 70, 85, 80, 90].map((h, i) => (
            <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }}
              viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.04, duration: 0.5, ease: 'easeOut' }}
              className="flex-1 rounded-t"
              style={{ background: `linear-gradient(to top, rgba(232,134,12,${0.15 + i * 0.06}), rgba(245,166,35,${0.3 + i * 0.05}))` }}
            />
          ))}
        </div>
      ),
    },
    {
      icon: Clock,
      title: 'Adapts to your schedule',
      desc: 'Only have 30 minutes? Training at 6am? Your plan reshapes around your real life, not an ideal one.',
      visual: (
        <div className="mt-4 flex items-center gap-3">
          {[
            { t: '30 min', l: 'Quick' },
            { t: '45 min', l: 'Standard' },
            { t: '60 min', l: 'Full' },
          ].map((s, i) => (
            <motion.div key={s.t} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.1 }}
              className={`flex-1 text-center py-2.5 rounded-xl border transition-all ${i === 0 ? 'border-amber-500/30 bg-amber-500/[0.06]' : 'border-white/[0.04] bg-white/[0.02]'}`}>
              <p className={`text-sm font-semibold ${i === 0 ? 'text-amber-400' : 'text-gray-400'}`}>{s.t}</p>
              <p className="text-[9px] text-gray-600 mt-0.5">{s.l}</p>
            </motion.div>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 px-2">
      {features.map((f, i) => (
        <Reveal key={f.title} delay={i * 0.08}>
          <div className="h-full rounded-2xl border border-white/[0.04] p-6 relative overflow-hidden group hover:border-amber-500/15 transition-all duration-500"
            style={{ background: 'linear-gradient(145deg, rgba(232,134,12,0.02), rgba(18,17,15,0.97))' }}>
            <CornerBrackets />
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/[0.03] rounded-full blur-3xl group-hover:bg-amber-500/[0.06] transition-all duration-700" />
            <div className="relative">
              <f.icon size={18} className="text-amber-400/80 mb-3" />
              <h3 className="text-white font-semibold text-base mb-1.5" style={{ fontFamily: 'var(--font-display)' }}>{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              {f.visual}
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Holistic Pillars
   ───────────────────────────────────────────── */
function HolisticPillars() {
  const pillars = [
    { icon: Dumbbell, title: 'Workout', desc: 'Smart plans that progress with you. Every rep tracked, every PR celebrated.', color: '#3B82F6' },
    { icon: Apple, title: 'Nutrition', desc: 'Track real food with real portions. Macros calculated, meals suggested.', color: '#10B981' },
    { icon: Heart, title: 'Recovery', desc: 'Sleep, stress, fatigue — all factored in. Rest is where growth happens.', color: '#8B5CF6' },
    { icon: Brain, title: 'Mental', desc: 'Consistency coaching, habit tracking, and the motivation to show up daily.', color: '#F59E0B' },
  ];

  return (
    <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
      {pillars.map((p, i) => (
        <Reveal key={p.title} delay={i * 0.08}>
          <div className="rounded-2xl border border-white/[0.04] p-5 text-center group hover:border-white/[0.08] transition-all duration-500 relative overflow-hidden"
            style={{ background: 'linear-gradient(160deg, rgba(22,20,18,0.8), rgba(14,13,12,0.95))' }}>
            <CornerBrackets color={`${p.color}60`} />
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"
              style={{ background: `radial-gradient(circle at center, ${p.color}08, transparent 70%)` }} />
            <div className="relative">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mx-auto mb-3"
                style={{ background: `${p.color}12` }}>
                <p.icon size={20} style={{ color: p.color, opacity: 0.8 }} />
              </div>
              <h3 className="text-white font-semibold text-sm mb-1" style={{ fontFamily: 'var(--font-display)' }}>{p.title}</h3>
              <p className="text-gray-600 text-xs leading-relaxed">{p.desc}</p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Journey Steps
   ───────────────────────────────────────────── */
function JourneySteps() {
  const steps = [
    { num: '01', title: 'Tell us about you', desc: 'Your goals, food preferences, equipment. 2 minutes — no quizzes, no spam.', icon: Target, color: '#E8860C' },
    { num: '02', title: 'Get your plan', desc: 'Workouts, nutrition, recovery — built around your life, not a template.', icon: Zap, color: '#F5A623' },
    { num: '03', title: 'Show up and evolve', desc: 'Every session makes your plan smarter. The more you use it, the better it adapts.', icon: TrendingUp, color: '#D97706' },
  ];

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
      {steps.map((s, i) => (
        <Reveal key={s.num} delay={i * 0.12}>
          <div className="text-center md:text-left">
            <div className="flex items-center gap-3 mb-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${s.color}10` }}>
                <s.icon size={18} style={{ color: s.color, opacity: 0.8 }} />
              </div>
              <span className="text-[10px] text-gray-700 font-mono font-bold">{s.num}</span>
            </div>
            <h3 className="text-white font-semibold mb-1.5" style={{ fontFamily: 'var(--font-display)' }}>{s.title}</h3>
            <p className="text-gray-600 text-sm leading-relaxed">{s.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Pricing Preview
   ───────────────────────────────────────────── */
function PricingPreview({ onCta }) {
  return (
    <div className="max-w-lg mx-auto">
      <Reveal>
        <div className="rounded-2xl border border-white/[0.06] p-8 relative overflow-hidden"
          style={{ background: 'linear-gradient(160deg, rgba(26,24,22,0.85), rgba(18,17,15,0.95))' }}>
          <div className="absolute top-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(232,134,12,0.3), transparent)' }} />

          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              <span className="text-amber-400 text-xs font-medium">7-day free trial</span>
            </div>
          </div>

          <h3 className="text-center text-xl font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            Try Evolve free for 7 days
          </h3>
          <p className="text-center text-gray-500 text-sm mb-6">
            Full access to everything. No credit card required to start.
          </p>

          <div className="space-y-2.5 mb-8">
            {[
              'Personalized workout plans',
              'Nutrition tracking with local foods',
              'Recovery & fatigue insights',
              'Adaptive plans that evolve with you',
              'Chat with your fitness coaches',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <div className="w-4 h-4 rounded-full bg-amber-500/15 flex items-center justify-center flex-shrink-0">
                  <Check size={9} className="text-amber-400" />
                </div>
                <span className="text-gray-400 text-sm">{item}</span>
              </div>
            ))}
          </div>

          <button onClick={onCta}
            className="w-full py-3.5 rounded-xl text-white font-semibold transition-all hover:-translate-y-px flex items-center justify-center gap-2"
            style={{
              background: 'linear-gradient(135deg, #E8860C, #D97706)',
              boxShadow: '0 4px 20px rgba(232,134,12,0.25)',
            }}>
            Start Free Trial <ArrowRight size={15} />
          </button>

          <p className="text-center text-gray-700 text-xs mt-3">
            Then from $9/month. Cancel anytime.
          </p>

          <div className="mt-6 pt-5 border-t border-white/[0.04]">
            <p className="text-gray-600 text-xs text-center">
              A personal trainer costs <span className="text-gray-400">$200+/month</span>.
              <br />Evolve gives you the same personalization for <span className="text-amber-400 font-medium">a fraction of the price</span>.
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ─────────────────────────────────────────────
   MAIN LANDING
   ───────────────────────────────────────────── */
export default function Landing() {
  const navigate = useNavigate();
  const token = useAuthStore((s) => s.token);
  if (token) { navigate('/', { replace: true }); return null; }

  const handleCta = () => navigate('/login');

  // Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    return () => lenis.destroy();
  }, []);

  return (
    <div className="min-h-dvh relative overflow-x-hidden">
      <IgniteBackground />
      <CursorSpotlight />

      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50">
        <div className="absolute inset-0 bg-[#12110F]/70 backdrop-blur-xl border-b border-white/[0.03]" />
        <div className="relative mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
              <Zap size={14} className="text-white" />
            </div>
            <span className="text-white font-bold tracking-tight text-lg" style={{ fontFamily: 'var(--font-display)' }}>Evolve</span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={handleCta}
              className="text-gray-400 hover:text-white text-sm font-medium transition-colors px-3 py-2 hidden sm:block">Log in</button>
            <button onClick={handleCta}
              className="text-sm font-semibold px-6 py-2.5 rounded-full text-white transition-all hover:shadow-lg hover:shadow-amber-500/20 hover:-translate-y-px"
              style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
              Start Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative z-10 pt-28 md:pt-40 pb-8 px-4 sm:px-6">
        {/* Background effects */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <IridescentOrb />
          <FallingEquipment />
        </div>

        <div className="w-full max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-16 lg:gap-24">
          <div className="flex-1 text-center md:text-left max-w-xl md:max-w-none">
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-500/15 bg-amber-500/[0.05] mb-6">
              <Sparkles size={12} className="text-amber-400" />
              <span className="text-amber-400/90 text-xs font-medium">It evolves with you. It evolves you.</span>
            </motion.div>

            <h1 className="text-4xl sm:text-5xl md:text-[3.8rem] font-extrabold text-white leading-[1.08] tracking-tight mb-6"
              style={{ fontFamily: 'var(--font-display)' }}>
              <BlurRevealText text="Fitness that fits your life." delay={0.2} />
              <br />
              <BlurRevealText
                text="And evolves with you."
                delay={0.7}
                igniteWords={['And', 'evolves', 'with', 'you.']}
              />
            </h1>

            <motion.p initial={{ opacity: 0, y: 25, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.7, delay: 1.2, ease: [0.25, 0.1, 0.25, 1] }}
              className="text-gray-400 text-base md:text-lg max-w-md mx-auto md:mx-0 leading-relaxed mb-8">
              Evolve builds your workout, nutrition, and recovery plan around your food, your equipment, your schedule — then adapts as you progress.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.5 }}
              className="flex flex-col sm:flex-row items-center gap-3 justify-center md:justify-start">
              {/* Animated gradient border CTA */}
              <div className="relative group">
                <motion.div
                  className="absolute -inset-[2px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: 'conic-gradient(from 0deg, #E8860C, #F5A623, #D97706, #E8860C)' }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                />
                <button onClick={handleCta}
                  className="relative font-semibold px-8 py-3.5 rounded-full transition-all flex items-center gap-2 text-white hover:-translate-y-px"
                  style={{
                    background: 'linear-gradient(135deg, #E8860C, #D97706)',
                    boxShadow: '0 4px 24px rgba(232,134,12,0.3)',
                  }}>
                  Start Free Trial <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
              <span className="text-gray-600 text-sm">7 days free. No credit card needed.</span>
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}
              className="flex items-center gap-8 mt-14 justify-center md:justify-start">
              {[{ v: '500+', l: 'Foods' }, { v: '4', l: 'Pillars' }, { v: '2 min', l: 'Setup' }].map(s => (
                <div key={s.l}>
                  <p className="text-white/80 font-bold text-lg" style={{ fontFamily: 'var(--font-display)' }}>{s.v}</p>
                  <p className="text-gray-700 text-[10px]">{s.l}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 30, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
            className="flex-shrink-0 mx-auto md:mx-0">
            <PhoneMockup />
          </motion.div>
        </div>
      </section>

      {/* ── Activity Marquee 1 ── */}
      <ActivityMarquee />

      {/* ── Holistic Pillars ── */}
      <section className="relative z-10 py-12 px-6">
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-700 font-medium mb-2">One platform</p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Everything your body needs. <span className="text-ignite">Connected.</span>
          </h2>
          <p className="text-center text-gray-500 text-sm max-w-lg mx-auto mb-10">
            Most apps do one thing. Evolve connects your workouts, nutrition, recovery, and habits into one adaptive system.
          </p>
        </Reveal>
        <HolisticPillars />
      </section>

      {/* ── Fitness Scene ── */}
      <FitnessScene />

      {/* ── Adaptation Showcase ── */}
      <section className="relative z-10 py-12 px-6">
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-700 font-medium mb-2">Smart adaptation</p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Plans that change <span className="text-ignite">as you do.</span>
          </h2>
          <p className="text-center text-gray-500 text-sm max-w-lg mx-auto mb-10">
            No rigid templates. Evolve learns your preferences, your constraints, and your progress — then adjusts automatically.
          </p>
        </Reveal>
        <AdaptationShowcase />
      </section>

      {/* ── Tagline Strip ── */}
      <Reveal>
        <div className="relative z-10 py-10 text-center">
          <p className="text-2xl md:text-3xl font-bold text-white/[0.06] uppercase tracking-[0.2em]" style={{ fontFamily: 'var(--font-display)' }}>
            Every rep &nbsp;·&nbsp; Every meal &nbsp;·&nbsp; Every day
          </p>
        </div>
      </Reveal>

      {/* ── Activity Marquee 2 ── */}
      <ActivityMarquee reverse />

      {/* ── How It Works ── */}
      <section className="relative z-10 py-12 px-6">
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-700 font-medium mb-2">Get started</p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-white mb-10" style={{ fontFamily: 'var(--font-display)' }}>
            Simple to start. <span className="text-gray-500">Grows with you.</span>
          </h2>
        </Reveal>
        <JourneySteps />
      </section>

      {/* ── Live Metrics ── */}
      <LiveMetrics />

      {/* ── Stats + Founder + Philosophy (merged) ── */}
      <section className="relative z-10 py-12 px-6">
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-700 font-medium mb-2">By the numbers</p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-white mb-10" style={{ fontFamily: 'var(--font-display)' }}>
            What makes Evolve <span className="text-ignite">different.</span>
          </h2>
        </Reveal>

        {/* Stat tiles */}
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 px-2">
          {[
            { val: 500, suffix: '+', label: 'Foods tracked', desc: 'with local names & real portions' },
            { val: 57, suffix: '', label: 'Exercises', desc: 'across all equipment types' },
            { val: 4, suffix: '', label: 'Pillars', desc: 'workout, nutrition, recovery & mental' },
            { val: 2, suffix: ' min', label: 'To get started', desc: 'onboard and get your first plan' },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="rounded-2xl border border-white/[0.06] p-5 text-center group hover:border-amber-500/15 transition-all duration-500"
                style={{ background: 'linear-gradient(160deg, rgba(22,20,18,0.8), rgba(14,13,12,0.95))' }}>
                <p className="text-2xl font-bold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                  <AnimCount target={s.val} suffix={s.suffix} />
                </p>
                <p className="text-gray-500 text-xs mt-1 font-medium">{s.label}</p>
                <p className="text-gray-700 text-[10px] mt-0.5">{s.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Founder's manifesto */}
        <div className="mt-12">
          <Reveal delay={0.15}>
            <div className="max-w-2xl mx-auto rounded-2xl border border-white/[0.06] relative overflow-hidden"
              style={{ background: 'linear-gradient(160deg, rgba(26,24,22,0.8), rgba(18,17,15,0.95))' }}>
              <div className="absolute top-0 left-0 w-full h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(232,134,12,0.3), transparent)' }} />

              {/* Top section — the philosophy */}
              <div className="px-8 pt-10 pb-8 text-center">
                <p className="text-xl md:text-2xl font-medium text-gray-200 leading-relaxed" style={{ fontFamily: 'var(--font-display)' }}>
                  Fitness isn't a 30-day challenge.
                  <br />It's how you live — <span className="text-ignite font-bold">for life.</span>
                </p>
              </div>

              {/* Divider */}
              <div className="w-16 h-px mx-auto bg-white/[0.06]" />

              {/* The real talk */}
              <div className="px-8 md:px-12 py-8 space-y-4">
                <p className="text-gray-400 text-[15px] leading-relaxed">
                  And real life isn't perfect.
                </p>
                <p className="text-gray-500 text-[15px] leading-relaxed">
                  Some days you eat home food you can't measure.
                  <br />Some days you're too tired to train.
                  <br />Some weeks don't go as planned.
                </p>
                <p className="text-gray-400 text-[15px] leading-relaxed">
                  Fitness shouldn't break because life happens.
                  <br />It should bend, adjust… and still move you forward.
                </p>
              </div>

              {/* Divider */}
              <div className="w-16 h-px mx-auto bg-white/[0.06]" />

              {/* The mission */}
              <div className="px-8 md:px-12 py-8 space-y-4">
                <p className="text-gray-300 text-[15px] leading-relaxed">
                  That's why I'm building <span className="text-white font-semibold">Evolve</span>.
                </p>
                <p className="text-gray-500 text-[15px] leading-relaxed">
                  Not to track perfect days — but to guide you through real ones.
                </p>
              </div>

              {/* The tagline — the punch */}
              <div className="px-8 pb-8 text-center">
                <p className="text-lg md:text-xl font-medium leading-relaxed" style={{ fontFamily: 'var(--font-display)' }}>
                  <span className="text-gray-300">It evolves with you.</span>
                  <br />
                  <span className="text-ignite font-bold">And slowly… it evolves you.</span>
                </p>
              </div>

              {/* Divider */}
              <div className="border-t border-white/[0.04]" />

              {/* Founder signature */}
              <div className="px-8 py-5 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/15 flex items-center justify-center">
                  <span className="text-amber-400 text-sm font-bold">D</span>
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">The Founder</p>
                  <p className="text-gray-600 text-xs">Building Evolve in public.</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="relative z-10 py-12 px-6 overflow-hidden">
        <FloatingElements />
        <Reveal>
          <p className="text-center text-[10px] uppercase tracking-[0.25em] text-gray-700 font-medium mb-2">Pricing</p>
          <h2 className="text-center text-2xl md:text-3xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Start free. <span className="text-ignite">Stay because it works.</span>
          </h2>
          <p className="text-center text-gray-500 text-sm max-w-md mx-auto mb-10">
            Try everything for 7 days — no strings attached. If Evolve helps, you'll know.
          </p>
        </Reveal>
        <PricingPreview onCta={handleCta} />
      </section>

      {/* ── Final CTA ── */}
      <section className="relative z-10 py-16 px-6 overflow-hidden">
        <FloatingElements />
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0"
            style={{ background: 'radial-gradient(ellipse at center, rgba(232,134,12,0.06) 0%, transparent 70%)' }} />
        </div>
        <Reveal>
          <div className="relative max-w-lg mx-auto text-center">
            <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
              <Flame size={24} className="text-white" />
            </motion.div>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3" style={{ fontFamily: 'var(--font-display)' }}>
              Ready to evolve?
            </h2>
            <p className="text-amber-400/50 text-sm font-medium tracking-wide uppercase mb-3">Every rep. Every meal. Every day.</p>
            <p className="text-gray-500 mb-8 text-lg">
              Your personalized fitness plan is <span className="text-white font-medium">2 minutes away.</span>
            </p>
            <button onClick={handleCta}
              className="group font-semibold px-10 py-4 rounded-full transition-all flex items-center gap-2 mx-auto text-white hover:-translate-y-px text-lg"
              style={{
                background: 'linear-gradient(135deg, #E8860C, #D97706)',
                boxShadow: '0 6px 30px rgba(232,134,12,0.35), 0 0 60px rgba(232,134,12,0.1)',
              }}>
              Start Free Trial <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 border-t border-white/[0.04]">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #E8860C, #D97706)' }}>
                  <Zap size={12} className="text-white" />
                </div>
                <span className="text-white font-bold text-base" style={{ fontFamily: 'var(--font-display)' }}>Evolve</span>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed mb-1">Fitness that fits your life.</p>
              <p className="text-amber-400/40 text-[10px] font-medium tracking-wide uppercase mb-4">It evolves with you. It evolves you.</p>
              <div className="flex items-center gap-3">
                {['X', 'IG', 'YT'].map(s => (
                  <a key={s} href="#"
                    className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/[0.04] flex items-center justify-center hover:border-amber-500/20 hover:bg-amber-500/[0.05] transition-all">
                    <span className="text-gray-500 text-[10px] font-bold">{s}</span>
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">Product</h4>
              <ul className="space-y-2.5">
                {['Features', 'Pricing', 'Food Database', 'Exercise Library'].map(item => (
                  <li key={item}><button onClick={handleCta} className="text-gray-600 text-sm hover:text-gray-400 transition-colors">{item}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">Company</h4>
              <ul className="space-y-2.5">
                {['About', 'Blog', 'Careers', 'Contact'].map(item => (
                  <li key={item}><button onClick={handleCta} className="text-gray-600 text-sm hover:text-gray-400 transition-colors">{item}</button></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-gray-400 text-xs font-semibold uppercase tracking-wider mb-4">Legal</h4>
              <ul className="space-y-2.5">
                {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
                  <li key={item}><button onClick={handleCta} className="text-gray-600 text-sm hover:text-gray-400 transition-colors">{item}</button></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-white/[0.03]">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
            <p className="text-gray-800 text-xs">&copy; {new Date().getFullYear()} Evolve. All rights reserved.</p>
            <p className="text-gray-800 text-xs">Made with care. Used worldwide.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
