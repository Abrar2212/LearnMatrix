import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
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
import ChatPage from './pages/chat/ChatPage';
import './index.css';

import Home from './pages/home/Home';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/oauth2/redirect" element={<OAuth2RedirectHandler />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/submissions" element={<SubmissionsPage />} />
        <Route path="/online-judge" element={<ProblemsPage />} />
        <Route path="/online-judge/problems/:slug" element={<ProblemDetailPage />} />
        <Route path="/online-judge/problems/battle/:slug" element={<ProblemInBattle />} />
        <Route path="/battles" element={<BattlesPage />} />
        <Route path="/battles/create" element={<CreateBattle />} />
        <Route path="/battles/:id" element={<BattleArena />} />
        <Route path="/profile/dashboard" element={<AdminDashboard />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/chat" element={<ChatPage />} />
      </Routes>
    </Router>
  );
}

export default App;
