import { create } from 'zustand';

const useAppStore = create((set) => ({
  // Active nav tab
  activeTab: 'dashboard',
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Today's food logs (in-memory for the session)
  foodLogs: [],
  addFoodLog: (log) => set((s) => ({ foodLogs: [...s.foodLogs, log] })),
  clearFoodLogs: () => set({ foodLogs: [] }),

  // Today's workout session
  activeWorkout: null,
  setActiveWorkout: (w) => set({ activeWorkout: w }),
  clearActiveWorkout: () => set({ activeWorkout: null }),

  // Notifications
  toast: null,
  showToast: (message, type = 'info') => {
    set({ toast: { message, type, id: Date.now() } });
    setTimeout(() => set({ toast: null }), 3000);
  },
}));

export default useAppStore;
