import { Routes, Route } from "react-router-dom";
import LandingPage from "./Pages/LandingPage";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import ListenerDashboard from "./Pages/ListenerDashboard";
import ArtistDashboard from "./Pages/ArtistDashboard";
import AdminDashboard from "./Pages/AdminDashboard";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/listener-dashboard" element={<ListenerDashboard />} />
      <Route path="/artist-dashboard" element={<ArtistDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
    </Routes>
  );
}
