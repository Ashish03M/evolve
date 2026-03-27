import { AnimatePresence, motion } from 'framer-motion';
import useAppStore from '../store/appStore';
import { CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

const ICONS = {
  success: CheckCircle,
  error: AlertTriangle,
  info: Info,
};

const COLORS = {
  success: 'border-emerald-500/50 text-emerald-300',
  error: 'border-red-500/50 text-red-300',
  info: 'border-blue-500/50 text-blue-300',
};

export default function Toast() {
  const toast = useAppStore((s) => s.toast);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -30 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[100]"
        >
          <div className={`glass rounded-xl px-4 py-3 flex items-center gap-2 border ${COLORS[toast.type] || COLORS.info}`}>
            {(() => {
              const Icon = ICONS[toast.type] || ICONS.info;
              return <Icon size={18} />;
            })()}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
