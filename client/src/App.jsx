import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Editor from './pages/Editor.jsx';
import AtsCheck from './pages/AtsCheck.jsx';
import CoverLetterEditor from './pages/CoverLetterEditor.jsx';
import Profile from './pages/Profile.jsx';
import PrintResume from './pages/PrintResume.jsx';
// import ComingSoon from './pages/ComingSoon.jsx';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import GuestRoute from './components/auth/GuestRoute.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      {/* Used only by the server's PDF renderer. Shows nothing without injected data. */}
      <Route path="/print" element={<PrintResume />} />

      {/* Only for logged-out users */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* Only for logged-in users */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/resumes/:id" element={<Editor />} />
        <Route path="/resumes/:id/ats" element={<AtsCheck />} />
        <Route path="/cover-letters/:id" element={<CoverLetterEditor />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<ComingSoon title="Page not found" />} />
    </Routes>
  );
}