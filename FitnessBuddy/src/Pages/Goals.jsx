import React, { useEffect, useState } from "react";
import { db } from "../Firebase/firebase";
import { useSelector } from "react-redux";
import { collection, addDoc, query, where, orderBy, getDocs, serverTimestamp } from "firebase/firestore";
import { Link } from "react-router-dom";

export default function Goals() {
    const { user } = useSelector((s) => s.auth);
    const [goalText, setGoalText] = useState("");
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadGoals = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const ref = collection(db, "users", user.uid, "goals");
            const q = query(ref, orderBy("createdAt", "desc"));
            const snap = await getDocs(q);
            const items = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setGoals(items);
        } catch (err) {
            console.error("Error loading goals:", err);
        } finally {
            setLoading(false);
        }
    };

    const addGoal = async () => {
        if (!goalText.trim() || !user) return;
        setSaving(true);
        try {
            const ref = collection(db, "users", user.uid, "goals");
            await addDoc(ref, {
                goalText,
                date: new Date().toISOString().split("T")[0],
                createdAt: serverTimestamp(),
            });
            setGoalText("");
            await loadGoals();
        } catch (err) {
            console.error("Error adding goal:", err);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => {
        loadGoals();
    }, [user]);

    if (!user) return <p className="text-center text-slate-400">Login required.</p>;

    return (
        <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-800 text-slate-100 p-6">
            <div className="max-w-3xl mx-auto">

                <div className="flex items-center justify-between mb-6">
                    <h1 className="text-3xl font-bold mb-6 text-center">🎯 Your Daily Goals</h1>

                    <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-200">Back to Dashboard</Link>
                </div>

                {/* Input for new goal */}
                <div className="flex flex-col sm:flex-row gap-3 mb-8">
                    <input
                        type="text"
                        placeholder="Enter your goal..."
                        value={goalText}
                        onChange={(e) => setGoalText(e.target.value)}
                        className="flex-1 px-4 py-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 focus:ring-2 focus:ring-pink-500 outline-none"
                    />
                    <button
                        onClick={addGoal}
                        disabled={saving}
                        className="px-6 py-3 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold shadow-md hover:scale-[1.02] transition disabled:opacity-70"
                    >
                        {saving ? "Saving..." : "Add Goal"}
                    </button>
                </div>

                {/* Goals list */}
                {loading ? (
                    <p className="text-center text-slate-400">Loading goals...</p>
                ) : goals.length === 0 ? (
                    <p className="text-center text-slate-400">No goals yet. Add one above!</p>
                ) : (
                    <div className="space-y-3">
                        {goals.map((g) => (
                            <div
                                key={g.id}
                                className="p-4 bg-slate-900/60 border border-slate-700 rounded-xl shadow flex flex-col sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div>
                                    <p className="font-medium text-slate-200">{g.goalText}</p>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {g.date || "Unknown date"} | {g.createdAt?.toDate ? g.createdAt.toDate().toLocaleTimeString() : ""}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
