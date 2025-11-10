// src/utils/matchBuddy.js
// Safe version — matches users based on fitness goals and workout log only

// ✅ Normalize any string safely (trim, lowercase)
function normString(s = "") {
  return (s || "").toString().trim().toLowerCase();
}

// ✅ Convert anything (string, array, null) to an array of strings
function toArray(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    return value
      .split(/[,;]/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  if (typeof value === "object") return Object.values(value);
  return [];
}

// ✅ Jaccard overlap for string arrays (0..1)
function jaccardOverlap(arrA = [], arrB = []) {
  const a = toArray(arrA).map(normString);
  const b = toArray(arrB).map(normString);
  if (!a.length || !b.length) return 0;

  const setA = new Set(a);
  const setB = new Set(b);
  let inter = 0;
  for (const x of setA) if (setB.has(x)) inter++;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : inter / union;
}

// ✅ Build frequency map from recent workout log entries
function buildFreqMap(workoutLog = [], windowDays = 30, now = new Date()) {
  const freq = Object.create(null);
  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - windowDays);

  for (const entry of toArray(workoutLog)) {
    const type = normString(entry?.type || entry?.workout || "");
    if (!type) continue;
    if (entry.date) {
      const d = new Date(entry.date);
      if (isFinite(d) && d < cutoff) continue; // skip older than window
    }
    freq[type] = (freq[type] || 0) + 1;
  }

  return freq;
}

// ✅ Cosine similarity between two frequency maps
function cosineSim(mapA, mapB) {
  const keys = new Set([...Object.keys(mapA || {}), ...Object.keys(mapB || {})]);
  let dot = 0,
    normA = 0,
    normB = 0;
  for (const k of keys) {
    const a = mapA[k] || 0;
    const b = mapB[k] || 0;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ✅ Compute workout similarity (cosine on logs or fallback to Jaccard on workouts)
function workoutLogSimilarity(me, other, opts = {}) {
  const { windowDays = 30 } = opts;
  const meLog = Array.isArray(me?.workoutLog) ? me.workoutLog : null;
  const otherLog = Array.isArray(other?.workoutLog) ? other.workoutLog : null;

  if (meLog && otherLog && meLog.length && otherLog.length) {
    const mapA = buildFreqMap(meLog, windowDays);
    const mapB = buildFreqMap(otherLog, windowDays);
    return cosineSim(mapA, mapB);
  }

  // fallback to declared workouts[]
  const meWorkouts = toArray(me?.workouts);
  const otherWorkouts = toArray(other?.workouts);
  return jaccardOverlap(meWorkouts, otherWorkouts);
}

/**
 * ✅ matchBuddies
 * @param {Array} allUsers - all user profiles
 * @param {Object} me - current user
 * @param {Object} opts - weights and params
 */
export function matchBuddies(allUsers = [], me = {}, opts = {}) {
  const {
    weightGoals = 0.5,
    weightWorkoutLog = 0.5,
    minMatches = 5,
    excludeSelf = true,
    windowDays = 30,
  } = opts;

  const candidates = (allUsers || []).filter((u) =>
    excludeSelf ? u.id !== me.id : true
  );

  const result = [];

  for (const u of candidates) {
    try {
      const goalsScore = jaccardOverlap(me.goals || [], u.goals || []);
      const workoutScore = workoutLogSimilarity(me, u, { windowDays });

      const score =
        goalsScore * weightGoals + workoutScore * weightWorkoutLog;

      result.push({
        user: u,
        score: Number(score.toFixed(3)),
        details: {
          goalsScore: Number(goalsScore.toFixed(3)),
          workoutScore: Number(workoutScore.toFixed(3)),
        },
      });
    } catch (err) {
      console.warn("Skipping invalid user entry:", u?.id, err);
    }
  }

  result.sort((a, b) => b.score - a.score);
  return result.slice(0, Math.max(minMatches, result.length));
}
