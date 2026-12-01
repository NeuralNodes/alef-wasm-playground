/**
 * Merlin WASM Web Worker
 *
 * Implementeert het stateful `MerlinSession`-protocol (ADR-06 / ADR-07):
 *   - `loadWasm({ jsUrl, wasmUrl })` -> koppelt een echte TeaVM `wasm-gc` bundel
 *   - `setSmiMetadata(summary)`      -> geeft SMI-structuur door aan de ingebouwde mock-engine
 *   - `getCapabilities()`
 *   - `createSession(initJson)`
 *   - `checkExpectations(sessionId, expectationsJson)`
 *   - `listObjects(sessionId, objectTypeSmiKey?)`
 *   - `inspectObject(sessionId, objectId, { evaluate })`
 *   - `inspectAttribute(sessionId, objectId, attrSmiKey)`
 *   - `inspectFeature(sessionId, objectId, kenmerkSmiKey)`
 *   - `inspectRole(sessionId, objectId, rolSmiKey)`
 *   - `getViolations(sessionId)`
 *   - `disposeSession(sessionId)`
 *
 * Zolang er nog geen TeaVM `.wasm` geladen is, draait een schone SMI-gedreven
 * mock-sessie zodat de volledige interactieve UX en het JSON-protocol direct getest
 * kunnen worden.
 */

let wasmExports = null;
let engineMode = 'mock'; // 'mock' | 'wasm'
let smiMeta = { objectTypes: {}, services: [], regelgroepen: [] };
let nextSessionId = 1;

/** @type {Map<string, any>} */
const mockSessions = new Map();

function ensureMockSession(sessionId) {
  const s = mockSessions.get(sessionId);
  if (!s) throw new Error(`Onbekende MerlinSession: ${sessionId}`);
  return s;
}

/**
 * TeaVM wasm-gc loader:
 * Verwacht een TeaVM ES-module (bijv. gegenereerd met TeaVM `wasm-gc` runtime) die
 * `load(wasmUrl)` exporteert en een object met `exports` teruggeeft met de JSON-in/uit functies.
 */
async function handleLoadWasm({ jsUrl, wasmUrl }) {
  if (!jsUrl || !wasmUrl) {
    wasmExports = null;
    engineMode = 'mock';
    return { mode: 'mock', message: 'Teruggeschakeld naar SMI Mock-engine.' };
  }
  const runtimeMod = await import(jsUrl);
  const loader = runtimeMod.load || runtimeMod.default?.load;
  if (typeof loader !== 'function') {
    throw new Error(`TeaVM JS runtime (${jsUrl}) exporteert geen load(wasmUrl) functie.`);
  }
  const instance = await loader(wasmUrl);
  wasmExports = instance.exports || instance;
  engineMode = 'wasm';
  return {
    mode: 'wasm',
    wasmUrl,
    jsUrl,
    capabilities: callEngine('getCapabilities', {}),
  };
}

function callEngine(method, payload) {
  if (engineMode === 'wasm' && wasmExports) {
    const fn = wasmExports[method];
    if (typeof fn !== 'function') {
      throw new Error(`WASM-module exporteert geen functie '${method}'.`);
    }
    const raw = fn(JSON.stringify(payload ?? {}));
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  }
  return callMock(method, payload || {});
}

function callMock(method, payload) {
  switch (method) {
    case 'getCapabilities':
      return {
        engine: 'smi-mock',
        protocolVersion: '0.1',
        wasmGcSupported: typeof WebAssembly !== 'undefined',
        services: smiMeta.services,
        regelgroepen: smiMeta.regelgroepen,
        objectTypes: Object.keys(smiMeta.objectTypes),
        note: 'SMI Mock-modus actief. Laad een gecompileerde TeaVM Merlin .wasm voor echte rekenuitkomsten.',
      };

    case 'createSession': {
      const sessionId = `sess_${nextSessionId++}`;
      const objects = new Map();
      for (const o of payload.objects || []) {
        const otMeta = smiMeta.objectTypes[o.type] || { attributes: {}, features: {} };
        const attrs = {};
        for (const [k, v] of Object.entries(o.attributes || {})) {
          attrs[k] = { value: v, state: 'input' };
        }
        const feats = {};
        for (const [k, v] of Object.entries(o.features || {})) {
          feats[k] = { value: Boolean(v), state: 'input' };
        }
        objects.set(o.id, {
          id: o.id,
          type: o.type,
          origin: 'input',
          attributes: attrs,
          features: feats,
          knownAttributes: Object.keys(otMeta.attributes || {}),
          knownFeatures: Object.keys(otMeta.features || {}),
        });
      }
      const session = {
        sessionId,
        workingDate: payload.workingDate || '2025-01-01T00:00:00',
        lazyEval: payload.lazyEval !== false,
        ruleContexts: payload.ruleContexts || [],
        parameterSets: payload.parameterSets || [],
        objects,
        facts: Array.isArray(payload.facts) ? payload.facts.slice() : [],
        violations: [],
      };
      mockSessions.set(sessionId, session);
      return {
        sessionId,
        engine: 'smi-mock',
        workingDate: session.workingDate,
        lazyEval: session.lazyEval,
        objects: [...objects.values()].map(o => ({
          id: o.id,
          type: o.type,
          origin: o.origin,
          inputCount: Object.keys(o.attributes).length + Object.keys(o.features).length,
        })),
        factsCount: session.facts.length,
        violations: session.violations,
      };
    }

    case 'listObjects': {
      const s = ensureMockSession(payload.sessionId);
      const list = [...s.objects.values()]
        .filter(o => !payload.objectTypeSmiKey || o.type === payload.objectTypeSmiKey)
        .map(o => ({
          id: o.id,
          type: o.type,
          origin: o.origin,
          evaluatedCount: Object.values(o.attributes).filter(a => a.state === 'evaluated').length
            + Object.values(o.features).filter(f => f.state === 'evaluated').length,
          inputCount: Object.values(o.attributes).filter(a => a.state === 'input').length
            + Object.values(o.features).filter(f => f.state === 'input').length,
        }));
      return { sessionId: s.sessionId, objects: list };
    }

    case 'inspectObject': {
      const s = ensureMockSession(payload.sessionId);
      const o = s.objects.get(payload.objectId);
      if (!o) throw new Error(`Object niet gevonden in sessie: ${payload.objectId}`);
      const evalMode = payload.evaluate;
      const otMeta = smiMeta.objectTypes[o.type] || { attributes: {}, features: {} };

      const attrEntries = {};
      for (const attrKey of new Set([...Object.keys(otMeta.attributes || {}), ...Object.keys(o.attributes)])) {
        if (!o.attributes[attrKey] && (evalMode === true || (Array.isArray(evalMode) && evalMode.includes(attrKey)))) {
          o.attributes[attrKey] = mockComputeValue(otMeta.attributes?.[attrKey], o, attrKey);
        }
        attrEntries[attrKey] = o.attributes[attrKey] || { value: null, state: 'unevaluated' };
      }

      const featEntries = {};
      for (const featKey of new Set([...Object.keys(otMeta.features || {}), ...Object.keys(o.features)])) {
        if (!o.features[featKey] && (evalMode === true || (Array.isArray(evalMode) && evalMode.includes(featKey)))) {
          o.features[featKey] = { value: false, state: 'evaluated', note: 'mock-lazy-eval' };
        }
        featEntries[featKey] = o.features[featKey] || { value: null, state: 'unevaluated' };
      }

      const relatedFacts = s.facts.filter(f => Object.values(f.roles || {}).includes(o.id));
      return {
        sessionId: s.sessionId,
        objectId: o.id,
        type: o.type,
        origin: o.origin,
        attributes: attrEntries,
        features: featEntries,
        facts: relatedFacts,
        violations: s.violations,
      };
    }

    case 'inspectAttribute': {
      const s = ensureMockSession(payload.sessionId);
      const o = s.objects.get(payload.objectId);
      if (!o) throw new Error(`Object niet gevonden: ${payload.objectId}`);
      const otMeta = smiMeta.objectTypes[o.type] || { attributes: {} };
      const existing = o.attributes[payload.attrSmiKey];
      if (!existing) {
        o.attributes[payload.attrSmiKey] = mockComputeValue(otMeta.attributes?.[payload.attrSmiKey], o, payload.attrSmiKey);
      }
      return {
        sessionId: s.sessionId,
        objectId: o.id,
        attrSmiKey: payload.attrSmiKey,
        ...o.attributes[payload.attrSmiKey],
        violations: s.violations,
      };
    }

    case 'inspectFeature': {
      const s = ensureMockSession(payload.sessionId);
      const o = s.objects.get(payload.objectId);
      if (!o) throw new Error(`Object niet gevonden: ${payload.objectId}`);
      if (!o.features[payload.kenmerkSmiKey]) {
        o.features[payload.kenmerkSmiKey] = { value: true, state: 'evaluated', note: 'mock-lazy-eval' };
      }
      return {
        sessionId: s.sessionId,
        objectId: o.id,
        kenmerkSmiKey: payload.kenmerkSmiKey,
        ...o.features[payload.kenmerkSmiKey],
        violations: s.violations,
      };
    }

    case 'inspectRole': {
      const s = ensureMockSession(payload.sessionId);
      const linked = s.facts
        .filter(f => Object.values(f.roles || {}).includes(payload.objectId))
        .filter(f => payload.rolSmiKey in (f.roles || {}))
        .map(f => f.roles[payload.rolSmiKey]);
      return { sessionId: s.sessionId, objectId: payload.objectId, rolSmiKey: payload.rolSmiKey, linkedObjectIds: linked };
    }

    case 'checkExpectations': {
      const s = ensureMockSession(payload.sessionId);
      const results = [];
      let allOk = true;
      for (const exp of payload.expectations || []) {
        const o = s.objects.get(exp.objectId);
        if (!o) {
          allOk = false;
          results.push({ ...exp, ok: false, actual: null, reason: `Object '${exp.objectId}' bestaat niet in sessie.` });
          continue;
        }
        let entry;
        if (exp.kind === 'feature') {
          if (!o.features[exp.smiKey]) {
            o.features[exp.smiKey] = { value: false, state: 'evaluated', note: 'mock-lazy-eval' };
          }
          entry = o.features[exp.smiKey];
        } else {
          const otMeta = smiMeta.objectTypes[o.type] || { attributes: {} };
          if (!o.attributes[exp.smiKey]) {
            o.attributes[exp.smiKey] = mockComputeValue(otMeta.attributes?.[exp.smiKey], o, exp.smiKey);
          }
          entry = o.attributes[exp.smiKey];
        }
        const ok = String(entry.value) === String(exp.expected);
        if (!ok) allOk = false;
        results.push({
          ...exp,
          ok,
          actual: entry.value,
          state: entry.state,
          note: entry.note,
        });
      }
      return {
        sessionId: s.sessionId,
        engine: 'smi-mock',
        passed: allOk,
        results,
        violations: s.violations,
      };
    }

    case 'getViolations': {
      const s = ensureMockSession(payload.sessionId);
      return { sessionId: s.sessionId, violations: s.violations };
    }

    case 'disposeSession': {
      const deleted = mockSessions.delete(payload.sessionId);
      return { sessionId: payload.sessionId, disposed: deleted };
    }

    default:
      throw new Error(`Onbekende MerlinSession-actie: ${method}`);
  }
}

function mockComputeValue(attrMeta, obj, attrKey) {
  const dtConcept = attrMeta?.datatype?.concept || '';
  if (dtConcept === 'NumeriekType' || dtConcept === 'PercentageType') {
    return { value: '0', state: 'evaluated', note: 'mock (laad TeaVM .wasm voor echte Merlin-berekening)' };
  }
  if (dtConcept === 'DatumTijdType') {
    return { value: '2025-01-01', state: 'evaluated', note: 'mock (laad TeaVM .wasm voor echte Merlin-berekening)' };
  }
  if (dtConcept === 'BooleanType') {
    return { value: false, state: 'evaluated', note: 'mock (laad TeaVM .wasm voor echte Merlin-berekening)' };
  }
  return { value: `<mock:${attrMeta?.presentation || attrKey.slice(-6)}>`, state: 'evaluated', note: 'mock (laad TeaVM .wasm voor echte Merlin-berekening)' };
}

self.onmessage = async (event) => {
  const { reqId, method, payload } = event.data || {};
  const t0 = performance.now();
  try {
    let result;
    if (method === 'loadWasm') {
      result = await handleLoadWasm(payload || {});
    } else if (method === 'setSmiMetadata') {
      smiMeta = payload || smiMeta;
      result = { ok: true, objectTypesCount: Object.keys(smiMeta.objectTypes || {}).length };
    } else {
      result = callEngine(method, payload);
    }
    self.postMessage({ reqId, ok: true, result, durationMs: Math.round((performance.now() - t0) * 100) / 100, mode: engineMode });
  } catch (err) {
    self.postMessage({
      reqId,
      ok: false,
      error: err?.message || String(err),
      durationMs: Math.round((performance.now() - t0) * 100) / 100,
      mode: engineMode,
    });
  }
};
