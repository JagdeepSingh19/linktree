import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import { Login, Signup } from './pages/Auth.jsx';
import DashboardLayout from './components/DashboardLayout.jsx';
import Profile from './pages/Profile.jsx';
import Clicks from './pages/Clicks.jsx';
import Leads from './pages/Leads.jsx';
import Themes from './pages/Themes.jsx';
import PublicPage from './pages/PublicPage.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Profile />} />
          <Route path="clicks" element={<Clicks />} />
          <Route path="leads" element={<Leads />} />
          <Route path="themes" element={<Themes />} />
        </Route>
        {/* Public Linktree page, e.g. /meera.bakes */}
        <Route path="/:username" element={<PublicPage />} />
      </Routes>
      <Toast />
    </>
  );
}
