import React, { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../Firebase/firebase";
import { useDispatch } from "react-redux";
import { setUser } from "../Slice/AuthSlice";
import { Link } from "react-router-dom";

export default function SetupProfile({ user, onComplete }) {
  const dispatch = useDispatch();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [goals, setGoals] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSaveProfile = async () => {
    if (!displayName.trim()) {
      setError("Display name is required");
      return;
    }
    setError("");
    setSaving(true);

    try {
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName,
        goals,
        createdAt: new Date().toISOString(),
      });

      dispatch(setUser({ uid: user.uid, email: user.email, displayName }));

      setSaving(false);
      onComplete && onComplete();
    } catch (err) {
      console.error("Error saving profile:", err);
      setError(err.message || "Failed to save profile");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-900 text-slate-100 px-4">
      <div className="w-full max-w-lg p-8 rounded-2xl bg-slate-900/80 border border-slate-700 shadow-2xl backdrop-blur-md">
        {/* ===== Heading ===== */}
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 rounded-full bg-gradient-to-br from-pink-500 to-amber-400 flex items-center justify-center text-gray-900 font-extrabold text-xl shadow-lg mb-3">
            FB
          </div>
           <div className="flex items-center justify-between mb-6">
          
          <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-200">Back to Dashboard</Link>
        </div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent">
            Set up your profile
          </h2>
          <p className="text-slate-400 mt-2">
            Let’s personalize your FitnessBuddy experience 🧠
          </p>
        </div>

        {/* ===== Form ===== */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-pink-500 outline-none"
              placeholder="Enter your full name"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Your Fitness Goal
            </label>
            <input
              type="text"
              value={goals}
              onChange={(e) => setGoals(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-pink-500 outline-none"
              placeholder="e.g., Lose 5kg, Run daily, Eat clean"
            />
          </div>
        </div>

        {/* ===== Error Message ===== */}
        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}

        {/* ===== Save Button ===== */}
        <button
          onClick={handleSaveProfile}
          disabled={saving}
          className="mt-8 w-full py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition disabled:opacity-70"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>

        {/* ===== Footer Message ===== */}
        <p className="text-xs text-slate-500 text-center mt-6">
          © {new Date().getFullYear()} FitnessBuddy — Your fitness journey starts here 💪
        </p>
      </div>
    </div>
  );
}
