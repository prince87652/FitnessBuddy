import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../Slice/AuthSlice";

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const location = useLocation();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  const isActive = (path) =>
    location.pathname === path
      ? "text-amber-400 font-semibold"
      : "text-slate-300 hover:text-amber-300 transition";

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-neutral-900 via-slate-900 to-gray-900 border-b border-slate-800 backdrop-blur-md shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-amber-400 rounded-full flex items-center justify-center text-gray-900 font-extrabold shadow-lg">
            FB
          </div>
          <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent">
            FitnessBuddy
          </h1>
        </div>


        <nav className="hidden sm:flex gap-6 text-sm font-medium items-center">

          {user ? (
            <>

              <Link to="/dashboard" className={isActive("/dashboard")}>
                Dashboard
              </Link>
              <Link to="/goals" className={isActive("/goals")}>
                Goals
              </Link>
              <Link to="/profile" className={isActive("/profile")}>
                Profile
              </Link>
              <Link to="/workoutlog" className={isActive("/workoutlog")}>
                WorkoutLog
              </Link>

 <Link to="/browsebuddies" className={isActive("/browsebuddies")}>
                browsebuddies
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-1.5 rounded-md bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-sm hover:scale-[1.02] transition"
              >
                Logout
              </button>

            </>




          ) : (
            <Link
              to="/login"
              className="px-4 py-1.5 rounded-md bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-sm hover:scale-[1.02] transition"
            >
              Login
            </Link>
          )}
        </nav>

      </div>
    </header >
  );
}
