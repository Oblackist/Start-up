/* Career Arena — API client (single door to the backend).
 *
 * Pages never call fetch() themselves; they call CareerArenaApi.<resource>.<action>().
 * - mode 'mock' (default): nothing leaves the browser. Auth calls succeed locally so the UI flow can be
 *   demonstrated; data calls reject with code NOT_IMPLEMENTED unless a mock is supplied.
 * - mode 'live': real HTTP to config.api.baseUrl using the paths in ENDPOINTS below.
 *
 * Contract (request/response shapes, error format): docs/API_CONTRACT.md
 * Every method returns a Promise. Errors are normalised to { status, code, message, details }.
 */
(function () {
  'use strict';
  var cfg = (window.CAREER_ARENA_CONFIG && window.CAREER_ARENA_CONFIG.api) || { mode: 'mock', baseUrl: '/api', timeoutMs: 15000 };

  /** Every backend route the frontend expects. Change a path here, nowhere else. */
  var ENDPOINTS = {
    auth: {
      login:          { method: 'POST', path: '/auth/login' },
      register:       { method: 'POST', path: '/auth/register' },
      logout:         { method: 'POST', path: '/auth/logout' },
      forgotPassword: { method: 'POST', path: '/auth/forgot-password' },
      resetPassword:  { method: 'POST', path: '/auth/reset-password' }
    },
    me:        { get: { method: 'GET', path: '/me' }, update: { method: 'PATCH', path: '/me' } },
    cv:        { get: { method: 'GET', path: '/cv' }, upload: { method: 'POST', path: '/cv', multipart: true } },
    matching:  { list: { method: 'GET', path: '/matching/vacancies' } },
    roadmap:   { get: { method: 'GET', path: '/roadmap' }, setTask: { method: 'PUT', path: '/roadmap/tasks/:id' } },
    speaking:  { sessions: { method: 'GET', path: '/speaking/sessions' }, create: { method: 'POST', path: '/speaking/sessions' } },
    interview: { sessions: { method: 'GET', path: '/interview/sessions' }, create: { method: 'POST', path: '/interview/sessions' } },
    courses:   { list: { method: 'GET', path: '/courses' }, setStatus: { method: 'PUT', path: '/courses/:id/status' } },
    branding:  { get: { method: 'GET', path: '/branding' }, decide: { method: 'POST', path: '/branding/suggestions/:id/decision' } },
    analytics: { summary: { method: 'GET', path: '/analytics/summary' } },
    notifications: {
      list: { method: 'GET', path: '/notifications' },
      markRead: { method: 'POST', path: '/notifications/:id/read' },
      markAllRead: { method: 'POST', path: '/notifications/read-all' }
    },
    settings:  { get: { method: 'GET', path: '/settings' }, update: { method: 'PATCH', path: '/settings' },
                 exportData: { method: 'POST', path: '/settings/export' }, deleteAccount: { method: 'DELETE', path: '/settings/account' } },
    examArena: { status: { method: 'GET', path: '/sync/exam-arena/status' }, results: { method: 'POST', path: '/sync/exam-arena/results' },
                 handoff: { method: 'POST', path: '/handoff/exam-arena' } }
  };

  function ApiError(status, code, message, details) {
    var e = new Error(message || code);
    e.status = status; e.code = code; e.details = details || null;
    return e;
  }

  function buildPath(path, params) {
    return path.replace(/:(\w+)/g, function (_, k) {
      if (!params || params[k] == null) throw ApiError(0, 'MISSING_PARAM', 'Missing path parameter: ' + k);
      return encodeURIComponent(params[k]);
    });
  }

  function request(ep, opts) {
    opts = opts || {};
    if (cfg.mode !== 'live') {
      return Promise.reject(ApiError(0, 'NOT_IMPLEMENTED', 'API is in mock mode (config.api.mode).'));
    }
    var url = cfg.baseUrl.replace(/\/$/, '') + buildPath(ep.path, opts.params);
    var headers = { 'Accept': 'application/json' };
    var init = { method: ep.method, credentials: 'include', headers: headers };
    if (opts.body != null) {
      if (ep.multipart) { init.body = opts.body; }           // FormData: browser sets the boundary
      else { headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.body); }
    }
    var ctrl = window.AbortController ? new AbortController() : null;
    if (ctrl) { init.signal = ctrl.signal; setTimeout(function () { ctrl.abort(); }, cfg.timeoutMs || 15000); }
    return fetch(url, init).then(function (res) {
      var ct = res.headers.get('content-type') || '';
      var parse = ct.indexOf('application/json') > -1 ? res.json() : Promise.resolve(null);
      return parse.then(function (data) {
        if (res.ok) return data;
        var err = (data && data.error) || {};
        throw ApiError(res.status, err.code || 'HTTP_' + res.status, err.message || res.statusText, err.details);
      });
    }, function (e) {
      throw ApiError(0, e && e.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK', 'Şəbəkə xətası. Bağlantını yoxlayın.');
    });
  }

  /* ---- Local stand-ins used only while mode === 'mock' (auth UI flow) ---- */
  function mockAuth(kind, body) {
    return new Promise(function (resolve, reject) {
      setTimeout(function () {
        if (kind === 'login' && body && body.password && body.password.length < 4) {
          return reject(ApiError(401, 'INVALID_CREDENTIALS', 'E-poçt və ya şifrə yanlışdır.'));
        }
        resolve({ ok: true, mock: true });
      }, 500);
    });
  }

  function call(group, action, opts) {
    var ep = ENDPOINTS[group][action];
    if (cfg.mode !== 'live' && group === 'auth') return mockAuth(action, opts && opts.body);
    return request(ep, opts);
  }

  var api = { mode: cfg.mode, endpoints: ENDPOINTS, ApiError: ApiError };
  Object.keys(ENDPOINTS).forEach(function (group) {
    api[group] = {};
    Object.keys(ENDPOINTS[group]).forEach(function (action) {
      if (ENDPOINTS[group][action].path) {
        api[group][action] = function (body, params) { return call(group, action, { body: body, params: params }); };
      }
    });
  });
  window.CareerArenaApi = api;
})();
