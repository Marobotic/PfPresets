// Host shim: cactbot's runner expects a browser. Only a clock, timers, empty DOM lookups and OverlayPlugin's call are needed.
var __now = 0, __timers = [], __timerId = 0;
(function (g) {
  var RealDate = g.Date;
  g.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(__now); } static now() { return __now; } };
  g.window = g;
  // Whole milliseconds and never none, as in a browser: a timeline asks again and again until the clock has moved on.
  g.setTimeout = (fn, ms) => { __timers.push({ id: ++__timerId, due: __now + Math.max(1, Math.trunc(ms || 0)), fn }); return __timerId; };
  g.clearTimeout = (id) => { __timers = __timers.filter((t) => t.id !== id); };
  g.setInterval = () => 0;
  g.clearInterval = () => {};
  g.addEventListener = () => {};
  g.document = { getElementById: () => null, addEventListener: () => {}, createElement: () => ({}) };
  g.location = { search: '', href: '' };
  g.navigator = { language: 'en' };
  g.URLSearchParams = class { get() { return null; } };
  // Only "getCombatants" gets an answer; __host is the plugin's.
  g.OverlayPluginApi = { ready: true, callHandler: (msg, cb) => { var a = g.__host ? g.__host(msg) : null; if (cb) cb(a); } };
  g.__log = [];
  var log = (...a) => { if (g.__log.length < 200) g.__log.push(a.map(String).join(' ')); };
  g.console = { log, error: log, warn: log, assert: (ok, ...a) => { if (!ok) log(...a); }, info: log, debug: log };
})(globalThis);
globalThis.__setNow = (n) => { __now = n; };
// Runs at most one due timer so promise callbacks settle between timers, like a browser. Returns true if one ran.
globalThis.__tick = (n) => {
  let best = null;
  for (const t of __timers) if (t.due <= n && (!best || t.due < best.due || (t.due === best.due && t.id < best.id))) best = t;
  if (!best) { __now = n; return false; }
  __now = Math.max(__now, best.due); __timers = __timers.filter((t) => t !== best); best.fn(); return true;
};
globalThis.__nextDue = () => { let due = -1; for (const t of __timers) if (due < 0 || t.due < due) due = t.due; return due; };
