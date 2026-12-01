/**
 * Promise-based client voor de Merlin WASM Web Worker.
 * Logt elke JSON-aanroep + response + duur voor de WASM Protocol Inspector.
 */

export class MerlinClient {
  constructor(onProtocolLog) {
    this.worker = new Worker(new URL('./merlin-worker.js', import.meta.url), { type: 'module' });
    this.nextReqId = 1;
    this.pending = new Map();
    this.mode = 'mock';
    this.onProtocolLog = onProtocolLog || (() => {});
    this.protocolLog = [];

    this.worker.onmessage = (event) => {
      const { reqId, ok, result, error, durationMs, mode } = event.data || {};
      if (mode) this.mode = mode;
      const entry = this.pending.get(reqId);
      if (!entry) return;
      this.pending.delete(reqId);

      const logItem = {
        reqId,
        time: new Date().toLocaleTimeString(),
        method: entry.method,
        request: entry.payload,
        ok,
        response: ok ? result : { error },
        durationMs,
        mode: this.mode,
      };
      this.protocolLog.unshift(logItem);
      if (this.protocolLog.length > 60) this.protocolLog.pop();
      this.onProtocolLog(this.protocolLog, this.mode);

      if (ok) entry.resolve(result);
      else entry.reject(new Error(error || 'Worker fout'));
    };

    this.worker.onerror = (err) => {
      for (const [, entry] of this.pending) {
        entry.reject(new Error(err.message || 'Web Worker crash'));
      }
      this.pending.clear();
    };
  }

  call(method, payload = {}) {
    const reqId = this.nextReqId++;
    return new Promise((resolve, reject) => {
      this.pending.set(reqId, { method, payload, resolve, reject });
      this.worker.postMessage({ reqId, method, payload });
    });
  }

  syncSmiIndex(index) {
    const objectTypes = {};
    for (const ot of index.objectTypes) {
      const attrs = {};
      const feats = {};
      for (const el of ot.elem || []) {
        if (el.concept === 'Attribuut') attrs[el.id] = { presentation: el.presentation, datatype: el.datatype };
        if (el.concept === 'Kenmerk') feats[el.id] = { presentation: el.presentation };
      }
      objectTypes[ot.id] = { presentation: ot.presentation, attributes: attrs, features: feats };
    }
    return this.call('setSmiMetadata', {
      services: index.services.map(s => ({ id: s.id, presentation: s.presentation })),
      regelgroepen: index.regelgroepen.map(r => ({ id: r.id, presentation: r.presentation })),
      objectTypes,
    });
  }

  loadWasm(jsUrl, wasmUrl) {
    const absJs = jsUrl ? new URL(jsUrl, window.location.href).href : jsUrl;
    const absWasm = wasmUrl ? new URL(wasmUrl, window.location.href).href : wasmUrl;
    return this.call('loadWasm', { jsUrl: absJs, wasmUrl: absWasm });
  }
  getCapabilities() { return this.call('getCapabilities', {}); }
  createSession(initPayload) { return this.call('createSession', initPayload); }
  checkExpectations(sessionId, expectations) { return this.call('checkExpectations', { sessionId, expectations }); }
  listObjects(sessionId, objectTypeSmiKey) { return this.call('listObjects', { sessionId, objectTypeSmiKey }); }
  inspectObject(sessionId, objectId, opts = { evaluate: false }) { return this.call('inspectObject', { sessionId, objectId, ...opts }); }
  inspectAttribute(sessionId, objectId, attrSmiKey) { return this.call('inspectAttribute', { sessionId, objectId, attrSmiKey }); }
  inspectFeature(sessionId, objectId, kenmerkSmiKey) { return this.call('inspectFeature', { sessionId, objectId, kenmerkSmiKey }); }
  inspectRole(sessionId, objectId, rolSmiKey) { return this.call('inspectRole', { sessionId, objectId, rolSmiKey }); }
  checkConsistency(sessionId) { return this.call('checkConsistency', { sessionId }); }
  getViolations(sessionId) { return this.call('getViolations', { sessionId }); }
  disposeSession(sessionId) { return this.call('disposeSession', { sessionId }); }
}
