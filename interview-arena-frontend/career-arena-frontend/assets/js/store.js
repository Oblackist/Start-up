/* Browser-side store (localStorage) shared by every page.
 *
 * This is the ONLY module that touches localStorage for app data.
 * Backend integration: replace the bodies of load()/save() with calls through
 * window.CareerArenaApi (assets/js/api.js); callers do not need to change.
 * Initial sample data comes from assets/js/seed-data.js.
 */
(function () {
  'use strict';
  var KEY = 'career_arena_ecosystem_v1';

  function read() {
    try { var r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
  }
  function write(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }
  /** Full state; seeds sample data on first visit and fills keys missing from older saves. */
  function load() {
    var seed = window.CareerArenaSeed ? window.CareerArenaSeed.defaultState() : {};
    var saved = read();
    if (!saved) { write(seed); return seed; }
    return Object.assign(seed, saved);
  }
  function save(state) { return write(state); }

  window.CareerArenaStore = { key: KEY, read: read, write: write, load: load, save: save };
})();
