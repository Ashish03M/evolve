import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './store/authStore';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Workout from './pages/Workout';
import Nutrition from './pages/Nutrition';
import Recovery from './pages/Recovery';
import Profile from './pages/Profile';
import Toast from './components/Toast';

function ProtectedRoute({ children }) {
  const token = useAuthStore((s) => s.token);
  if (!token) return <Navigate to="/welcome" replace />;
  return children;
}

function OnboardingGate({ children }) {
  const profile = useAuthStore((s) => s.profile);
  if (profile && !profile.onboarding_complete) return <Navigate to="/onboarding" replace />;
  return children;
}

export default function App() {
  const token = useAuthStore((s) => s.token);
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);

  useEffect(() => {
    if (token) {
      fetchUser();
      fetchProfile();
    }
  }, [token]);

  return (
    <BrowserRouter>
      <Toast />
      <Routes>
        <Route path="/welcome" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={
          <ProtectedRoute><Onboarding /></ProtectedRoute>
        } />
        <Route path="/" element={
          <ProtectedRoute>
            <OnboardingGate>
              <Layout />
            </OnboardingGate>
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          <Route path="chat" element={<Chat />} />
          <Route path="workout" element={<Workout />} />
          <Route path="nutrition" element={<Nutrition />} />
          <Route path="recovery" element={<Recovery />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<Navigate to="/welcome" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
