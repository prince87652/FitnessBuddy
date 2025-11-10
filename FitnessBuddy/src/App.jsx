// src/App.jsx
import { Route, Routes } from "react-router-dom";
import "./App.css";
import Signup from "./Pages/Signup";
import Login from "./Pages/Login";
import LandingPage from "./Pages/LandingPage";
import ProtectedRoute from "./Components/ProtectedRoute";
import Dashboard from "./Pages/Dashboard";
import SetupProfile from "./Pages/SetupProfile";
import Goals from "./Pages/Goals";
import Navbar from "./Components/Navbar";
import WorkoutLog from "./Pages/WorkoutLog";
import BrowseBuddyRealtime from "./Pages/BrowseBuddies";

function App() {
  return (
    <>
      {/* Navbar outside Routes so it always shows */}
    <Navbar/>

      <Routes>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <SetupProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/goals"
          element={
            <ProtectedRoute>
              <Goals />
            </ProtectedRoute>
          }
        />
          <Route
          path="/workoutlog"
          element={
            <ProtectedRoute>
              <WorkoutLog />
            </ProtectedRoute>
          }
        />
          <Route
          path="/browsebuddies"
          element={
            <ProtectedRoute>
              <BrowseBuddyRealtime />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </>
  );
}

export default App;
