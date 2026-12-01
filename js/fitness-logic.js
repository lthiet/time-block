// Pure helpers for the Fitness section (lifting log, progress, body weight), ported from Iron Log.
// Everything is a flat record list so it syncs through the same per-record store as habits:
//   programs  {id, name, order, exercises: [{id, name, kind?: 'time'}]}
//   sessions  {id: "<exercise>@<date>", ex, date, sets: [{weight, reps} | {weight, secs}]}
// An exercise is rep-based unless its kind is 'time' (planks, hangs, carries); its sets then hold
// seconds instead of reps, and the weight is optional.
//   weigh-ins {id: <date>, date, weight}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// Exercise ids are what sessions are keyed on; these match Iron Log's defaults so imported history lines up.
// Stamped 0 so a device that hasn't synced yet never overwrites the real programs with these.
export const DEFAULT_PROGRAMS = [
  { id: 'tue', name: 'Tuesday', order: 0, exercises: [{ id: 'front-squat', name: 'Front Squat' }, { id: 'bench', name: 'Bench Press' }, { id: 'pullup', name: 'Pull-ups' }], createdAt: 0, updatedAt: 0 },
  { id: 'thu', name: 'Thursday', order: 1, exercises: [{ id: 'deadlift', name: 'Deadlift' }, { id: 'ohp', name: 'Army Press' }, { id: 'db-row', name: 'One-arm DB Row' }], createdAt: 0, updatedAt: 0 },
];

// ---------------------------------------------------------------- cleaning

const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};
const cleanSet = (s) => {
  const weight = String(s?.weight ?? '').trim();
  const secs = String(s?.secs ?? '').trim();
  return secs ? { weight, secs } : { weight, reps: String(s?.reps ?? '').trim() };
};
/** A rep set needs weight and reps; a timed set only needs its duration. */
const isDone = (s) => (s.secs ? num(s.secs) > 0 : Boolean(s.weight && s.reps));
const cleanExercise = (e) => ({ id: String(e.id), name: String(e.name || ''), ...(e.kind === 'time' ? { kind: 'time' } : {}) });
export const isTimed = (ex) => ex?.kind === 'time';
const stamps = (x) => ({ createdAt: Number(x.createdAt) || 0, updatedAt: Number(x.updatedAt) || 0 });

export function cleanPrograms(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((p) => p && p.id).map((p, i) => ({
    id: String(p.id), name: String(p.name || ''), order: Number.isFinite(p.order) ? p.order : i,
    exercises: (Array.isArray(p.exercises) ? p.exercises : []).filter((e) => e && e.id).map(cleanExercise),
    ...stamps(p),
  }));
}

export function cleanSessions(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((s) => s && s.ex && DATE_RE.test(s.date || '')).map((s) => ({
    id: sessionId(s.ex, s.date), ex: String(s.ex), date: s.date,
    sets: (Array.isArray(s.sets) ? s.sets : []).map(cleanSet).filter(isDone),
    ...stamps(s),
  }));
}

export function cleanWeighins(list) {
  if (!Array.isArray(list)) return [];
  return list.filter((w) => w && DATE_RE.test(w.date || '')).map((w) => ({ id: w.date, date: w.date, weight: num(w.weight), ...stamps(w) }));
}

export const sessionId = (ex, date) => `${ex}@${date}`;
export const byDate = (a, b) => a.date.localeCompare(b.date);
export const sortPrograms = (programs) => [...programs].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));

// ---------------------------------------------------------------- programs and sessions

/** Index of the split day named after `today` ("Tuesday" on a Tuesday), or -1. */
export function todaysProgram(programs, today) {
  const name = new Date(`${today}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long' }).toLowerCase();
  return programs.findIndex((p) => p.name.trim().toLowerCase() === name);
}

/** Sessions of one exercise, oldest first. */
export const exerciseSessions = (sessions, ex) => sessions.filter((s) => s.ex === ex).sort(byDate);

/**
 * The exercises in your current splits, grouped by the split day each first appears in (days in order).
 * Exercises dropped from every split keep their history but get no chart. [{title, exercises: [{id, name}]}]
 */
export function progressGroups(programs) {
  const seen = new Set();
  return sortPrograms(programs).map((p) => ({
    title: p.name,
    exercises: p.exercises.filter((e) => !seen.has(e.id) && seen.add(e.id)),
  })).filter((g) => g.exercises.length);
}

export const maxWeight = (sets) => Math.max(0, ...sets.map((s) => num(s.weight)));

export const maxSecs = (sets) => Math.max(0, ...sets.map((s) => num(s.secs)));

/** 45 → "45s", 90 → "1:30", 3725 → "1:02:05". */
export function fmtDuration(secs) {
  const t = Math.round(num(secs));
  if (t < 60) return `${t}s`;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = String(t % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

/** "45", "45s", "1:30", "1m30s", "2m", "1.5m" → seconds; 0 when unreadable. */
export function parseDuration(text) {
  const t = String(text ?? '').trim().toLowerCase().replace(',', '.');
  if (!t) return 0;
  if (/^\d+(:\d{1,2}){1,2}$/.test(t)) return t.split(':').reduce((acc, p) => acc * 60 + Number(p), 0);
  const m = t.match(/^(?:(\d+(?:\.\d+)?)\s*h)?\s*(?:(\d+(?:\.\d+)?)\s*m(?:in)?)?\s*(?:(\d+(?:\.\d+)?)\s*s(?:ec)?)?$/);
  if (m && (m[1] || m[2] || m[3])) return Math.round((num(m[1]) * 3600) + (num(m[2]) * 60) + num(m[3]));
  return /^\d+(\.\d+)?$/.test(t) ? Math.round(Number(t)) : 0;
}

const setToText = (s) => {
  if (!s.secs) return `${s.weight}×${s.reps}`;
  return s.weight ? `${s.weight}×${fmtDuration(s.secs)}` : fmtDuration(s.secs);
};
export const setsToText = (sets) => (sets || []).map(setToText).join(' / ');

/**
 * "75×5 / 80x3" → [{weight:'75',reps:'5'}, {weight:'80',reps:'3'}]; timed sets read as "45s", "1:30"
 * or "20×45s" → {weight, secs}. Unreadable parts are dropped.
 */
export function textToSets(text) {
  return String(text || '').split('/').map((p) => {
    const part = p.trim();
    const m = part.match(/^([0-9.]+)\s*[×xX*]\s*([0-9]+)$/);
    if (m) return { weight: m[1], reps: m[2] };
    const w = part.match(/^([0-9.]+)\s*[×xX*]\s*(.+)$/);
    const secs = parseDuration(w ? w[2] : part);
    // A bare number is a rep count gone wrong, not a duration; timed sets carry a unit or a colon.
    if (!secs || !/[:hms]/i.test(w ? w[2] : part)) return null;
    return { weight: w ? w[1] : '', secs: String(secs) };
  }).filter(Boolean);
}

/**
 * Turn today's set inputs into session records: one per exercise that has at least one complete set.
 * `inputs` is {exerciseId: [{weight, reps, time}]}; exercises listed in `timed` read `time` (any
 * duration parseDuration understands) instead of reps.
 */
export function sessionsFromInputs(inputs, date, timed = new Set()) {
  return Object.entries(inputs).map(([ex, sets]) => {
    const done = sets.map((s) => (timed.has(ex)
      ? cleanSet({ weight: s.weight, secs: parseDuration(s.time) || '' })
      : cleanSet({ weight: s.weight, reps: s.reps }))).filter(isDone);
    return done.length ? { id: sessionId(ex, date), ex, date, sets: done } : null;
  }).filter(Boolean);
}

/** Replace or add records by id, keeping the others. */
export function upsert(items, records) {
  const next = new Map(records.map((r) => [r.id, r]));
  const out = items.map((x) => (next.has(x.id) ? { ...x, ...next.get(x.id) } : x));
  const have = new Set(items.map((x) => x.id));
  return out.concat(records.filter((r) => !have.has(r.id)));
}

// ---------------------------------------------------------------- charts

export const RANGES = [
  { key: '1m', label: '1M', months: 1 }, { key: '3m', label: '3M', months: 3 },
  { key: '6m', label: '6M', months: 6 }, { key: '1y', label: '1Y', months: 12 }, { key: 'all', label: 'All' },
];

export function rangeCutoff(key, today) {
  const r = RANGES.find((x) => x.key === key);
  if (!r || !r.months) return null;
  const [y, m, d] = today.split('-').map(Number);
  const c = new Date(y, m - 1 - r.months, d);
  return `${c.getFullYear()}-${String(c.getMonth() + 1).padStart(2, '0')}-${String(c.getDate()).padStart(2, '0')}`;
}

/** Entries are any {date, ...}; 'all' keeps everything. */
export function inRange(entries, key, today) {
  const cutoff = rangeCutoff(key, today);
  return cutoff ? entries.filter((e) => e.date >= cutoff) : entries;
}

/**
 * Exponential moving average weighted by real elapsed days, so the trend means the same thing
 * whether weigh-ins are daily or sporadic. A long gap gives alpha ~1, so the curve meets the new
 * reading instead of dragging a stale value across the gap. Null with fewer than 3 points.
 */
export function emaTrend(entries, tauDays = 7) {
  if (entries.length < 3) return null;
  const out = [entries[0].weight];
  for (let i = 1; i < entries.length; i++) {
    const dDays = (new Date(entries[i].date) - new Date(entries[i - 1].date)) / 86_400_000;
    const alpha = 1 - Math.exp(-Math.max(0, dDays) / tauDays);
    out.push(alpha * entries[i].weight + (1 - alpha) * out[i - 1]);
  }
  return out;
}

// ---------------------------------------------------------------- Iron Log import

/**
 * Convert Iron Log's data ({programs, history: {exId: [{date, sets}]}, bodyweight: [{date, weight}]},
 * from Firebase or its IndexedDB copy) into Fitness records.
 */
export function fromIronLog(src) {
  const programs = cleanPrograms((Array.isArray(src?.programs) ? src.programs : Object.values(isObj(src?.programs) ? src.programs : {}))
    .map((p, i) => ({ ...p, order: i, exercises: Array.isArray(p?.exercises) ? p.exercises : Object.values(p?.exercises || {}) })));
  const sessions = [];
  for (const [ex, list] of Object.entries(isObj(src?.history) ? src.history : {})) {
    for (const s of Array.isArray(list) ? list : Object.values(list || {})) {
      sessions.push({ ex, date: s?.date, sets: Array.isArray(s?.sets) ? s.sets : Object.values(s?.sets || {}) });
    }
  }
  const bw = Array.isArray(src?.bodyweight) ? src.bodyweight : Object.values(src?.bodyweight || {});
  return { programs, sessions: cleanSessions(sessions), weighins: cleanWeighins(bw) };
}

/**
 * Add imported records to `items`. A record already here wins (it was logged in this app, after
 * Iron Log), except one still stamped 0 (an untouched default), which the import replaces.
 * Returns {items, added}. Running it again adds nothing.
 */
export function mergeImport(items, imported, now) {
  const have = new Map(items.map((x) => [x.id, x]));
  let added = 0;
  const out = items.map((x) => {
    const imp = imported.find((r) => r.id === x.id);
    if (imp && !(x.updatedAt || x.createdAt)) { added++; return { ...imp, createdAt: now, updatedAt: now }; }
    return x;
  });
  for (const r of imported) {
    if (have.has(r.id)) continue;
    have.set(r.id, r);
    out.push({ ...r, createdAt: now, updatedAt: now });
    added++;
  }
  return { items: out, added };
}

/** Combine two Iron Log sources (Firebase and the local IndexedDB copy); `b` wins per date. */
export function combineIronLog(a, b) {
  const pick = (x, y) => [...new Map([...x, ...y].map((r) => [r.id, r])).values()];
  return {
    programs: b.programs.length ? b.programs : a.programs,
    sessions: pick(a.sessions, b.sessions),
    weighins: pick(a.weighins, b.weighins),
  };
}

// ---------------------------------------------------------------- backup file

/**
 * Moving Fitness data between devices by file, for a device that can't sign in to Google
 * (for example a work phone whose admin blocks personal accounts). The file holds each list's
 * records and deletions, so importing it merges exactly like a Drive sync: newest change wins.
 */
export const BACKUP_KIND = 'tracker-fitness';
const BACKUP_LISTS = { programs: cleanPrograms, sessions: cleanSessions, weighins: cleanWeighins };

function cleanDeleted(d) {
  const out = {};
  for (const [id, at] of Object.entries(isObj(d) ? d : {})) if (Number(at) > 0) out[id] = Number(at);
  return out;
}

/** `docs` is {programs, sessions, weighins}, each {items, deleted}. */
export function makeBackup(docs, now) {
  const out = { kind: BACKUP_KIND, version: 1, exportedAt: now };
  for (const k of Object.keys(BACKUP_LISTS)) out[k] = { items: docs[k]?.items || [], deleted: docs[k]?.deleted || {} };
  return out;
}

/** Parse a backup file's text into cleaned {programs, sessions, weighins}; throws if it isn't one. */
export function readBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file isn’t a Tracker fitness backup (not JSON).');
  }
  if (!isObj(data) || data.kind !== BACKUP_KIND) throw new Error('That file isn’t a Tracker fitness backup.');
  const out = {};
  for (const [k, clean] of Object.entries(BACKUP_LISTS)) {
    out[k] = { items: clean(data[k]?.items), deleted: cleanDeleted(data[k]?.deleted) };
  }
  return out;
}
