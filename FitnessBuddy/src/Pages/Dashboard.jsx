import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../Slice/AuthSlice";
import { useNavigate, Link } from "react-router-dom";
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../Firebase/firebase";


function GoalCarousel({ items = [], intervalMs = 3500 }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!items.length) return;
    setIndex(0);
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % items.length);
    }, intervalMs);
    return () => clearInterval(t);
  }, [items, intervalMs]);

  if (!items.length) {
    return (
      <div className="text-slate-400">No goals yet — add one below to get started.</div>
    );
  }

  const current = items[index];
  return (
    <div className="w-full">
      <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-slate-200 font-semibold">{current.goalText}</div>
            <div className="text-xs text-slate-400 mt-1">{current.date}</div>
          </div>
          <div className="text-sm text-slate-400"> {index + 1} / {items.length} </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const uid = user?.uid;

  const [goalText, setGoalText] = useState("");
  const [adding, setAdding] = useState(false);

  const [recentGoals, setRecentGoals] = useState([]);
  const [loadingGoals, setLoadingGoals] = useState(true);

  useEffect(() => {
    if (!uid) {
      setRecentGoals([]);
      setLoadingGoals(false);
      return;
    }

    const ref = collection(db, "users", uid, "goals");
    const q = query(ref, orderBy("createdAt", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setRecentGoals(items); 
        setLoadingGoals(false);
      },
      (err) => {
        console.error("Goals onSnapshot error:", err);
        setLoadingGoals(false);
      }
    );

    return () => unsub();
  }, [uid]);

  const addGoal = async () => {
    if (!uid) {
      alert("Not signed in.");
      return;
    }
    if (!goalText.trim()) return;

    setAdding(true);
    try {
      const ref = collection(db, "users", uid, "goals");
      const dateStr = new Date().toISOString().split("T")[0]; 
      await addDoc(ref, {
        goalText: goalText.trim(),
        date: dateStr,
        createdAt: serverTimestamp(),
      });

      setGoalText("");
    } catch (err) {
      console.error("Failed to add goal:", err);
      alert("Failed to add goal. See console.");
    } finally {
      setAdding(false);
    }
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-800 text-slate-100">
   
      <main className="max-w-6xl mx-auto px-6 py-10">
       
        <section className="mb-6">
          <h2 className="text-3xl font-bold mb-1">Hi {user.displayName || "Champion"} 👋</h2>
          <p className="text-slate-400">Your goals — add multiple daily goals and review them below.</p>
        </section>

      
        <section className="mb-8">
          <div className="mb-3 text-sm text-slate-300 font-semibold">Today's / Recent Goals</div>
          <div className="w-full max-w-3xl">
            {loadingGoals ? (
              <div className="text-slate-400">Loading goals...</div>
            ) : (
              <GoalCarousel items={recentGoals.slice(0, 8)} intervalMs={4000} />
            )}
          </div>
        </section>

     
        <section className="bg-slate-900/60 border border-slate-700 p-6 rounded-2xl shadow-lg mb-10">
          <h3 className="text-xl font-semibold mb-3">🎯 Add a Goal (daily / multiple)</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="e.g., Run 5km, Drink 3L water"
              className="flex-1 px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-pink-500 outline-none"
            />
            <button
              onClick={addGoal}
              disabled={adding}
              className="px-6 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition disabled:opacity-70"
            >
              {adding ? "Adding..." : "Add Goal"}
            </button>
          </div>
        </section>

      
        <section>
          <h3 className="text-xl font-semibold mb-4">🏋️‍♀️ Your Progress</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-pink-500 to-amber-400 flex items-center justify-center text-gray-900 font-bold text-lg shadow-md">1</div>
              <h4 className="mt-4 text-slate-200 font-semibold">Workout Streak</h4>
              <p className="text-slate-400 text-sm mt-1">—</p>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-gray-900 font-bold text-lg shadow-md">2</div>
              <h4 className="mt-4 text-slate-200 font-semibold">Calories Burned</h4>
              <p className="text-slate-400 text-sm mt-1">—</p>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-indigo-400 to-sky-500 flex items-center justify-center text-gray-900 font-bold text-lg shadow-md">3</div>
              <h4 className="mt-4 text-slate-200 font-semibold">Challenges Joined</h4>
              <p className="text-slate-400 text-sm mt-1">—</p>
            </div>
            <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-700 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gradient-to-br from-purple-400 to-fuchsia-500 flex items-center justify-center text-gray-900 font-bold text-lg shadow-md">4</div>
              <h4 className="mt-4 text-slate-200 font-semibold">Partners Connected</h4>
              <p className="text-slate-400 text-sm mt-1">—</p>
            </div>
          </div>
        </section>
      </main>

       <div className="mt-8 text-center text-slate-500">
            © {new Date().getFullYear()} FitnessBuddy — built with ❤️
          </div>
    </div>
  );
}
