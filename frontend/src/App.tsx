import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Auth from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Dashboard from './pages/Dashboard';
import OAuth2RedirectHandler from './pages/OAuth2RedirectHandler';
import ProblemsPage from './pages/online-judge/ProblemsPage';
import ProblemDetailPage from './pages/online-judge/ProblemDetailPage';
import ProblemInBattle from './components/online-judge/ProblemInBattle';
import Profile from './pages/profile/Profile';
import Settings from './pages/settings/Settings';
import SubmissionsPage from './pages/SubmissionsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import Forum from './pages/forum/Forum';
import FriendsPage from './pages/friends/FriendsPage';
import BattlesPage from './pages/battles/BattlesPage';
import CreateBattle from './pages/battles/CreateBattle';
import BattleArena from './pages/battles/BattleArena';
import Leaderboard from './pages/battles/Leaderboard';
import ChatPage from './pages/chat/ChatPage';
import Navbar from './components/navbar/navbar';
import FuturisticBackground from './components/background/FuturisticBackground';
import './index.css';

import Home from './pages/home/Home';

// One navbar shared by the signed-in pages. It stays mounted between clicks, so it does not
// refetch the profile, notifications and unread counts (or flicker) on every page change.
function AppLayout() {
  return (
    <>
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}

function App() {
  return (
    <Router>
      <FuturisticBackground />
      <div className="app-foreground">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/submissions" element={<SubmissionsPage />} />
            <Route path="/online-judge" element={<ProblemsPage />} />
            <Route path="/online-judge/problems/:slug" element={<ProblemDetailPage />} />
            <Route path="/online-judge/problems/battle/:slug" element={<ProblemInBattle />} />
            <Route path="/battles" element={<BattlesPage />} />
            <Route path="/battles/create" element={<CreateBattle />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/profile/dashboard" element={<AdminDashboard />} />
          </Route>
          {/* Full-screen pages without the navbar */}
          <Route path="/battles/:id" element={<BattleArena />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
