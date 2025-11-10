import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login } from "../Slice/AuthSlice";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { status, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      const resultAction = await dispatch(login({ email: form.email, password: form.password }));
      if (login.fulfilled.match(resultAction)) {
        navigate("/dashboard");
      } else {
        console.error("Login failed:", resultAction.payload || resultAction.error);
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
              <h1 className="text-2xl font-extrabold">Welcome back</h1>
              <p className="text-sm text-slate-400">Sign in to continue to FitnessBuddy</p>
            </div>
          </div>

          <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-700 shadow-xl">
            <form onSubmit={onSubmit} className="space-y-4">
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

              <div className="flex items-center justify-between text-sm text-slate-400">
                <label className="inline-flex items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 rounded bg-slate-700 border-slate-600 text-pink-500" />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="hover:underline">
                  Forgot password?
                </Link>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full inline-flex justify-center items-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {status === "loading" ? "Signing in..." : "Sign in"}
                </button>
              </div>

              {error && (
                <div className="text-center text-sm text-red-400 mt-1">
                  {typeof error === "string" ? error : "Failed to sign in. Try again."}
                </div>
              )}
            </form>

            <div className="mt-6 text-center text-sm text-slate-400">
              Don’t have an account?{" "}
              <Link to="/signup" className="text-slate-100 font-semibold hover:underline">
                Create one
              </Link>
            </div>
          </div>

          <div className="mt-4 text-xs text-slate-500 text-center">
            By continuing you agree to our{" "}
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
                <h4 className="text-sm font-semibold">Daily streak</h4>
                <p className="text-xs text-slate-400">Keep the streak alive — 7 days</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Nearby partners</h4>
                <p className="text-xs text-slate-400">See people within 10 km</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Challenges</h4>
                <p className="text-xs text-slate-400">Compete weekly</p>
              </div>
              <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                <h4 className="text-sm font-semibold">Activity stats</h4>
                <p className="text-xs text-slate-400">Track progress</p>
              </div>
            </div>
          </div>

          <div className="text-sm text-slate-400 text-center max-w-sm">
            <strong className="text-slate-200">Find partners nearby</strong> — filter by goal, schedule and level. Secure chat and shared challenges included.
          </div>
        </div>
      </div>
    </div>
  );
}
