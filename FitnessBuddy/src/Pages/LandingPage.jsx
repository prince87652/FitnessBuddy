import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../features/auth/authSlice";

export default function LandingPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const status = useSelector((state) => state.auth.status);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-800 text-slate-100">

      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-amber-400 flex items-center justify-center shadow-lg">
            <span className="font-bold text-gray-900">FB</span>
          </div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">FitnessBuddy</h1>
            <p className="text-xs text-slate-400 -mt-1">Find partners. Stay motivated.</p>
          </div>
        </div>

        <nav className="flex items-center gap-3">
          <Link to="/browse" className="hidden md:inline-block px-3 py-2 rounded-md hover:bg-slate-700">Browse</Link>
          <Link to="/features" className="hidden md:inline-block px-3 py-2 rounded-md hover:bg-slate-700">Features</Link>
          <Link to="/challenges" className="hidden md:inline-block px-3 py-2 rounded-md hover:bg-slate-700">Challenges</Link>

       
          {!user ? (
            <>
              <Link to="/login" className="px-4 py-2 rounded-md bg-transparent border border-slate-600 hover:bg-slate-700">Log in</Link>
              <Link to="/signup" className="px-4 py-2 rounded-md bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition transform">Sign up</Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/dashboard" className="px-3 py-2 rounded-md hover:bg-slate-700">Dashboard</Link>
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded-md border border-slate-700">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-indigo-500 flex items-center justify-center text-gray-900 font-bold">
                  {user.displayName ? user.displayName.charAt(0).toUpperCase() : "U"}
                </div>
                <div className="text-sm text-slate-200">
                  <div className="font-semibold">{user.displayName || user.email}</div>
                  <div className="text-xs text-slate-400">Member</div>
                </div>
              </div>

              <button onClick={handleLogout} className="px-3 py-2 rounded-md bg-red-600/80 hover:bg-red-600 text-white">{status === 'loading' ? 'Signing out...' : 'Logout'}</button>
            </div>
          )}
        </nav>
      </header>

    
      <main className="max-w-7xl mx-auto px-6 pb-12">
        <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mt-8">
          <div className="space-y-6">
            <h2 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              Find a workout partner. Crush your goals together.
            </h2>
            <p className="text-slate-300 max-w-xl">
              Join a community of motivated people — search by goal, schedule, location, or interest. Pair up, train, and track progress with simple social features and shared challenges.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link to={user ? "/browse" : "/signup"} className="inline-block px-6 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 font-bold text-gray-900 shadow-lg">{user ? 'Browse partners' : 'Get started — free'}</Link>
              <Link to="/browse" className="inline-block px-6 py-3 rounded-lg border border-slate-600 hover:bg-slate-700">How it works</Link>
            </div>

            <div className="mt-4 flex gap-3 items-center text-sm text-slate-400">
              <div className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-sm" />
                <span>Active users nearby</span>
              </div>
              <div className="inline-flex items-center gap-2 pl-4 border-l border-slate-700">
                <span className="w-3 h-3 rounded-full bg-pink-500 shadow-sm" />
                <span>Weekly challenges</span>
              </div>
            </div>
          </div>

       
          <div className="relative">
            <div className="rounded-2xl p-6 bg-gradient-to-br from-slate-800 to-slate-900 shadow-2xl border border-slate-700">
              <svg viewBox="0 0 800 600" className="w-full h-64 md:h-80" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="g1" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0%" stopColor="#ff7ab6" />
                    <stop offset="100%" stopColor="#ffd166" />
                  </linearGradient>
                </defs>
                <rect x="0" y="0" width="800" height="600" rx="24" fill="#0f1724" />
                <g transform="translate(60,40)">
                  <circle cx="180" cy="100" r="80" fill="url(#g1)" opacity="0.95" />
                  <rect x="40" y="220" width="300" height="120" rx="16" fill="#0b1220" stroke="#1f2937" />
                  <path d="M 380 140 c 40 -30 120 -20 160 20" stroke="#64748b" strokeWidth="8" fill="none" strokeLinecap="round" />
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
                  <h4 className="text-sm font-semibold">Shared challenges</h4>
                  <p className="text-xs text-slate-400">Compete & co-op</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-800 border border-slate-700"> 
                  <h4 className="text-sm font-semibold">Activity stats</h4>
                  <p className="text-xs text-slate-400">Track runs, lifts, calories</p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 left-6 transform rotate-3 opacity-90">
              <div className="p-3 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-400 shadow-xl text-gray-900 font-semibold">Invite friends — earn badges</div>
            </div>
          </div>
        </section>

       
        <section className="mt-12 bg-slate-900/40 rounded-2xl p-6">
          <h3 className="text-2xl font-bold">Features you'll love</h3>
          <p className="text-slate-400 mt-2">Designed for accountability, convenience and fun.</p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Match by goal",
                desc: "Find users who want the same results — strength, weight loss, running, yoga.",
              },
              {
                title: "Schedule sync",
                desc: "See available windows and book a joint session.",
              },
              {
                title: "Challenges & rewards",
                desc: "Compete weekly and unlock badges together.",
              },
              {
                title: "Private chat",
                desc: "Secure one-to-one chat to coordinate plans.",
              },
            ].map((f) => (
              <article key={f.title} className="p-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700">
                <h4 className="font-semibold">{f.title}</h4>
                <p className="text-sm text-slate-400 mt-2">{f.desc}</p>
              </article>
            ))}
          </div>
        </section>

      
        <section className="mt-12 py-10 px-6 rounded-2xl bg-gradient-to-r from-slate-900/50 to-slate-800/40 border border-slate-700 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-extrabold">Ready to find your workout buddy?</h3>
            <p className="text-slate-400 mt-2">Sign up in seconds and start matching with people who share your schedule and goals.</p>
          </div>
          <div className="flex gap-3">
            <Link to={user ? "/dashboard" : "/signup"} className="px-6 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 font-bold text-gray-900 shadow-md">{user ? 'Open dashboard' : 'Create account'}</Link>
            <Link to="/browse" className="px-6 py-3 rounded-lg border border-slate-600 hover:bg-slate-700">Browse partners</Link>
          </div>
        </section>

      
        <footer className="mt-12 py-10 text-slate-400 text-sm border-t border-slate-800">
          <div className="max-w-7xl mx-auto px-2 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-white">FitnessBuddy</h4>
              <p className="mt-2">Make fitness social again. Pair up, stay accountable, and grow together.</p>
            </div>
            <div>
              <h5 className="font-semibold">Product</h5>
              <ul className="mt-2 space-y-2">
                <li><a href="#" className="hover:underline">How it works</a></li>
                <li><a href="#" className="hover:underline">Pricing</a></li>
                <li><a href="#" className="hover:underline">Security</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold">Company</h5>
              <ul className="mt-2 space-y-2">
                <li><a href="#" className="hover:underline">About</a></li>
                <li><a href="#" className="hover:underline">Careers</a></li>
                <li><a href="#" className="hover:underline">Contact</a></li>
              </ul>
            </div>
          </div>

          <div className="mt-8 text-center text-slate-500">© {new Date().getFullYear()} FitnessBuddy — built with ❤️</div>
        </footer>
      </main>
    </div>
  );
}
