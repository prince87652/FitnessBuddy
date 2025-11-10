// src/Pages/WorkoutLog.jsx
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { collection, addDoc, serverTimestamp, deleteDoc, doc, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../Firebase/firebase";
import { Link } from "react-router-dom";

export default function WorkoutLog() {
  const { user } = useSelector((s) => s.auth);
  const uid = user?.uid;

  const [form, setForm] = useState({ type: "Run", duration: "", calories: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) { setWorkouts([]); setLoading(false); return; }
    const ref = collection(db, "users", uid, "workouts");
    const q = query(ref, orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const arr = snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt && d.data().createdAt.toDate ? d.data().createdAt.toDate() : d.data().createdAt }));
      setWorkouts(arr);
      setLoading(false);
    }, (err)=> { console.error(err); setLoading(false); });
    return () => unsub();
  }, [uid]);

  const addWorkout = async () => {
    if (!uid) return alert("Login required");
    if (!form.type || !form.duration) return alert("Type and duration required");
    setSaving(true);
    try {
      const ref = collection(db, "users", uid, "workouts");
      await addDoc(ref, {
        type: form.type,
        duration: Number(form.duration),
        calories: form.calories ? Number(form.calories) : null,
        notes: form.notes || "",
        date: new Date().toISOString().split("T")[0],
        createdAt: serverTimestamp(),
      });
      setForm({ type: "Run", duration: "", calories: "", notes: "" });
    } catch (err) {
      console.error(err); alert("Save failed");
    } finally { setSaving(false); }
  };

  const removeWorkout = async (id) => {
    if (!confirm("Delete this workout?")) return;
    try { await deleteDoc(doc(db, "users", uid, "workouts", id)); } catch (err) { console.error(err); alert("Delete failed"); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-neutral-900 via-slate-900 to-gray-800 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Workout Log</h1>
          <Link to="/dashboard" className="text-sm text-slate-400 hover:text-slate-200">Back to Dashboard</Link>
        </div>

        <div className="bg-slate-900/60 border border-slate-700 rounded-2xl p-6 mb-6">
          <h3 className="font-semibold mb-3">Add Workout</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select value={form.type} onChange={(e)=>setForm({...form, type: e.target.value})} className="p-3 rounded-lg bg-slate-800 border border-slate-700">
              <option>Run</option>
              <option>Strength</option>
              <option>Yoga</option>
              <option>Walk</option>
              <option>HIIT</option>
              <option>Bike</option>
            </select>
            <input value={form.duration} onChange={(e)=>setForm({...form, duration: e.target.value})} type="number" placeholder="Duration (mins)" className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
            <input value={form.calories} onChange={(e)=>setForm({...form, calories: e.target.value})} type="number" placeholder="Calories (optional)" className="p-3 rounded-lg bg-slate-800 border border-slate-700" />
          </div>
          <textarea value={form.notes} onChange={(e)=>setForm({...form, notes: e.target.value})} placeholder="Notes (optional)" className="mt-3 p-3 w-full rounded-lg bg-slate-800 border border-slate-700" rows={3} />
          <div className="mt-4">
            <button onClick={addWorkout} disabled={saving} className="px-5 py-2 rounded-lg bg-gradient-to-r from-pink-500 to-amber-400 text-gray-900 font-semibold">{saving ? "Saving..." : "Add Workout"}</button>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">Recent Workouts</h3>
          {loading ? <p className="text-slate-400">Loading...</p> : workouts.length === 0 ? <p className="text-slate-400">No workouts yet — add one above.</p> :
            <div className="space-y-3">
              {workouts.map(w => (
                <div key={w.id} className="p-4 bg-slate-900/60 border border-slate-700 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-100">{w.type} • {w.duration} min {w.calories ? `• ${w.calories} kcal` : ""}</div>
                    <div className="text-xs text-slate-400">{w.date} • {w.createdAt ? new Date(w.createdAt).toLocaleString() : ""}</div>
                    {w.notes && <div className="text-sm text-slate-300 mt-2">{w.notes}</div>}
                  </div>
                  <div className="ml-4">
                    <button onClick={()=>removeWorkout(w.id)} className="text-sm text-rose-400 hover:text-rose-300">Delete</button>
                  </div>
                </div>
              ))}
            </div>
          }
        </div>
      </div>
    </div>
  );
}
