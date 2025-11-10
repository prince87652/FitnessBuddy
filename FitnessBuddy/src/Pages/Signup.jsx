import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { signup } from "../Slice/AuthSlice";
import { Link, useNavigate } from "react-router-dom";

export default function Signup() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    try {
      const resultAction = await dispatch(
        signup({
          email: form.email,
          password: form.password,
          displayName: form.displayName,
        })
      );
      if (signup.fulfilled.match(resultAction)) {
        navigate("/dashboard");
      } else {
        console.error("Signup error:", resultAction.payload || resultAction.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-800 text-slate-100 flex items-center justify-center py-12 px-4">
      <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-amber-400 flex items-center justify-center shadow-lg">
              <span className="font-bold text-gray-900">FB</span>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">Create your account</h1>
              <p className="text-sm text-slate-400">Join FitnessBuddy for free today</p>
            </div>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-slate-300">
                  Full name
                </label>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  value={form.displayName}
                  onChange={onChange}
                  required
                  className="mt-2 w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-300">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={onChange}
                  required
                  className="mt-2 w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-300">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={onChange}
                  required
                  className="mt-2 w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-300">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={form.confirmPassword}
                  onChange={onChange}
                  required
                  className="mt-2 w-full rounded-lg bg-slate-800 border border-slate-700 px-4 py-3 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500 transition"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full inline-flex justify-center items-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {status === "loading" ? "Creating..." : "Sign up"}
                </button>
              </div>

              {error && (
                <div className="text-center text-sm text-red-400 mt-1">
                  {typeof error === "string" ? error : "Signup failed. Try again."}
                </div>
              )}
            </form>

            <div className="mt-6 text-center text-sm text-slate-400">
              Already have an account?{" "}
              <Link to="/login" className="text-slate-100 font-semibold hover:underline">
                Sign in
              </Link>
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-500 text-center">
            By signing up you agree to our{" "}
            <Link to="/terms" className="hover:underline text-slate-300">
              Terms
            </Link>{" "}
            and{" "}
            <Link to="/privacy" className="hover:underline text-slate-300">
              Privacy
            </Link>
            .
          </div>
        </div>

        <div className="hidden md:flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-lg rounded-2xl p-6 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 shadow-2xl">
            <svg viewBox="0 0 800 500" className="w-full h-64" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="fitness illustration">
              <defs>
                <linearGradient id="g1" x1="0" x2="1">
                  <stop offset="0%" stopColor="#ff7ab6" />
                  <stop offset="100%" stopColor="#ffd166" />
                </linearGradient>
              </defs>
              <rect width="800" height="500" rx="18" fill="#0b1220" />
              <g transform="translate(40,40)">
                <circle cx="160" cy="90" r="70" fill="url(#g1)" opacity="0.95" />
                <rect x="40" y="220" width="320" height="110" rx="14" fill="#08101a" stroke="#1f2937" />
                <path d="M 430 130 c 45 -35 135 -25 180 25" stroke="#64748b" strokeWidth="8" fill="none" strokeLinecap="round" />
              </g>
            </svg>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Team challenges</h4>
                <p className="text-xs text-slate-400">Join weekly events</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Goal tracking</h4>
                <p className="text-xs text-slate-400">Monitor your progress</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Find partners</h4>
                <p className="text-xs text-slate-400">Train together</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Rewards</h4>
                <p className="text-xs text-slate-400">Earn badges for activity</p>
              </div>
            </div>
          </div>

          <div className="text-sm text-slate-400 text-center max-w-sm">
            <strong className="text-slate-200">Start your fitness journey</strong> — track your goals, connect with people, and stay motivated.
          </div>
        </div>
      </div>
    </div>
  );
}
