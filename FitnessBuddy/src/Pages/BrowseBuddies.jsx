import React, { useEffect, useMemo, useRef, useState } from "react";
import { matchBuddies } from "../Firebase/matchBuddy"; 
import {
  getFirestore,
  collection,
  query,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  limit as fbLimit,
} from "firebase/firestore";
import { useSelector } from "react-redux";

const sampleUsers = [
  {
    displayName: "Rahul",
    goals: ["build muscle", "strength"],
    workouts: ["weightlifting", "bench press", "deadlift"],
    workoutLog: [{ date: new Date().toISOString(), type: "weightlifting" }],
  },
  {
    displayName: "Priya",
    goals: ["weight loss", "endurance"],
    workouts: ["running", "yoga", "cycling"],
    workoutLog: [{ date: new Date().toISOString(), type: "running" }],
  },
  {
    displayName: "Aman",
    goals: ["hypertrophy", "gain muscle"],
    workouts: ["weightlifting", "isolation"],
    workoutLog: [{ date: new Date().toISOString(), type: "weightlifting" }],
  },
  {
    displayName: "Sana",
    goals: ["flexibility", "stress relief"],
    workouts: ["yoga", "mobility"],
    workoutLog: [{ date: new Date().toISOString(), type: "yoga" }],
  },
];

function renderArray(val, count = 3) {
  if (Array.isArray(val)) return val.slice(0, count).join(", ") || "—";
  if (val) return String(val);
  return "—";
}

function recentWorkoutsPreview(u) {
  if (Array.isArray(u.workoutLog) && u.workoutLog.length) {
    return [...new Set(u.workoutLog.slice(-8).map((e) => (e.type || e.workout || "").toString()))]
      .slice(0, 4)
      .join(", ");
  }
  return renderArray(u.workouts, 4);
}


export default function BrowseBuddies({
  maxListen = 200,
  windowDays = 30,
  recomputeDebounceMs = 300,
  minMatches = 8,
}) {
  const db = getFirestore();
  const authUser = useSelector((s) => s.auth?.user);

  const [currentUser, setCurrentUser] = useState(authUser || null);
  const [usersFromDb, setUsersFromDb] = useState([]);
  const [users, setUsers] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState(null);
  const [saving, setSaving] = useState(false);

  const [workoutsInput, setWorkoutsInput] = useState((authUser?.workouts || []).join(", "));
  const [goalsInput, setGoalsInput] = useState((authUser?.goals || []).join(", "));

  const isMounted = useRef(true);
  const recomputeTimer = useRef(null);

  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (recomputeTimer.current) clearTimeout(recomputeTimer.current);
    };
  }, []);

  function sanitizeDoc(id, raw = {}) {
    const safeArray = (v) => {
      if (!v) return [];
      if (Array.isArray(v)) return v;
      if (typeof v === "string") return v.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
      if (typeof v === "object") return Object.values(v).map((x) => (typeof x === "string" ? x.trim() : x)).filter(Boolean);
      return [];
    };

    return {
      id,
      displayName: raw.displayName || raw.name || "User",
      goals: safeArray(raw.goals),
      workouts: safeArray(raw.workouts),
      workoutLog: Array.isArray(raw.workoutLog) ? raw.workoutLog : [],
    };
  }

  const usersQuery = useMemo(() => {
    try {
      return query(collection(db, "users"), fbLimit(maxListen));
    } catch (e) {
      console.error("Failed to build users query", e);
      return null;
    }
  }, [db, maxListen]);

  useEffect(() => {
    if (!usersQuery) {
      setFatalError("Could not create user query.");
      return;
    }
    setLoading(true);
    const unsub = onSnapshot(
      usersQuery,
      (snapshot) => {
        try {
          const all = snapshot.docs.map((d) => sanitizeDoc(d.id, d.data()));
          const filtered = all.filter((u) => !(authUser && u.id === authUser.id));
          if (isMounted.current) {
            setUsersFromDb(filtered);
            setLoading(false);
          }
        } catch (e) {
          console.error("Error processing users snapshot:", e);
          if (isMounted.current) {
            setFatalError("Error reading user profiles. See console.");
            setLoading(false);
          }
        }
      },
      (err) => {
        console.error("users onSnapshot error:", err);
        if (isMounted.current) {
          setFatalError("Realtime users listener failed. See console.");
          setLoading(false);
        }
      }
    );

    return () => unsub();
  }, [usersQuery, authUser]);

  useEffect(() => {
    if (!authUser?.id) return;
    const userRef = doc(db, "users", authUser.id);
    const unsub = onSnapshot(
      userRef,
      (snap) => {
        try {
          if (!snap.exists()) return;
          const sanitized = sanitizeDoc(snap.id, snap.data() || {});
          if (isMounted.current) {
            setCurrentUser(sanitized);
            setWorkoutsInput((prev) => (prev === "" ? sanitized.workouts.join(", ") : prev));
            setGoalsInput((prev) => (prev === "" ? sanitized.goals.join(", ") : prev));
          }
        } catch (e) {
          console.error("currentUser snapshot error", e);
          if (isMounted.current) setFatalError("Error reading your profile. See console.");
        }
      },
      (err) => {
        console.error("currentUser onSnapshot error:", err);
        if (isMounted.current) setFatalError("Realtime profile listener failed. See console.");
      }
    );

    return () => unsub();
  }, [db, authUser?.id]);

  useEffect(() => {
    if (usersFromDb && usersFromDb.length > 0) {
      setUsers(usersFromDb);
    } else {
      const seeded = sampleUsers.map((u, idx) => ({
        id: `sample-${idx + 1}`,
        displayName: u.displayName,
        goals: Array.isArray(u.goals) ? u.goals : [],
        workouts: Array.isArray(u.workouts) ? u.workouts : [],
        workoutLog: Array.isArray(u.workoutLog) ? u.workoutLog : [],
      }));
      setUsers(seeded);
    }
  }, [usersFromDb]);

 
  useEffect(() => {
    if (!currentUser || !users.length) {
      setMatches([]);
      return;
    }

    if (recomputeTimer.current) clearTimeout(recomputeTimer.current);
    recomputeTimer.current = setTimeout(() => {
      try {
        if (users.length > 5000) {
          console.warn("Too many users to compute matches on client. Limit the query.");
          if (isMounted.current) setFatalError("Too many profiles to compute locally.");
          return;
        }

        const matched = matchBuddies(users, currentUser, {
          weightGoals: 0.5,
          weightWorkoutLog: 0.5,
          minMatches,
          windowDays,
        });
        if (isMounted.current) setMatches(matched);
      } catch (e) {
        console.error("Error computing matches:", e);
        if (isMounted.current) setFatalError("Error computing matches. See console.");
      }
    }, recomputeDebounceMs);

    return () => {
      if (recomputeTimer.current) {
        clearTimeout(recomputeTimer.current);
        recomputeTimer.current = null;
      }
    };
  }, [users, currentUser, recomputeDebounceMs, minMatches, windowDays]);

  async function saveProfileQuick() {
    if (!currentUser?.id) return;
    const newWorkouts = workoutsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const newGoals = goalsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const sameWorkouts = JSON.stringify(newWorkouts) === JSON.stringify(currentUser.workouts || []);
    const sameGoals = JSON.stringify(newGoals) === JSON.stringify(currentUser.goals || []);
    if (sameWorkouts && sameGoals) {
      alert("No changes to save.");
      return;
    }

    setSaving(true);
    try {
      const userRef = doc(db, "users", currentUser.id);
      await updateDoc(userRef, {
        workouts: newWorkouts,
        goals: newGoals,
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error("saveProfileQuick error", e);
      alert("Failed to save profile. See console.");
    } finally {
      if (isMounted.current) setSaving(false);
    }
  }

  async function seedSampleUsersToFirestore() {
    if (process.env.NODE_ENV === "production") {
      alert("Seeding disabled in production.");
      return;
    }
    if (!confirm("Seed sample users into Firestore? This creates demo user docs in your 'users' collection.")) return;
    try {
      for (const u of sampleUsers) {
        await addDoc(collection(db, "users"), {
          displayName: u.displayName,
          goals: u.goals,
          workouts: u.workouts,
          workoutLog: u.workoutLog,
          createdAt: new Date().toISOString(),
        });
      }
      alert("Sample users created. They will appear shortly.");
    } catch (e) {
      console.error("Failed to seed sample users:", e);
      alert("Seeding failed. See console.");
    }
  }


  if (fatalError) {
    return (
      <div className="min-h-[60vh] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 rounded p-6">
            <h3 className="font-semibold">Something went wrong</h3>
            <p className="mt-2 text-sm">{fatalError}</p>
            <p className="mt-3 text-xs text-gray-600 dark:text-gray-300">Check console for details or reload.</p>
          </div>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="min-h-[60vh] p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-900 rounded shadow p-6 text-center">
            <h3 className="text-lg font-semibold">Please log in to browse buddies</h3>
          </div>
        </div>
      </div>
    );
  }

  const usingFallback = usersFromDb.length === 0;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <div className="max-w-[1200px] mx-auto p-6 grid grid-cols-12 gap-6">
  
        <aside className="col-span-12 md:col-span-3 lg:col-span-3">
          <div className="sticky top-6 space-y-4">
            <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black dark:from-gray-900 dark:via-black dark:to-black rounded-lg p-4 shadow-lg">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                  {authUser?.displayName ? authUser.displayName[0].toUpperCase() : "U"}
                </div>
                <div>
                  <div className="font-semibold text-white">{authUser?.displayName || "You"}</div>
                  <div className="text-xs text-gray-300">{(authUser?.goals || []).slice(0, 2).join(", ") || "No goals set"}</div>
                </div>
              </div>

              <div className="mt-4 text-sm text-gray-300">
                <div className="mb-2">Quick profile</div>
                <input
                  value={workoutsInput}
                  onChange={(e) => setWorkoutsInput(e.target.value)}
                  placeholder="workouts — e.g., weightlifting"
                  className="w-full px-3 py-2 rounded-md bg-white/5 border border-white/6 text-sm placeholder-gray-300"
                />
                <input
                  value={goalsInput}
                  onChange={(e) => setGoalsInput(e.target.value)}
                  placeholder="goals — e.g., build muscle"
                  className="w-full mt-2 px-3 py-2 rounded-md bg-white/5 border border-white/6 text-sm placeholder-gray-300"
                />
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={saveProfileQuick}
                    disabled={saving}
                    className="flex-1 px-3 py-2 rounded-md bg-primary text-white text-sm hover:opacity-95 disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                  {process.env.NODE_ENV !== "production" && (
                    <button onClick={seedSampleUsersToFirestore} className="px-3 py-2 rounded-md border border-white/10 text-sm">
                      Seed
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-white/5 dark:bg-white/3 rounded-lg p-4 border border-white/6">
              <div className="text-xs text-gray-300 mb-2">Filters</div>
              <div className="flex flex-col gap-2">
                <button onClick={() => alert("Filter: All — (not implemented)")} className="text-sm text-gray-100 bg-white/5 py-2 rounded">
                  All goals
                </button>
                <button onClick={() => alert("Filter: Strength — (not implemented)")} className="text-sm text-gray-100 bg-white/5 py-2 rounded">
                  Strength
                </button>
                <button onClick={() => alert("Filter: Cardio — (not implemented)")} className="text-sm text-gray-100 bg-white/5 py-2 rounded">
                  Cardio
                </button>
              </div>
            </div>

            <div className="bg-transparent text-xs text-gray-400">
              <div>Showing: {usingFallback ? "demo users" : `${usersFromDb.length} profiles`}</div>
              <div>Matches: {matches.length}</div>
            </div>
          </div>
        </aside>

        <main className="col-span-12 md:col-span-9 lg:col-span-9">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold">Browse Buddies</h1>
              <div className="text-sm text-gray-500">{loading ? "Loading..." : `${matches.length} matches`}</div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {matches.length === 0 ? (
                <div className="rounded-lg bg-white/5 dark:bg-gray-900 border border-white/6 p-6 text-center text-gray-400">No matches yet</div>
              ) : (
                matches.map((m) => {
                  const u = m.user;
                  const recent = recentWorkoutsPreview(u);
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-4 p-4 rounded-lg bg-gradient-to-r from-white/5 to-white/3 border border-white/6 shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg">
                          {u.displayName ? u.displayName[0].toUpperCase() : "U"}
                        </div>

                        <div>
                          <div className="font-semibold text-white">{u.displayName || u.name || "Unnamed"}</div>
                          <div className="text-sm text-gray-300 mt-1">
                            <span className="font-medium text-gray-200">Goals:</span> {renderArray(u.goals, 3)}
                          </div>
                          <div className="text-sm text-gray-300 mt-1">
                            <span className="font-medium text-gray-200">Recent:</span> {recent}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end">
                        <div className="text-2xl font-extrabold text-white">{Math.round(m.score * 100)}%</div>
                        <div className="text-xs text-gray-400 mt-1">
                          Goals {Math.round((m.details?.goalsScore || 0) * 100)}% • Workouts {Math.round((m.details?.workoutScore || 0) * 100)}%
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            onClick={() => alert(`Buddy request sent to ${u.displayName || u.name || "user"}`)}
                            className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/10"
                          >
                            Connect
                          </button>
                          <button
                            onClick={() => alert(`${u.displayName || u.name || "User"} — ${ (u.goals||[]).join(", ") }`)}
                            className="px-3 py-1 rounded-md bg-white/5 text-white/90"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="text-xs text-gray-500">Matching by goals & recent workout patterns. No location required. Update profile to improve recommendations.</div>
          </div>
        </main>
      </div>
    </div>
  );
}
