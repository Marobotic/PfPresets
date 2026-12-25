// Host shim: cactbot's runner expects a browser. Only a clock, timers and empty DOM lookups are needed.
var __now = 0, __timers = [], __timerId = 0;
(function (g) {
  var RealDate = g.Date;
  g.Date = class extends RealDate { constructor(...a) { if (a.length) super(...a); else super(__now); } static now() { return __now; } };
  g.window = g;
  g.setTimeout = (fn, ms) => { __timers.push({ id: ++__timerId, due: __now + (ms || 0), fn }); return __timerId; };
  g.clearTimeout = (id) => { __timers = __timers.filter((t) => t.id !== id); };
  g.setInterval = () => 0;
  g.clearInterval = () => {};
  g.addEventListener = () => {};
  g.document = { getElementById: () => null, addEventListener: () => {}, createElement: () => ({}) };
  g.location = { search: '', href: '' };
  g.navigator = { language: 'en' };
  g.__log = [];
  var log = (...a) => { if (g.__log.length < 200) g.__log.push(a.map(String).join(' ')); };
  g.console = { log, error: log, warn: log, assert: () => {}, info: log, debug: log };
})(globalThis);
globalThis.__setNow = (n) => { __now = n; };
// Runs at most one due timer so promise callbacks settle between timers, like a browser. Returns true if one ran.
globalThis.__tick = (n) => {
  let best = null;
  for (const t of __timers) if (t.due <= n && (!best || t.due < best.due || (t.due === best.due && t.id < best.id))) best = t;
  if (!best) { __now = n; return false; }
  __now = Math.max(__now, best.due); __timers = __timers.filter((t) => t !== best); best.fn(); return true;
};
globalThis.__nextDue = () => __timers.length ? Math.min(...__timers.map((t) => t.due)) : -1;
