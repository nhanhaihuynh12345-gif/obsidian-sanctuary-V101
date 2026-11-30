/* OISA Core v1.0 — additive foundation for Obsidian Sanctuary.
 * No legacy keys are read-modified or deleted by this module.
 */
(function (global) {
  'use strict';
  const VERSION = '1.0.0';
  const listeners = new Map();
  const registry = new Map();

  function on(eventName, handler) {
    if (typeof handler !== 'function') throw new TypeError('handler must be a function');
    if (!listeners.has(eventName)) listeners.set(eventName, new Set());
    listeners.get(eventName).add(handler);
    return () => listeners.get(eventName)?.delete(handler);
  }
  function emit(eventName, detail) {
    (listeners.get(eventName) || []).forEach(fn => {
      try { fn(detail); } catch (error) { console.error('[OISA event]', eventName, error); }
    });
  }
  function registerModule(name, module) {
    if (!/^[a-z][a-z0-9-]{1,40}$/.test(name)) throw new TypeError('Invalid module name');
    if (registry.has(name)) throw new Error('Module already registered: ' + name);
    registry.set(name, Object.freeze({ ...module, name }));
    emit('module:registered', { name });
    return registry.get(name);
  }
  function getModules() { return Array.from(registry.values()); }
  function createRequest(action, payload, model) {
    return {
      protocolVersion: '1.0',
      requestId: (global.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'req-' + Date.now() + '-' + Math.random().toString(16).slice(2),
      action,
      model: model || undefined,
      payload: payload || {}
    };
  }

  const OISA = global.OISA || {};
  OISA.version = VERSION;
  OISA.events = Object.freeze({ on, emit });
  OISA.modules = Object.freeze({ register: registerModule, list: getModules });
  OISA.api = Object.freeze({ createRequest });
  OISA.legacy = Object.freeze({
    evidenceKey: 'obsidian_sanctuary_v400_evidence_log',
    inspectEvidence() {
      try {
        const raw = global.localStorage.getItem(this.evidenceKey);
        if (!raw) return { exists: false, valid: true, count: 0 };
        const value = JSON.parse(raw);
        return { exists: true, valid: Array.isArray(value), count: Array.isArray(value) ? value.length : 0 };
      } catch (_) { return { exists: true, valid: false, count: null }; }
    }
  });
  OISA.init = function () {
    if (OISA._initialized) return OISA;
    OISA._initialized = true;
    registerModule('legacy-chat', { status: 'preserved', description: 'Existing two-flow chat experience' });
    registerModule('seven-stages', { status: 'preserved', description: 'Existing seven-stage framework' });
    registerModule('camera', { status: 'preserved', description: 'Existing opt-in local face expression feature' });
    registerModule('dashboard', { status: 'preserved', description: 'Existing MI / autonomy / support dashboard' });
    registerModule('evidence-export', { status: 'preserved', description: 'Existing JSON / CSV evidence export' });
    registerModule('osar-engine', { status: 'foundation', description: 'Observe, Sense, Assess, Respond; user-confirmed only' });
    registerModule('safety-gate', { status: 'foundation', description: 'Conservative local signal check; not diagnosis' });
    OISA.events.emit('oisa:ready', { version: VERSION, legacy: OISA.legacy.inspectEvidence() });
    return OISA;
  };
  global.OISA = OISA;
})(window);
