/**
 * Interactieve Unit-Test & Live Debug-Inspector UI (ADR-06 / ADR-07).
 *
 * Ontworpen voor snelle, foutloze executie:
 *  - Eén heldere bovenbalk: kies een WASM-compatibele SMI TestSet (of rijke WASM-demo) + TestGeval → klik ▶ Run
 *  - Ondersteunt zowel het draaien van een volledige TestSet (alle TestGevallen in één klik) als live lazy inspectie
 *  - Actieve Regelgroepen & Parametersets als schone chip-lijst met zoekbare picker (gegroepeerd op WASM-beschikbaarheid)
 *  - Inklapbare WASM-instellingen (geen permanente URL-rommel in beeld)
 */

import { esc } from './smi-renderer.js';

const WKD = '91ada6ff-f45e-4b59-8f7e-7fa6c3590a24_ALEF_Testen.RegelsMetdagsoorten__';
const GEG = '0ee82fa4-d058-4165-ad5a-d5321eff906c_ALEF_Testen.gegevens__';
const REG = 'e29bcd0a-0a79-44cd-98ad-21833e17818b_ALEF_Testen.regels__';

const WASM_PRESETS = [
  {
    id: 'werkdagen',
    label: 'WerkdagenTest — Datums & Dagsoorten',
    badge: 'RegelsMetDagsoorten',
    serviceScopeId: WKD + '4887577146291511218',
    description: 'Berekent vervaldag, dagtekening en werkdagen/dinsdagen met Parameterset + BigRational.',
    workingDate: '2021-01-01T00:00:00',
    ruleContexts: [WKD + '2451177311546257571'],
    parameterSets: [WKD + '1621717511611314632'],
    objects: [
      {
        id: 'b1',
        type: WKD + '2451177311546257606',
        attributes: [
          { key: WKD + '2451177311560246606', value: '2021-01-01' },
          { key: WKD + '4887577146291511418', value: '12' },
        ],
        features: [],
      },
    ],
    facts: [],
    expectations: [
      { objectId: 'b1', kind: 'attribute', smiKey: WKD + '2451177311560246667', expected: '2021-01-19' },
      { objectId: 'b1', kind: 'attribute', smiKey: WKD + '1286640424976257962', expected: '2021-01-22' },
      { objectId: 'b1', kind: 'attribute', smiKey: WKD + '1286640424976258054', expected: '2021-01-26' },
      { objectId: 'b1', kind: 'attribute', smiKey: WKD + '2451177311546257650', expected: '12' },
    ],
  },
  {
    id: 'testmodel1',
    label: 'TestModel 1 — Meervoudige objecten, Rollen & Objectcreatie',
    badge: 'TestRegels 1',
    serviceScopeId: '',
    description: 'Donald Duck creëert Huisdier "Pluto" + feit "baasje van"; Rataplan creëert Persoon "Lucky Luke" + feit "aanval op"; Mickey Mouse is via invoerfeit baasje van Fikkie.',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '5308915033918683370'],
    parameterSets: [],
    objects: [
      {
        id: 'p1',
        type: GEG + '5308915033918683372',
        attributes: [{ key: GEG + '5308915033918683423', value: 'Donald Duck' }],
        features: [],
      },
      {
        id: 'p2',
        type: GEG + '5308915033918683372',
        attributes: [{ key: GEG + '5308915033918683423', value: 'Mickey Mouse' }],
        features: [],
      },
      {
        id: 'h1',
        type: GEG + '5308915033918683392',
        attributes: [{ key: GEG + '1165937504481329139', value: 'Fikkie' }],
        features: [],
      },
      {
        id: 'r1',
        type: GEG + '7593368399143898989',
        attributes: [{ key: GEG + '7593368399143900090', value: 'Rataplan' }],
        features: [],
      },
    ],
    facts: [
      {
        type: GEG + '5308915033918707770',
        roles: {
          [GEG + '5308915033918708060']: 'p2',
          [GEG + '5308915033918710721']: 'h1',
        },
      },
    ],
    expectations: [
      { objectId: 'p1', kind: 'attribute', smiKey: GEG + '9052835307407339830', expected: 'true' },
      { objectId: 'p2', kind: 'attribute', smiKey: GEG + '9052835307407339830', expected: 'true' },
      { objectId: 'r1', kind: 'attribute', smiKey: GEG + '8763443231227320226', expected: 'true' },
      { objectId: 'p1', kind: 'roleCount', smiKey: GEG + '5308915033918710721', expected: '1' },
      { objectId: 'r1', kind: 'roleCount', smiKey: GEG + '9052835307407338505', expected: '1' },
      { objectId: '', kind: 'objectCount', smiKey: GEG + '5308915033918683392', expected: '2' },
    ],
  },
  {
    id: 'testmodel2',
    label: 'TestModel 2 — Enums, Hiërarchie-rollen & Objectcreatie',
    badge: 'TestRegels 2',
    serviceScopeId: '',
    description: 'Werknemers met enum Vervoerswijze (OV / Fiets / Skateboard) + zelf-referentie "onderknuppel" → creëert live TegemoetkomingObj (100 en 250).',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '4936105317114451603'],
    parameterSets: [],
    objects: [
      {
        id: 'w1',
        type: GEG + '4936105317114451334',
        attributes: [{ key: GEG + '4936105317114454756', value: 'OV' }],
        features: [],
      },
      {
        id: 'w2',
        type: GEG + '4936105317114451334',
        attributes: [{ key: GEG + '4936105317114454756', value: 'Fiets' }],
        features: [],
      },
      {
        id: 'w3',
        type: GEG + '4936105317114451334',
        attributes: [{ key: GEG + '4936105317114454756', value: 'Skateboard' }],
        features: [],
      },
    ],
    facts: [
      {
        type: GEG + '8220867309770704303',
        roles: {
          [GEG + '8220867309770704305']: 'w1',
          [GEG + '8220867309770704335']: 'w2',
        },
      },
    ],
    expectations: [
      { objectId: 'w1', kind: 'roleCount', smiKey: GEG + '4936105317114451706', expected: '1' },
      { objectId: 'w2', kind: 'roleCount', smiKey: GEG + '4936105317114451706', expected: '1' },
      { objectId: 'w3', kind: 'roleCount', smiKey: GEG + '4936105317114451706', expected: '0' },
      { objectId: '', kind: 'objectCount', smiKey: GEG + '4936105317114451506', expected: '2' },
    ],
  },
  {
    id: 'huis_consistentie',
    label: 'Huis — Consistentieregel',
    badge: 'Huis',
    serviceScopeId: '',
    description: 'Consistentieregel "Een schuurtje is geen huis" (woonoppervlak ≥ 10 én aantal ramen ≥ 2): villa is consistent, schuurtje is inconsistent.',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '5456517146936294913'],
    parameterSets: [],
    objects: [
      {
        id: 'villa',
        type: GEG + '5456517146936293378',
        attributes: [
          { key: GEG + '5456517146936293408', value: '50' },
          { key: GEG + '5456517146936293566', value: '4' },
        ],
        features: [],
      },
      {
        id: 'schuurtje',
        type: GEG + '5456517146936293378',
        attributes: [
          { key: GEG + '5456517146936293408', value: '6' },
          { key: GEG + '5456517146936293566', value: '1' },
        ],
        features: [],
      },
    ],
    facts: [],
    expectations: [
      { objectId: 'villa', kind: 'consistent', smiKey: REG + '5456517146936294913', expected: 'true' },
      { objectId: 'schuurtje', kind: 'consistent', smiKey: REG + '5456517146936294913', expected: 'false' },
      { objectId: '', kind: 'consistent', smiKey: REG + '5456517146936294913', expected: 'false' },
    ],
  },
  {
    id: 'condities_kenmerken',
    label: 'SamengesteldeCondities — Kenmerken & Tellingen',
    badge: 'SamengesteldeCondities',
    serviceScopeId: '',
    description: 'Invoer-kenmerken (a, b, c, d) op "bak" leiden afgeleide kenmerken af (alle, geen, ten minste 2, ten hoogste 2, precies 2).',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '3348627138562155772'],
    parameterSets: [],
    objects: [
      {
        id: 'bak_twee',
        type: GEG + '3348627138562164923',
        attributes: [],
        features: [
          { key: GEG + '3348627138562165736', value: true },
          { key: GEG + '3348627138562166565', value: true },
        ],
      },
      {
        id: 'bak_alle',
        type: GEG + '3348627138562164923',
        attributes: [],
        features: [
          { key: GEG + '3348627138562165736', value: true },
          { key: GEG + '3348627138562166565', value: true },
          { key: GEG + '3348627138562167210', value: true },
          { key: GEG + '3348627138562169696', value: true },
        ],
      },
    ],
    facts: [],
    expectations: [
      { objectId: 'bak_twee', kind: 'feature', smiKey: GEG + '3348627138562170963', expected: 'false' },
      { objectId: 'bak_twee', kind: 'feature', smiKey: GEG + '3348627138562189831', expected: 'true' },
      { objectId: 'bak_twee', kind: 'feature', smiKey: GEG + '3348627138562188747', expected: 'true' },
      { objectId: 'bak_alle', kind: 'feature', smiKey: GEG + '3348627138562170963', expected: 'true' },
      { objectId: 'bak_alle', kind: 'feature', smiKey: GEG + '3348627138562188747', expected: 'false' },
    ],
  },
];

export class TestRunnerUI {
  constructor(containerEl, { client, onToast, onNavigateSmi, onEngineModeChange, onServiceScopeChange }) {
    this.el = containerEl;
    this.client = client;
    this.onToast = onToast;
    this.onNavigateSmi = onNavigateSmi;
    this.onEngineModeChange = onEngineModeChange;
    this.onServiceScopeChange = onServiceScopeChange;

    this.index = null;
    this.serviceScopeId = '';

    // WASM capabilities (populated as soon as TeaVM WASM loads)
    this.wasmCaps = null;
    this.wasmRgs = new Set();
    this.wasmOts = new Set();
    this.wasmFts = new Set();
    this.wasmPsets = new Set();

    // Toolbar & picker UI state
    this.wasmJsUrl = './wasm/merlin.wasm-runtime.js';
    this.wasmBinUrl = './wasm/merlin.wasm';
    this.showWasmSettings = false;
    this.showAllTestSets = false;
    this.rgPickerOpen = false;
    this.rgPickerQuery = '';
    this.psPickerOpen = false;

    // Selection state: either a SMI TestSet ('ts:<id>') or a built-in WASM preset ('preset:<id>')
    this.selectedSourceKey = '';
    this.selectedTestSetId = null;
    this.selectedCaseId = '__all__'; // '__all__' | <testGeval.id>
    this.activePresetId = null;

    // Editable single-case scenario state (uses SMI-keys)
    this.workingDate = '2025-01-01T00:00:00';
    this.lazyEval = true;
    this.selectedRuleContextIds = [];
    this.selectedEnabledRuleIds = [];
    this.selectedParamSetIds = [];
    this.objects = [];
    this.facts = [];
    this.expectations = [];

    // Results & live session state
    this.suiteRunResult = null; // { testSetId, testSetName, totalCases, passedCases, totalAssertions, passedAssertions, durationMs, engine, cases: [...] }
    this.activeSessionId = null;
    this.activeSessionLabel = '';
    this.sessionObjects = [];
    this.sessionFacts = [];
    this.selectedInspectObjectId = null;
    this.inspectedObjectData = null;
    this.navTrail = [];
    this.lastCheckResult = null;
    this.lastConsistencyResult = null;
    this.lastError = null;
    this.isRunning = false;
  }

  setWasmCapabilities(caps) {
    this.wasmCaps = caps || null;
    this.wasmRgs = new Set(caps?.regelgroepen || []);
    this.wasmOts = new Set(caps?.objectTypes || []);
    this.wasmFts = new Set(caps?.factTypes || []);
    this.wasmPsets = new Set(caps?.parameterSets || []);
    // Pick a clean default WASM-backed TestSet once SMI + WASM are both ready
    if (this.index && (!this.selectedSourceKey || (this.activePresetId === 'werkdagen' && !this.activeSessionId && !this.suiteRunResult))) {
      this.pickDefaultSelection();
    }
    this.render();
  }

  setSmi(index, serviceScopeId = '') {
    this.index = index;
    this.serviceScopeId = serviceScopeId || '';
    this.selectedSourceKey = '';
    this.pickDefaultSelection();
    this.render();
  }

  setServiceScope(serviceScopeId) {
    this.serviceScopeId = serviceScopeId || '';
    if (!this.index) return;
    // If a Service is chosen in topbar, try to select a matching WASM-supported TestSet or preset
    if (this.serviceScopeId) {
      const scopeIds = this.index.getServiceScopeRootIds(this.serviceScopeId);
      const matchingTs = this.getWasmSupportedTestSets().find(ts =>
        (ts.ruleContexts || []).some(rgId => scopeIds?.has(rgId))
      );
      if (matchingTs) {
        this.selectTestSet(matchingTs.id, { caseId: '__all__', autoRun: false });
        return;
      }
      const matchingPreset = WASM_PRESETS.find(p => p.serviceScopeId === this.serviceScopeId);
      if (matchingPreset) {
        this.applyPreset(matchingPreset.id, { autoRun: false });
        return;
      }
    }
    this.render();
  }

  pickDefaultSelection() {
    if (!this.index) return;
    const supported = this.getWasmSupportedTestSets();
    const preferred = supported.find(t => (t.name || t.presentation) === 'WerkdagenTest') || supported[0];
    if (preferred) {
      this.selectTestSet(preferred.id, { caseId: '__all__', autoRun: false, silent: true });
      return;
    }
    this.applyPreset('werkdagen', { autoRun: false, silent: true });
  }

  // ---------- SMI & Capabilities helpers ----------

  getAllObjectTypes() {
    if (!this.index) return [];
    const out = [];
    for (const r of this.index.rootnodes) {
      if (r.concept === 'ObjectModel') {
        for (const el of r.elem || []) {
          if (el.concept === 'ObjectType') out.push({ ...el, _model: r });
        }
      }
    }
    return out;
  }

  getAllFeitTypes() {
    if (!this.index) return [];
    const out = [];
    for (const r of this.index.rootnodes) {
      if (r.concept === 'ObjectModel') {
        for (const el of r.elem || []) {
          if (el.concept === 'FeitType') out.push({ ...el, _model: r });
        }
      }
    }
    return out;
  }

  getAllRegelgroepen() {
    if (!this.index) return [];
    return this.index.rootnodes.filter(r => r.concept === 'Regelgroep');
  }

  getAllParametersets() {
    if (!this.index) return [];
    return this.index.rootnodes.filter(r => r.concept === 'Parameterset');
  }

  /** ObjectTypes relevant for the active scenario (always includes types already used in objects, plus WASM-known types) */
  getRelevantObjectTypes() {
    const all = this.getAllObjectTypes();
    const usedIds = new Set(this.objects.map(o => o.type));
    if (this.wasmOts.size > 0) {
      const relevant = all.filter(ot => usedIds.has(ot.id) || this.wasmOts.has(ot.id));
      if (relevant.length) return relevant;
    }
    return all;
  }

  getRelevantFeitTypes() {
    const all = this.getAllFeitTypes();
    const usedIds = new Set(this.facts.map(f => f.type));
    if (this.wasmFts.size > 0) {
      const relevant = all.filter(ft => usedIds.has(ft.id) || this.wasmFts.has(ft.id));
      if (relevant.length) return relevant;
    }
    return all;
  }

  getRolesForObjectType(otId) {
    const out = [];
    for (const ft of this.getAllFeitTypes()) {
      for (const rol of ft.rollen || []) {
        if (rol.eigenaar?.$ref === otId) {
          out.push({ id: rol.id, name: rol.presentation, feitName: ft.presentation });
        }
      }
    }
    return out;
  }

  /** Normalize Dutch decimal comma notation (e.g. "22,5") to dot notation ("22.5") for Merlin WASM */
  normalizeDecimalValue(v) {
    if (typeof v === 'string' && /^-?\d+,\d+$/.test(v.trim())) {
      return v.trim().replace(',', '.');
    }
    return v;
  }

  /**
   * Resolve generated expectation objectId aliases like "Persoon0", "Roofdier0", or "O10"
   * (emitted when TestSpraak references an object by type/index rather than variable name)
   * against the TestGeval's actual input objects.
   */
  resolveExpectationForObjects(ex, objects) {
    const normEx = ex ? { ...ex, expected: this.normalizeDecimalValue(ex.expected) } : ex;
    if (!normEx || normEx.kind === 'objectCount' || (normEx.kind === 'consistent' && !normEx.objectId)) {
      return { ...normEx };
    }
    if (objects.some(o => o.id === normEx.objectId)) {
      return { ...normEx };
    }
    if (this.index && normEx.objectId) {
      // Try greedy prefix first (so "O10" -> type "O1", index 0), then non-greedy fallback
      for (const re of [/^(.+)(\d+)$/, /^(.+?)(\d+)$/]) {
        const m = re.exec(normEx.objectId);
        if (!m) continue;
        const typeName = m[1].toLowerCase();
        const idx = Number(m[2]);
        const matches = objects.filter(o => {
          const otNode = this.index.resolveRef(o.type)?.node;
          const name = (otNode?.presentation || '').replace(/\s+/g, '').toLowerCase();
          return name === typeName;
        });
        if (matches[idx]) {
          return { ...normEx, objectId: matches[idx].id };
        }
      }
    }
    return { ...normEx };
  }

  /** Check whether a TestSet can execute cleanly in the currently loaded WASM module */
  getTestSetWasmStatus(ts) {
    if (!this.wasmCaps || !this.wasmRgs.size) {
      return { supported: false, reason: 'Geen TeaVM WASM geladen' };
    }
    const rgs = ts.ruleContexts || [];
    if (!rgs.length) return { supported: false, reason: 'Geen regelgroep gekoppeld' };
    if (!rgs.every(r => this.wasmRgs.has(r))) {
      return { supported: false, reason: 'Regelgroep zit niet in deze merlin.wasm' };
    }
    const cases = ts.testGevallen || [];
    if (!cases.length) return { supported: false, reason: 'Geen testgevallen' };
    for (const tg of cases) {
      for (const o of tg.objects || []) {
        if (!this.wasmOts.has(o.type)) {
          return { supported: false, reason: 'ObjectType zit niet in deze merlin.wasm' };
        }
      }
      for (const f of tg.facts || []) {
        if (!this.wasmFts.has(f.type)) {
          return { supported: false, reason: 'FeitType zit niet in deze merlin.wasm' };
        }
      }
      for (const ex of tg.expectations || []) {
        const resolved = this.resolveExpectationForObjects(ex, tg.objects || []);
        if (resolved.kind !== 'objectCount' && !(resolved.kind === 'consistent' && !resolved.objectId)) {
          if (!(tg.objects || []).some(o => o.id === resolved.objectId)) {
            return { supported: false, reason: `Verwachting verwijst naar gegenereerd object (${resolved.objectId}); gebruik hiervoor het WASM-demo scenario` };
          }
        }
      }
    }
    return { supported: true, reason: '' };
  }

  getWasmSupportedTestSets() {
    if (!this.index) return [];
    return (this.index.testSets || []).filter(ts => this.getTestSetWasmStatus(ts).supported);
  }

  /** Check if current active scenario can run in WASM or has unsupported ruleContexts/objectTypes */
  getCurrentScenarioWasmCheck() {
    if (this.client.mode !== 'wasm' || !this.wasmCaps) {
      return { ok: true, missingRgs: [], missingOts: [] };
    }
    const missingRgs = this.selectedRuleContextIds.filter(id => !this.wasmRgs.has(id));
    const missingOts = this.objects.map(o => o.type).filter(id => id && !this.wasmOts.has(id));
    return {
      ok: missingRgs.length === 0 && missingOts.length === 0,
      missingRgs,
      missingOts,
    };
  }

  // ---------- Selection & Loading ----------

  selectTestSet(testSetId, { caseId = '__all__', autoRun = false, silent = false } = {}) {
    if (!this.index) return;
    const ts = this.index.testSets.find(t => t.id === testSetId);
    if (!ts) return;

    this.disposeActiveSessionSilent();
    this.selectedSourceKey = `ts:${ts.id}`;
    this.selectedTestSetId = ts.id;
    this.selectedCaseId = caseId || '__all__';
    this.activePresetId = null;
    this.suiteRunResult = null;
    this.lastCheckResult = null;
    this.lastConsistencyResult = null;
    this.lastError = null;
    this.rgPickerOpen = false;
    this.psPickerOpen = false;

    const cases = ts.testGevallen || [];
    const previewCase = this.selectedCaseId !== '__all__'
      ? (cases.find(g => g.id === this.selectedCaseId) || cases[0])
      : cases[0];

    if (previewCase) {
      this.populateScenarioFromTestGeval(ts, previewCase);
    } else {
      this.workingDate = ts.workingDate || '2025-01-01T00:00:00';
      this.selectedRuleContextIds = (ts.ruleContexts || []).slice();
      this.selectedEnabledRuleIds = (ts.enabledRules || []).slice();
      this.selectedParamSetIds = (ts.parameterSets || []).slice();
      this.objects = [];
      this.facts = [];
      this.expectations = [];
    }

    // If this TestSet isn't in WASM, automatically show the full list so dropdown stays in sync
    if (!this.getTestSetWasmStatus(ts).supported) {
      this.showAllTestSets = true;
    }

    this.render();
    if (!silent && !autoRun) {
      const label = ts.presentation || ts.name;
      this.onToast(this.selectedCaseId === '__all__'
        ? `TestSet "${label}" klaar (${cases.length} gevallen)`
        : `TestGeval "${previewCase?.presentation || previewCase?.name}" geladen`);
    }
    if (autoRun) {
      this.runCurrentSelection();
    }
  }

  /** Backwards-compatible entry point */
  loadTestGevalFromSmi(testSetId, testGevalId) {
    this.selectTestSet(testSetId, { caseId: testGevalId || '__all__', autoRun: false });
  }

  populateScenarioFromTestGeval(ts, tg) {
    this.workingDate = tg.workingDate || ts?.workingDate || '2025-01-01T00:00:00';
    this.selectedRuleContextIds = Array.isArray(tg.ruleContexts) && tg.ruleContexts.length
      ? tg.ruleContexts.slice()
      : (ts?.ruleContexts || []).slice();
    this.selectedEnabledRuleIds = Array.isArray(tg.enabledRules) && tg.enabledRules.length
      ? tg.enabledRules.slice()
      : (ts?.enabledRules || []).slice();
    this.selectedParamSetIds = Array.isArray(tg.parameterSets)
      ? tg.parameterSets.slice()
      : (ts?.parameterSets || []).slice();
    this.objects = (tg.objects || []).map(o => ({
      id: o.id,
      type: o.type,
      attributes: Object.entries(o.attributes || {}).map(([key, value]) => ({
        key,
        value: String(this.normalizeDecimalValue(value ?? '')),
      })),
      features: Object.entries(o.features || {}).map(([key, value]) => ({ key, value: Boolean(value) })),
    }));
    this.facts = Array.isArray(tg.facts) ? JSON.parse(JSON.stringify(tg.facts)) : [];
    this.expectations = (tg.expectations || []).map(ex => this.resolveExpectationForObjects(ex, tg.objects || []));
  }

  applyPreset(presetId, { autoRun = false, silent = false } = {}) {
    const preset = WASM_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    this.disposeActiveSessionSilent();
    this.selectedSourceKey = `preset:${preset.id}`;
    this.selectedTestSetId = null;
    this.selectedCaseId = '__single__';
    this.activePresetId = preset.id;
    this.suiteRunResult = null;
    this.lastCheckResult = null;
    this.lastConsistencyResult = null;
    this.lastError = null;
    this.navTrail = [];
    this.rgPickerOpen = false;
    this.psPickerOpen = false;

    this.workingDate = preset.workingDate;
    this.selectedRuleContextIds = preset.ruleContexts.slice();
    this.selectedEnabledRuleIds = [];
    this.selectedParamSetIds = preset.parameterSets.slice();
    this.objects = JSON.parse(JSON.stringify(preset.objects));
    this.facts = JSON.parse(JSON.stringify(preset.facts));
    this.expectations = JSON.parse(JSON.stringify(preset.expectations));

    this.render();
    if (!silent && !autoRun) this.onToast(`Demo-scenario geladen: ${preset.label}`);
    if (autoRun) {
      this.startSession({ runChecks: true });
    }
  }

  async disposeActiveSessionSilent() {
    if (this.activeSessionId) {
      const old = this.activeSessionId;
      this.activeSessionId = null;
      this.activeSessionLabel = '';
      this.sessionObjects = [];
      this.sessionFacts = [];
      this.selectedInspectObjectId = null;
      this.inspectedObjectData = null;
      this.navTrail = [];
      this.lastConsistencyResult = null;
      try { await this.client.disposeSession(old); } catch {}
    }
  }

  buildInitPayload() {
    return {
      workingDate: this.workingDate,
      lazyEval: this.lazyEval,
      ruleContexts: this.selectedRuleContextIds,
      enabledRules: this.selectedEnabledRuleIds,
      parameterSets: this.selectedParamSetIds,
      objects: this.objects.map(o => {
        const attributes = {};
        for (const a of o.attributes) {
          if (a.key && a.value !== '') attributes[a.key] = a.value;
        }
        const features = {};
        for (const f of o.features) {
          if (f.key) features[f.key] = Boolean(f.value);
        }
        return { id: o.id, type: o.type, attributes, features };
      }),
      facts: this.facts.filter(f => f.type && Object.keys(f.roles || {}).length > 0),
    };
  }

  // ---------- Execution (One-Click Run) ----------

  async runCurrentSelection() {
    if (this.selectedTestSetId && this.selectedCaseId === '__all__') {
      await this.runFullTestSet(this.selectedTestSetId);
    } else {
      await this.startSession({ runChecks: true });
    }
  }

  async runFullTestSet(testSetId) {
    const ts = this.index?.testSets?.find(t => t.id === testSetId);
    if (!ts) return;
    const cases = ts.testGevallen || [];
    if (!cases.length) {
      this.onToast('Deze TestSet bevat geen TestGevallen.');
      return;
    }

    // Check WASM compatibility cleanly BEFORE calling WASM so we never throw raw registry errors
    const wasmStatus = this.getTestSetWasmStatus(ts);
    if (this.client.mode === 'wasm' && !wasmStatus.supported) {
      this.lastError = null;
      this.suiteRunResult = null;
      this.render();
      this.onToast(`TestSet niet in geladen WASM (${wasmStatus.reason}). Schakel naar Mock of kies een ⚡ WASM TestSet.`);
      return;
    }

    this.isRunning = true;
    this.lastError = null;
    this.suiteRunResult = null;
    await this.disposeActiveSessionSilent();
    this.render();

    const t0 = performance.now();
    const caseResults = [];
    let passedCases = 0;
    let totalAssertions = 0;
    let passedAssertions = 0;

    try {
      for (const tg of cases) {
        const normObjects = (tg.objects || []).map(o => ({
          ...o,
          attributes: Object.fromEntries(
            Object.entries(o.attributes || {}).map(([k, v]) => [k, this.normalizeDecimalValue(v)])
          ),
        }));
        const payload = {
          workingDate: tg.workingDate || ts.workingDate || '2025-01-01T00:00:00',
          lazyEval: this.lazyEval,
          ruleContexts: (Array.isArray(tg.ruleContexts) && tg.ruleContexts.length ? tg.ruleContexts : (ts.ruleContexts || [])),
          enabledRules: (Array.isArray(tg.enabledRules) && tg.enabledRules.length ? tg.enabledRules : (ts.enabledRules || [])),
          parameterSets: (Array.isArray(tg.parameterSets) ? tg.parameterSets : (ts.parameterSets || [])),
          objects: normObjects,
          facts: tg.facts || [],
        };
        const exps = (tg.expectations || []).map(ex => this.resolveExpectationForObjects(ex, tg.objects || []));
        const ct0 = performance.now();
        const summary = await this.client.createSession(payload);
        let checkRes = { passed: true, results: [], engine: this.client.mode };
        if (exps.length) {
          checkRes = await this.client.checkExpectations(summary.sessionId, exps);
        }
        try { await this.client.disposeSession(summary.sessionId); } catch {}
        const cMs = Math.round((performance.now() - ct0) * 10) / 10;

        const okCount = (checkRes.results || []).filter(r => r.ok).length;
        const totCount = (checkRes.results || []).length;
        const passed = Boolean(checkRes.passed);
        if (passed) passedCases++;
        totalAssertions += totCount;
        passedAssertions += okCount;

        caseResults.push({
          id: tg.id,
          name: tg.presentation || tg.name,
          passed,
          okCount,
          totCount,
          durationMs: cMs,
          results: checkRes.results || [],
        });
      }

      const totalMs = Math.round((performance.now() - t0) * 10) / 10;
      this.suiteRunResult = {
        testSetId: ts.id,
        testSetName: ts.presentation || ts.name,
        totalCases: cases.length,
        passedCases,
        totalAssertions,
        passedAssertions,
        durationMs: totalMs,
        engine: this.client.mode === 'wasm' ? 'teavm-merlin-wasm-gc' : 'smi-mock',
        cases: caseResults,
      };
      this.onToast(`${ts.presentation || ts.name}: ${passedCases}/${cases.length} gevallen geslaagd (${totalMs} ms)`);
    } catch (err) {
      this.lastError = err.message || String(err);
    } finally {
      this.isRunning = false;
      this.render();
    }
  }

  async inspectSuiteCaseLive(testSetId, testGevalId) {
    const ts = this.index?.testSets?.find(t => t.id === testSetId);
    const tg = ts?.testGevallen?.find(g => g.id === testGevalId);
    if (!ts || !tg) return;
    this.populateScenarioFromTestGeval(ts, tg);
    await this.startSession({ runChecks: true, sessionLabel: tg.presentation || tg.name, keepSuite: true });
  }

  async startSession({ runChecks = false, sessionLabel = '', keepSuite = false } = {}) {
    this.lastError = null;
    if (!keepSuite) this.suiteRunResult = null;

    const compat = this.getCurrentScenarioWasmCheck();
    if (!compat.ok) {
      this.render();
      this.onToast('Een of meer gekozen regelgroepen/objecttypes zitten niet in de geladen WASM.');
      return;
    }

    this.isRunning = true;
    this.render();
    try {
      await this.disposeActiveSessionSilent();
      const summary = await this.client.createSession(this.buildInitPayload());
      this.activeSessionId = summary.sessionId;
      this.activeSessionLabel = sessionLabel || this.getCurrentLabel();
      this.sessionObjects = summary.objects || [];
      this.sessionFacts = summary.facts || [];
      this.lastCheckResult = null;
      this.lastConsistencyResult = null;
      this.navTrail = [];

      if (runChecks) {
        const activeExps = this.expectations.filter(e => e.smiKey && (e.kind === 'objectCount' || e.kind === 'consistent' || e.objectId));
        if (activeExps.length) {
          this.lastCheckResult = await this.client.checkExpectations(this.activeSessionId, activeExps);
          if (this.lastCheckResult.objects) this.sessionObjects = this.lastCheckResult.objects;
          if (this.lastCheckResult.facts) this.sessionFacts = this.lastCheckResult.facts;
        }
      }

      if (this.sessionObjects.length) {
        await this.inspectSelectedObject(this.sessionObjects[0].id, false, { resetTrail: true, skipRender: true });
      }
      this.onToast(runChecks
        ? (this.lastCheckResult ? (this.lastCheckResult.passed ? '✓ Alle checks geslaagd!' : 'Afwijking gevonden in checks') : 'Live sessie gestart')
        : `Lazy sessie gestart (${this.activeSessionId})`);
    } catch (err) {
      this.lastError = err.message || String(err);
    } finally {
      this.isRunning = false;
      this.render();
    }
  }

  getCurrentLabel() {
    if (this.activePresetId) {
      return WASM_PRESETS.find(p => p.id === this.activePresetId)?.label || 'Demo-scenario';
    }
    if (this.selectedTestSetId) {
      const ts = this.index?.testSets?.find(t => t.id === this.selectedTestSetId);
      if (this.selectedCaseId !== '__all__') {
        const tg = ts?.testGevallen?.find(g => g.id === this.selectedCaseId);
        if (tg) return `${ts.presentation || ts.name} → ${tg.presentation || tg.name}`;
      }
      return ts?.presentation || ts?.name || 'TestSet';
    }
    return 'Aangepast scenario';
  }

  async inspectSelectedObject(objectId, evaluate = false, { viaRole = null, resetTrail = false, skipRender = false } = {}) {
    if (!this.activeSessionId) return;
    try {
      this.selectedInspectObjectId = objectId;
      const data = await this.client.inspectObject(this.activeSessionId, objectId, { evaluate });
      this.inspectedObjectData = data;
      if (data.objects) {
        this.sessionObjects = data.objects;
      } else {
        const listRes = await this.client.listObjects(this.activeSessionId);
        this.sessionObjects = listRes.objects || this.sessionObjects;
        if (listRes.facts) this.sessionFacts = listRes.facts;
      }

      const label = data.preview ? `${objectId} (${data.preview})` : `${objectId}`;
      if (resetTrail || !this.navTrail.length) {
        this.navTrail = [{ objectId, label, viaRole: null }];
      } else if (viaRole) {
        this.navTrail = [...this.navTrail.slice(-7), { objectId, label, viaRole }];
      } else {
        const last = this.navTrail[this.navTrail.length - 1];
        if (!last || last.objectId !== objectId) {
          this.navTrail = [{ objectId, label, viaRole: null }];
        }
      }
      if (!skipRender) this.render();
    } catch (err) {
      this.lastError = err.message || String(err);
      if (!skipRender) this.render();
    }
  }

  async followRoleTarget(fromObjectId, rolSmiKey, roleName, targetObjectId) {
    if (!this.activeSessionId) return;
    try {
      const roleRes = await this.client.inspectRole(this.activeSessionId, fromObjectId, rolSmiKey);
      if (roleRes.objects) this.sessionObjects = roleRes.objects;
      if (roleRes.facts) this.sessionFacts = roleRes.facts;
      await this.inspectSelectedObject(targetObjectId, false, { viaRole: roleName });
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async evalSingleAttribute(objectId, attrSmiKey) {
    if (!this.activeSessionId) return;
    try {
      const res = await this.client.inspectAttribute(this.activeSessionId, objectId, attrSmiKey);
      if (res.objects) this.sessionObjects = res.objects;
      if (res.facts) this.sessionFacts = res.facts;
      await this.inspectSelectedObject(objectId, false);
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async evalSingleFeature(objectId, kenmerkSmiKey) {
    if (!this.activeSessionId) return;
    try {
      await this.client.inspectFeature(this.activeSessionId, objectId, kenmerkSmiKey);
      await this.inspectSelectedObject(objectId, false);
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async runConsistencyCheck() {
    if (!this.activeSessionId) return;
    try {
      this.lastConsistencyResult = await this.client.checkConsistency(this.activeSessionId);
      this.render();
      this.onToast(this.lastConsistencyResult.consistent ? 'MUniverse is consistent' : 'Inconsistentie(s) gevonden');
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async handleLoadWasmClick() {
    this.lastError = null;
    try {
      const res = await this.client.loadWasm(this.wasmJsUrl.trim(), this.wasmBinUrl.trim());
      this.onEngineModeChange(res.mode);
      this.setWasmCapabilities(res.capabilities || null);
      this.onToast(res.mode === 'wasm' ? 'TeaVM Merlin WASM geladen!' : res.message);
    } catch (err) {
      this.lastError = `WASM laden mislukt: ${err.message}`;
      this.render();
    }
  }

  async handleSwitchToMock({ autoRun = false } = {}) {
    const res = await this.client.loadWasm('', '');
    this.onEngineModeChange(res.mode);
    this.onToast(res.message);
    this.render();
    if (autoRun) await this.runCurrentSelection();
  }

  // ---------- Rendering ----------

  render() {
    if (!this.index) {
      this.el.innerHTML = '<div class="empty">Laad eerst een SMI JSON bestand.</div>';
      return;
    }

    const ots = this.getRelevantObjectTypes();
    const fts = this.getRelevantFeitTypes();
    const allRgs = this.getAllRegelgroepen();
    const allPsets = this.getAllParametersets();

    const supportedTestSets = this.getWasmSupportedTestSets();
    const supportedIds = new Set(supportedTestSets.map(t => t.id));
    const otherTestSets = (this.index.testSets || []).filter(t => !supportedIds.has(t.id));

    const selectedTs = this.selectedTestSetId
      ? this.index.testSets.find(t => t.id === this.selectedTestSetId)
      : null;
    const selectedTsCases = selectedTs?.testGevallen || [];
    const activePreset = WASM_PRESETS.find(p => p.id === this.activePresetId);

    const compat = this.getCurrentScenarioWasmCheck();
    const tsWasmStatus = selectedTs ? this.getTestSetWasmStatus(selectedTs) : { supported: true };
    const wasmBlocked = this.client.mode === 'wasm' && (selectedTs ? !tsWasmStatus.supported : !compat.ok);

    const isBatchMode = Boolean(selectedTs && this.selectedCaseId === '__all__');
    const runBtnLabel = this.isRunning
      ? 'Bezig…'
      : isBatchMode
        ? `▶ Run (${selectedTsCases.length} gevallen)`
        : '▶ Run';

    this.el.innerHTML = `
      <!-- 1. SCHONE COMMAND BAR: KIES TESTSET / DEMO + DIRECT RUN -->
      <div class="runner-toolbar">
        <div class="runner-toolbar-group">
          <select id="selRunnerSource" class="runner-select" aria-label="Kies TestSet of WASM-demo">
            ${supportedTestSets.length ? `
              <optgroup label="⚡ SMI TestSets (live in TeaVM WASM)">
                ${supportedTestSets.map(ts => `
                  <option value="ts:${esc(ts.id)}" ${this.selectedSourceKey === `ts:${ts.id}` ? 'selected' : ''}>
                    ⚡ ${esc(ts.presentation || ts.name)} (${(ts.testGevallen || []).length} gevallen)
                  </option>
                `).join('')}
              </optgroup>
            ` : ''}
            <optgroup label="✨ Rijke WASM-demo's (Rollen, Objectcreatie, Enums)">
              ${WASM_PRESETS.map(p => `
                <option value="preset:${esc(p.id)}" ${this.selectedSourceKey === `preset:${p.id}` ? 'selected' : ''}>
                  ✨ ${esc(p.label)}
                </option>
              `).join('')}
            </optgroup>
            ${this.showAllTestSets && otherTestSets.length ? `
              <optgroup label="Overige SMI TestSets (niet in deze .wasm — alleen Mock)">
                ${otherTestSets.map(ts => `
                  <option value="ts:${esc(ts.id)}" ${this.selectedSourceKey === `ts:${ts.id}` ? 'selected' : ''}>
                    [Mock] ${esc(ts.presentation || ts.name)} (${(ts.testGevallen || []).length} gevallen)
                  </option>
                `).join('')}
              </optgroup>
            ` : ''}
          </select>

          ${selectedTs ? `
            <select id="selRunnerCase" class="runner-select case-select" aria-label="Kies TestGeval">
              <option value="__all__" ${this.selectedCaseId === '__all__' ? 'selected' : ''}>
                Alle ${selectedTsCases.length} gevallen (hele TestSet)
              </option>
              ${selectedTsCases.map(g => `
                <option value="${esc(g.id)}" ${this.selectedCaseId === g.id ? 'selected' : ''}>
                  ${esc(g.presentation || g.name)}
                </option>
              `).join('')}
            </select>
          ` : ''}

          <button class="btn run-primary" id="btnRunNow" ${this.isRunning || (!isBatchMode && !this.objects.length) ? 'disabled' : ''}>
            ${runBtnLabel}
          </button>
          ${!isBatchMode ? `
            <button class="btn ghost" id="btnStartLazy" ${this.isRunning || !this.objects.length ? 'disabled' : ''} title="Start sessie zonder direct checks te evalueren (puur lazy)">
              Lazy sessie
            </button>
          ` : ''}
        </div>

        <button class="btn sm ghost" id="btnToggleWasmSettings" title="TeaVM WASM-module & Mock-instellingen">
          ⚙ ${this.client.mode === 'wasm' ? 'WASM' : 'Mock'}
        </button>

        <div class="runner-toolbar-meta">
          <span class="badge ${this.client.mode === 'wasm' ? 'ok' : 'warn'}">
            ${this.client.mode === 'wasm'
              ? `⚡ TeaVM WASM (${this.wasmRgs.size} regelgroepen · ${this.wasmOts.size} objecttypes)`
              : 'SMI Mock-modus'}
          </span>
          ${activePreset ? `<span>${esc(activePreset.description)}</span>` : ''}
          ${selectedTs && !activePreset ? `<span>TestSet uit SMI · ${selectedTsCases.length} testgevallen</span>` : ''}
          ${otherTestSets.length ? `
            <label class="toggle-inline" style="margin-left:auto" title="Toon ook SMI TestSets waarvan de regelgroep niet in deze .wasm is meegecompileerd">
              <input type="checkbox" id="chkShowAllTestSets" ${this.showAllTestSets ? 'checked' : ''}>
              <span>Toon alle ${this.index.testSets.length} SMI TestSets</span>
            </label>
          ` : ''}
        </div>
      </div>

      <!-- INKLAPBARE WASM-INSTELLINGEN -->
      ${this.showWasmSettings ? `
        <div class="wasm-settings-drawer">
          <input type="text" id="wasmJsInput" value="${esc(this.wasmJsUrl)}" placeholder="./wasm/merlin.wasm-runtime.js" title="TeaVM JS runtime module URL">
          <input type="text" id="wasmBinInput" value="${esc(this.wasmBinUrl)}" placeholder="./wasm/merlin.wasm" title="TeaVM .wasm binary URL">
          <button class="btn sm" id="btnLoadWasm">Laad WASM</button>
          ${this.client.mode === 'wasm'
            ? '<button class="btn sm ghost" id="btnUseMock">Gebruik Mock</button>'
            : ''}
          <button class="btn sm ghost" id="btnCaps">Capabilities</button>
        </div>
      ` : ''}

      <!-- VRIENDELIJKE WAARSCHUWING BIJ NIET-GECOMPILEERDE TESTSET (GEEN CRASH) -->
      ${wasmBlocked ? `
        <div class="notice-banner">
          <span>
            <strong>Niet meegecompileerd in deze demo-WASM:</strong>
            ${esc(selectedTs ? tsWasmStatus.reason : 'Eén of meer geselecteerde regelgroepen/objecttypes zitten niet in spa/wasm/merlin.wasm.')}
          </span>
          <button class="btn sm" id="btnSwitchMockAndRun" style="margin-left:auto">Draai in SMI Mock</button>
        </div>
      ` : ''}

      ${this.lastError ? `
        <div class="notice-banner err">
          <strong>Fout:</strong> ${esc(this.lastError)}
        </div>
      ` : ''}

      <!-- 2-KOLOMS HOOFDWEERGAVE -->
      <div class="runner-grid">
        <!-- LINKS: SCENARIO-CONFIGURATIE -->
        <div>
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-TestSet">Scenario</span>
              <h3>${esc(this.getCurrentLabel())}</h3>
            </div>
            <div class="section-body">
              <div class="form-row">
                <div class="field">
                  <label for="inpWorkingDate">Rekendatum (workingDate)</label>
                  <input type="text" id="inpWorkingDate" value="${esc(this.workingDate)}">
                </div>
                <div class="field" style="flex:0 0 auto;min-width:130px">
                  <label>Evaluatie</label>
                  <label class="toggle-inline" style="padding:6px 0">
                    <input type="checkbox" id="chkLazyEval" ${this.lazyEval ? 'checked' : ''}>
                    <span>Lazy evaluation</span>
                  </label>
                </div>
              </div>

              <!-- SCHONE ACTIEVE REGELGROEPEN CHIP-PICKER -->
              <div class="field" style="margin-bottom:10px">
                <label>Actieve Regelgroepen (${this.selectedRuleContextIds.length})</label>
                ${this.renderRuleGroupPicker(allRgs)}
              </div>

              <!-- SCHONE PARAMETERSETS CHIP-PICKER -->
              ${(this.selectedParamSetIds.length > 0 || allPsets.some(p => this.wasmPsets.has(p.id))) ? `
                <div class="field">
                  <label>Parametersets (${this.selectedParamSetIds.length})</label>
                  ${this.renderParamSetPicker(allPsets)}
                </div>
              ` : ''}
            </div>
          </div>

          <!-- INVOEROBJECTEN -->
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-ObjectModel">Invoerobjecten</span>
              <h3>${this.objects.length} object(en)</h3>
              ${isBatchMode ? '<span style="font-size:11.5px;color:var(--muted)">(voorbeeld: geval 1)</span>' : ''}
              <button class="btn sm ghost" style="margin-left:auto" id="btnAddObject" ${!ots.length ? 'disabled' : ''}>+ Object</button>
            </div>
            <div class="section-body">
              ${this.objects.map((o, idx) => this.renderObjectEditor(o, idx, ots)).join('') || '<div class="empty">Voeg een object toe om een MerlinSession te starten.</div>'}
            </div>
          </div>

          <!-- FEITEN (ALLEEN TONEN ALS RELEVANT) -->
          ${(this.facts.length > 0 || fts.length > 0) ? `
            <div class="section-card">
              <div class="section-head">
                <span class="badge">Invoerfeiten</span>
                <h3>${this.facts.length} relatie(s)</h3>
                <button class="btn sm ghost" style="margin-left:auto" id="btnAddFact" ${!fts.length ? 'disabled' : ''}>+ Feit</button>
              </div>
              <div class="section-body">
                ${this.facts.map((f, idx) => this.renderFactEditor(f, idx, fts)).join('') || '<div class="empty" style="padding:10px">Geen invoerrelaties (regels kunnen zelf feiten &amp; objecten creëren).</div>'}
              </div>
            </div>
          ` : ''}

          <!-- VERWACHTINGEN -->
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-TestSet">Verwachtingen</span>
              <h3>${this.expectations.length} check(s)</h3>
              <button class="btn sm ghost" style="margin-left:auto" id="btnAddExp" ${!this.objects.length ? 'disabled' : ''}>+ Check</button>
            </div>
            <div class="section-body">
              ${this.expectations.map((ex, idx) => this.renderExpectationEditor(ex, idx, ots)).join('') || '<div class="empty" style="padding:10px">Optioneel: voeg verwachte uitkomsten toe voor groen/rood testresultaat.</div>'}
            </div>
          </div>
        </div>

        <!-- RECHTS: RESULTATEN & LIVE LAZY INSPECTOR -->
        <div>
          ${this.suiteRunResult ? this.renderSuiteResultsCard() : ''}

          <div class="section-card">
            <div class="section-head">
              <span class="badge ${this.activeSessionId ? 'ok' : ''}">Live MerlinSession</span>
              <h3>${this.activeSessionId ? esc(this.activeSessionLabel || this.activeSessionId) : 'Klaar om te draaien'}</h3>
              ${this.activeSessionId ? '<button class="btn sm ghost" style="margin-left:auto" id="btnCheckConsistency">Consistentie</button><button class="btn sm ghost" id="btnDisposeSession">Sluit</button>' : ''}
            </div>
            <div class="section-body">
              ${this.renderLiveSessionPanel(isBatchMode)}
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents(ots, fts, allRgs, allPsets);
  }

  renderRuleGroupPicker(allRgs) {
    const byId = new Map(allRgs.map(r => [r.id, r]));
    const selectedChips = this.selectedRuleContextIds.map(id => {
      const node = byId.get(id);
      const label = node?.presentation || id;
      const inWasm = this.client.mode !== 'wasm' || this.wasmRgs.has(id);
      return `
        <span class="chip ${inWasm ? '' : 'unsupported'}" title="${esc(id)}">
          ${this.client.mode === 'wasm' && inWasm ? '⚡ ' : ''}${esc(label)}
          <button class="chip-x" data-remove-rg="${esc(id)}" title="Verwijder regelgroep">✕</button>
        </span>`;
    }).join('');

    let popoverHtml = '';
    if (this.rgPickerOpen) {
      const q = this.rgPickerQuery.trim().toLowerCase();
      const filtered = allRgs.filter(r => !q || (r.presentation || '').toLowerCase().includes(q) || (r.locatie?.model || '').toLowerCase().includes(q));
      const inWasmList = filtered.filter(r => this.wasmRgs.has(r.id));
      const otherList = filtered.filter(r => !this.wasmRgs.has(r.id));

      const renderItem = (r, supported) => {
        const on = this.selectedRuleContextIds.includes(r.id);
        const mod = r.locatie?.model ? r.locatie.model.split('.').slice(-1)[0] : '';
        return `
          <button class="picker-item ${on ? 'selected' : ''} ${!supported && this.client.mode === 'wasm' ? 'dimmed' : ''}" data-toggle-rg="${esc(r.id)}">
            <span class="picker-check">${on ? '✓' : ''}</span>
            <span>${supported ? '⚡ ' : ''}${esc(r.presentation)}</span>
            <span class="picker-item-sub">${esc(mod)}${!supported && this.client.mode === 'wasm' ? ' · niet in WASM' : ''}</span>
          </button>`;
      };

      popoverHtml = `
        <div class="picker-popover">
          <div class="picker-head">
            <input type="search" id="inpRgSearch" value="${esc(this.rgPickerQuery)}" placeholder="Zoek regelgroep…">
            ${this.selectedRuleContextIds.length ? '<button class="btn sm ghost" id="btnClearRgs">Wis</button>' : ''}
            <button class="btn sm ghost" id="btnCloseRgPicker">Klaar</button>
          </div>
          <div class="picker-list">
            ${inWasmList.length ? `
              <div class="picker-group-label">⚡ Beschikbaar in geladen WASM (${inWasmList.length})</div>
              ${inWasmList.map(r => renderItem(r, true)).join('')}
            ` : ''}
            ${otherList.length ? `
              <div class="picker-group-label">Overige regelgroepen in SMI (${otherList.length})</div>
              ${otherList.slice(0, 40).map(r => renderItem(r, false)).join('')}
            ` : ''}
            ${!inWasmList.length && !otherList.length ? '<div class="empty" style="padding:12px">Geen regelgroepen gevonden.</div>' : ''}
          </div>
        </div>`;
    }

    const enabledRuleHtml = this.selectedEnabledRuleIds.length ? `
      <div class="chip-list" style="margin-top:6px">
        <span style="font-size:11px;color:var(--muted);align-self:center">Regel-filter:</span>
        ${this.selectedEnabledRuleIds.map(rid => {
          const rNode = this.index?.resolveRef?.(rid)?.node;
          const rLabel = rNode?.presentation || rNode?.name || rid.split('__').pop();
          return `<span class="chip" title="${esc(rid)}">🎯 ${esc(rLabel)}<button class="chip-x" data-remove-rule="${esc(rid)}" title="Verwijder regel-filter">✕</button></span>`;
        }).join('')}
      </div>` : '';

    return `
      <div class="chip-picker">
        <div class="chip-list">
          ${selectedChips || '<span style="font-size:12px;color:var(--muted)">Geen regelgroep gekozen</span>'}
          <button class="chip-add-btn" id="btnToggleRgPicker">${this.rgPickerOpen ? 'Sluiten' : '+ Regelgroep'}</button>
        </div>
        ${enabledRuleHtml}
        ${popoverHtml}
      </div>`;
  }

  renderParamSetPicker(allPsets) {
    const byId = new Map(allPsets.map(p => [p.id, p]));
    const selectedChips = this.selectedParamSetIds.map(id => {
      const node = byId.get(id);
      const label = node?.presentation || id;
      const inWasm = this.client.mode !== 'wasm' || this.wasmPsets.has(id);
      return `
        <span class="chip ${inWasm ? '' : 'unsupported'}" title="${esc(id)}">
          ${this.client.mode === 'wasm' && inWasm ? '⚡ ' : ''}${esc(label)}
          <button class="chip-x" data-remove-ps="${esc(id)}" title="Verwijder parameterset">✕</button>
        </span>`;
    }).join('');

    let popoverHtml = '';
    if (this.psPickerOpen) {
      const inWasmList = allPsets.filter(p => this.wasmPsets.has(p.id));
      const otherList = allPsets.filter(p => !this.wasmPsets.has(p.id));
      const renderItem = (p, supported) => {
        const on = this.selectedParamSetIds.includes(p.id);
        return `
          <button class="picker-item ${on ? 'selected' : ''} ${!supported && this.client.mode === 'wasm' ? 'dimmed' : ''}" data-toggle-ps="${esc(p.id)}">
            <span class="picker-check">${on ? '✓' : ''}</span>
            <span>${supported ? '⚡ ' : ''}${esc(p.presentation)}</span>
            <span class="picker-item-sub">${!supported && this.client.mode === 'wasm' ? 'niet in WASM' : ''}</span>
          </button>`;
      };
      popoverHtml = `
        <div class="picker-popover">
          <div class="picker-head">
            <span style="font-size:12px;font-weight:650;color:var(--muted);flex:1">Parametersets</span>
            <button class="btn sm ghost" id="btnClosePsPicker">Klaar</button>
          </div>
          <div class="picker-list">
            ${inWasmList.map(p => renderItem(p, true)).join('')}
            ${otherList.map(p => renderItem(p, false)).join('')}
          </div>
        </div>`;
    }

    return `
      <div class="chip-picker">
        <div class="chip-list">
          ${selectedChips || '<span style="font-size:12px;color:var(--muted)">Geen parameterset</span>'}
          <button class="chip-add-btn" id="btnTogglePsPicker">${this.psPickerOpen ? 'Sluiten' : '+ Parameterset'}</button>
        </div>
        ${popoverHtml}
      </div>`;
  }

  renderSuiteResultsCard() {
    const s = this.suiteRunResult;
    const allOk = s.passedCases === s.totalCases;
    return `
      <div class="section-card">
        <div class="section-head">
          <span class="badge ${allOk ? 'ok' : 'err'}">TestSet Resultaat</span>
          <h3>${esc(s.testSetName)}</h3>
          <span style="margin-left:auto;font-size:11.5px;color:var(--muted)">${s.durationMs} ms · ${esc(s.engine)}</span>
        </div>
        <div class="section-body">
          <div class="suite-summary ${allOk ? 'pass' : 'fail'}">
            <span class="badge ${allOk ? 'ok' : 'err'}">
              ${allOk ? '✓' : '✕'} ${s.passedCases}/${s.totalCases} gevallen geslaagd
            </span>
            <span style="font-size:12.5px;font-weight:600">${s.passedAssertions}/${s.totalAssertions} assertions OK</span>
          </div>
          ${s.cases.map(c => `
            <div class="suite-case-row">
              <span class="badge ${c.passed ? 'ok' : 'err'}">${c.passed ? 'PASS' : 'FAIL'}</span>
              <span class="suite-case-title">${esc(c.name)}</span>
              <span style="font-size:11.5px;color:var(--muted)">${c.okCount}/${c.totCount} · ${c.durationMs} ms</span>
              <button class="btn sm ghost" data-inspect-suite-case="${esc(s.testSetId)}|${esc(c.id)}">Inspecteer live</button>
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  renderObjectEditor(o, idx, ots) {
    const ot = ots.find(x => x.id === o.type) || this.getAllObjectTypes().find(x => x.id === o.type) || ots[0];
    const otAttrs = (ot?.elem || []).filter(e => e.concept === 'Attribuut');
    const otFeats = (ot?.elem || []).filter(e => e.concept === 'Kenmerk');

    return `
      <div class="obj-card">
        <div class="obj-card-head">
          <input type="text" value="${esc(o.id)}" data-obj-id="${idx}" style="width:86px;padding:4px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--fg);font-family:var(--mono);font-size:12px">
          <select data-obj-type="${idx}" style="flex:1;padding:4px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--fg);font-size:12px">
            ${ots.map(t => `<option value="${esc(t.id)}" ${t.id === o.type ? 'selected' : ''}>${esc(t.presentation)} (${esc(t._model.presentation)})</option>`).join('')}
          </select>
          <button class="btn sm ghost" data-add-attr="${idx}" ${!otAttrs.length ? 'disabled' : ''}>+ Attr</button>
          ${otFeats.length ? `<button class="btn sm ghost" data-add-feat="${idx}">+ Kenmerk</button>` : ''}
          <button class="icon-btn sm" data-del-obj="${idx}" title="Verwijder object">✕</button>
        </div>
        ${o.attributes.map((a, aIdx) => `
          <div class="attr-row">
            <select data-attr-key="${idx}|${aIdx}">
              ${otAttrs.map(at => `<option value="${esc(at.id)}" ${at.id === a.key ? 'selected' : ''}>${esc(at.presentation)} (${esc(at.datatype?.presentation || at.datatype?.concept || '')})</option>`).join('')}
            </select>
            <input type="text" value="${esc(a.value)}" placeholder="waarde…" data-attr-val="${idx}|${aIdx}">
            <button class="icon-btn sm" data-del-attr="${idx}|${aIdx}">✕</button>
          </div>
        `).join('')}
        ${o.features.map((f, fIdx) => `
          <div class="attr-row">
            <select data-feat-key="${idx}|${fIdx}">
              ${otFeats.map(ft => `<option value="${esc(ft.id)}" ${ft.id === f.key ? 'selected' : ''}>[Kenmerk] ${esc(ft.presentation)}</option>`).join('')}
            </select>
            <select data-feat-val="${idx}|${fIdx}">
              <option value="true" ${f.value ? 'selected' : ''}>true</option>
              <option value="false" ${!f.value ? 'selected' : ''}>false</option>
            </select>
            <button class="icon-btn sm" data-del-feat="${idx}|${fIdx}">✕</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderFactEditor(f, idx, fts) {
    const ft = fts.find(x => x.id === f.type) || this.getAllFeitTypes().find(x => x.id === f.type) || fts[0];
    const roles = ft?.rollen || [];
    return `
      <div class="obj-card">
        <div class="obj-card-head">
          <select data-fact-type="${idx}" style="flex:1;padding:4px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--fg);font-size:12px">
            ${fts.map(x => `<option value="${esc(x.id)}" ${x.id === f.type ? 'selected' : ''}>${esc(x.presentation)}</option>`).join('')}
          </select>
          <button class="icon-btn sm" data-del-fact="${idx}">✕</button>
        </div>
        ${roles.map(r => `
          <div class="attr-row" style="grid-template-columns:1fr 1fr">
            <span style="font-size:12px"><strong>${esc(r.presentation)}</strong></span>
            <select data-fact-role="${idx}|${esc(r.id)}">
              <option value="">— kies object —</option>
              ${this.objects.map(o => `<option value="${esc(o.id)}" ${f.roles?.[r.id] === o.id ? 'selected' : ''}>${esc(o.id)}</option>`).join('')}
            </select>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderExpectationEditor(ex, idx, ots) {
    const isCount = ex.kind === 'objectCount';
    const isConsistent = ex.kind === 'consistent';
    const obj = (!isCount && ex.objectId) ? (this.objects.find(o => o.id === ex.objectId) || this.objects[0]) : null;
    const otDetails = obj ? this.index.getObjectTypeDetails(obj.type) : null;
    const otRoles = obj ? this.getRolesForObjectType(obj.type) : [];
    const props = isCount
      ? ots.map(t => ({ kind: 'objectCount', id: t.id, label: `[Aantal instanties] ${t.presentation}` }))
      : isConsistent && !ex.objectId
      ? [{ kind: 'consistent', id: ex.smiKey || 'universe', label: '[Consistentie] Gehele MUniverse' }]
      : [
          ...(otDetails?.attributes || []).map(a => ({ kind: 'attribute', id: a.id, label: a.presentation })),
          ...(otDetails?.features || []).map(k => ({ kind: 'feature', id: k.id, label: `[Kenmerk] ${k.presentation}` })),
          ...otRoles.map(r => ({ kind: 'roleCount', id: r.id, label: `[Aantal in rol] ${r.name}` })),
          { kind: 'consistent', id: ex.kind === 'consistent' ? ex.smiKey : 'consistent', label: '[Consistentie] Object is consistent' },
        ];

    return `
      <div class="attr-row" style="grid-template-columns:96px 1fr 100px auto">
        <select data-exp-obj="${idx}">
          <option value="__extent__" ${isCount ? 'selected' : ''}>* Extent</option>
          <option value="__universe__" ${isConsistent && !ex.objectId ? 'selected' : ''}>* Universe</option>
          ${this.objects.map(o => `<option value="${esc(o.id)}" ${!isCount && o.id === ex.objectId ? 'selected' : ''}>${esc(o.id)}</option>`).join('')}
        </select>
        <select data-exp-prop="${idx}">
          ${props.map(p => `<option value="${p.kind}|${esc(p.id)}" ${p.kind === ex.kind && p.id === ex.smiKey ? 'selected' : ''}>${esc(p.label)}</option>`).join('')}
        </select>
        <input type="text" value="${esc(ex.expected)}" placeholder="verwacht…" data-exp-val="${idx}">
        <button class="icon-btn sm" data-del-exp="${idx}">✕</button>
      </div>
    `;
  }

  renderLiveSessionPanel(isBatchMode) {
    if (!this.activeSessionId) {
      if (this.suiteRunResult) {
        return `<div class="empty" style="padding:14px">Klik hierboven bij een TestGeval op <strong>Inspecteer live</strong> om een levende lazy <code>MerlinSession</code> voor dat geval te openen.</div>`;
      }
      return `
        <div class="empty">
          Kies bovenaan een <strong>TestSet</strong> of <strong>WASM-demo</strong> en klik op <strong>▶ Run</strong>.<br><br>
          ${isBatchMode
            ? 'In TestSet-modus worden alle testgevallen direct achter elkaar gedraaid en kun je elk geval daarna live inspecteren.'
            : 'Na het starten kun je hier objecten (incl. door regels gecreëerde objecten), attributen en rollen interactief inspecteren en lazy evalueren.'}
        </div>`;
    }

    let checkHtml = '';
    if (this.lastCheckResult) {
      const ok = this.lastCheckResult.passed;
      checkHtml = `
        <div style="margin-bottom:14px">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
            <span class="badge ${ok ? 'ok' : 'err'}">${ok ? '✓ Alle verwachtingen geslaagd' : '✕ Afwijking gevonden'}</span>
            <span style="font-size:11.5px;color:var(--muted)">Engine: ${esc(this.lastCheckResult.engine || this.client.mode)}</span>
          </div>
          <div class="table-wrap">
          <table class="grid">
            <thead><tr><th>Object</th><th>Check</th><th>Verwacht</th><th>Werkelijk</th><th>Status</th></tr></thead>
            <tbody>
              ${(this.lastCheckResult.results || []).map(r => {
                const pName = this.index.resolveRef(r.smiKey)?.node?.presentation || r.smiKey;
                const kindTag = r.kind === 'roleCount' ? 'rol-aantal: '
                  : r.kind === 'objectCount' ? 'extent-aantal: '
                  : r.kind === 'consistent' ? 'consistent: ' : '';
                return `
                  <tr>
                    <td class="mono">${esc(r.objectId || (r.kind === 'consistent' ? '* universe' : '* extent'))}</td>
                    <td>${kindTag}<button class="ref-link" data-nav="${esc(r.smiKey)}">${esc(pName)}</button></td>
                    <td class="mono">${esc(r.expected)}</td>
                    <td class="mono">${esc(r.actual)}</td>
                    <td><span class="badge ${r.ok ? 'ok' : 'err'}">${r.ok ? 'OK' : 'FAIL'}</span></td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
          </div>
        </div>`;
    }

    const inputObjs = this.sessionObjects.filter(o => o.origin !== 'created');
    const createdObjs = this.sessionObjects.filter(o => o.origin === 'created');

    const renderObjPill = (o) => {
      const otName = o.typeName || this.index.resolveRef(o.type)?.node?.presentation || o.type;
      const active = o.id === this.selectedInspectObjectId;
      const isCreated = o.origin === 'created';
      const prev = o.preview ? ` · "${o.preview}"` : '';
      return `<button class="pill ${isCreated ? 'created-obj' : ''} ${active ? 'active' : ''}" data-select-live-obj="${esc(o.id)}">${isCreated ? '✨ ' : ''}${esc(o.id)} · ${esc(otName)}${esc(prev)}</button>`;
    };

    const objListHtml = `
      <div style="margin-bottom:10px">
        <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:5px">
          Live objecten in MUniverse (${inputObjs.length} input · ${createdObjs.length} gecreëerd)
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${inputObjs.map(renderObjPill).join('')}
          ${createdObjs.map(renderObjPill).join('')}
        </div>
      </div>`;

    const trailHtml = this.navTrail.length > 1 ? `
      <div class="graph-trail">
        <span style="color:var(--muted);font-weight:700">Graafpad:</span>
        ${this.navTrail.map((step, i) => `
          ${i > 0 ? `<span style="color:var(--muted)">—<em>${esc(step.viaRole || '')}</em>→</span>` : ''}
          <button class="ref-link" style="font-size:11.5px" data-select-live-obj="${esc(step.objectId)}">${esc(step.label)}</button>
        `).join('')}
      </div>` : '';

    let detailHtml = '';
    if (this.inspectedObjectData) {
      const d = this.inspectedObjectData;
      const otName = d.typeName || this.index.resolveRef(d.type)?.node?.presentation || d.type;
      const attrEntries = Object.entries(d.attributes || {});
      const featEntries = Object.entries(d.features || {});
      const roleEntries = Object.values(d.roles || {});
      const isCreated = d.origin === 'created';

      detailHtml = `
        ${trailHtml}
        <div style="display:flex;align-items:center;gap:8px;margin:10px 0 8px;flex-wrap:wrap">
          <strong>${esc(d.objectId)}</strong>
          <button class="ref-link" data-nav="${esc(d.type)}">${esc(otName)}</button>
          <span class="badge ${isCreated ? 'created' : ''}">${isCreated ? '✨ gecreëerd door regel' : 'input'}</span>
          <button class="btn sm ghost" style="margin-left:auto" id="btnEvalAllObj">Evalueer alle velden</button>
        </div>

        <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin:10px 0 5px">
          Attributen &amp; Kenmerken
        </div>
        ${attrEntries.map(([k, info]) => {
          const aNode = this.index.resolveRef(k)?.node;
          const hasVal = info.state === 'evaluated' || info.state === 'input' || info.state === 'created';
          const rowCls = info.state === 'evaluated' ? 'evaluated' : info.state === 'created' ? 'created' : '';
          return `
            <div class="live-prop-row ${rowCls}">
              <div style="min-width:0">
                <button class="ref-link" data-nav="${esc(k)}">${esc(aNode?.presentation || k)}</button>
                <span class="badge ${info.state === 'created' ? 'created' : ''}" style="margin-left:4px">${esc(info.state)}</span>
                ${info.note ? `<div style="font-size:10.5px;color:var(--muted);margin-top:2px">${esc(info.note)}</div>` : ''}
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="live-prop-val">${hasVal ? esc(info.value) : '—'}</span>
                ${!hasVal ? `<button class="btn sm ghost" data-eval-attr="${esc(d.objectId)}|${esc(k)}">Evalueer</button>` : ''}
              </div>
            </div>`;
        }).join('')}
        ${featEntries.map(([k, info]) => {
          const fNode = this.index.resolveRef(k)?.node;
          const isEval = info.state === 'evaluated' || info.state === 'input';
          return `
            <div class="live-prop-row ${info.state === 'evaluated' ? 'evaluated' : ''}">
              <div>
                <button class="ref-link" data-nav="${esc(k)}">[Kenmerk] ${esc(fNode?.presentation || k)}</button>
                <span class="badge" style="margin-left:4px">${esc(info.state)}</span>
              </div>
              <div style="display:flex;align-items:center;gap:6px">
                <span class="live-prop-val">${isEval ? esc(info.value) : '—'}</span>
                ${!isEval ? `<button class="btn sm ghost" data-eval-feat="${esc(d.objectId)}|${esc(k)}">Evalueer</button>` : ''}
              </div>
            </div>`;
        }).join('')}

        ${roleEntries.length ? `
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin:12px 0 5px">
            Rollen &amp; Relaties
          </div>
          ${roleEntries.map(r => `
            <div class="role-card">
              <div class="role-card-head">
                <button class="ref-link" data-nav="${esc(r.rolSmiKey)}">${esc(r.name)}</button>
                <span style="color:var(--muted)">via</span>
                <button class="ref-link" data-nav="${esc(r.feitTypeSmiKey)}">${esc(r.feitTypeName)}</button>
                <span class="badge ${r.count > 0 ? 'ok' : ''}" style="margin-left:auto">${r.count} gekoppeld</span>
              </div>
              <div class="role-targets">
                ${r.targets && r.targets.length ? r.targets.map(t => `
                  <button class="role-target-btn ${t.origin === 'created' ? 'created' : ''}"
                          data-follow-role="${esc(d.objectId)}|${esc(r.rolSmiKey)}|${esc(r.name)}|${esc(t.id)}">
                    ${t.origin === 'created' ? '✨ ' : ''}${esc(t.id)} · ${esc(t.typeName)}${t.preview ? ` · "${esc(t.preview)}"` : ''} →
                  </button>
                `).join('') : '<span style="font-size:11.5px;color:var(--muted)">Geen gekoppelde objecten in deze rol.</span>'}
              </div>
            </div>
          `).join('')}
        ` : ''}

        ${(d.violations || []).length ? `
          <div style="margin-top:10px">
            <strong style="color:var(--err);font-size:12px">Violations (${d.violations.length})</strong>
            <pre class="json-pre">${esc(JSON.stringify(d.violations, null, 2))}</pre>
          </div>
        ` : ''}
      `;
    }

    const factsHtml = this.sessionFacts.length ? `
      <div style="margin-top:14px;padding-top:10px;border-top:1px solid var(--border)">
        <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px">
          Alle live Feiten (${this.sessionFacts.length})
        </div>
        ${this.sessionFacts.map(f => `
          <div class="fact-row ${f.origin === 'created' ? 'created' : ''}">
            <span class="badge ${f.origin === 'created' ? 'created' : ''}">${f.origin === 'created' ? '✨ created' : 'input'}</span>
            <button class="role-target-btn" style="padding:2px 7px;font-size:11.5px" data-select-live-obj="${esc(f.roleAObjectId)}">
              ${esc(f.roleAObjectId)}${f.roleAPreview ? ` (${esc(f.roleAPreview)})` : ''}
            </button>
            <span style="color:var(--muted)">— <strong>${esc(f.typeName)}</strong> →</span>
            <button class="role-target-btn ${f.roleBObjectId.startsWith('created_') ? 'created' : ''}" style="padding:2px 7px;font-size:11.5px" data-select-live-obj="${esc(f.roleBObjectId)}">
              ${esc(f.roleBObjectId)}${f.roleBPreview ? ` (${esc(f.roleBPreview)})` : ''}
            </button>
          </div>
        `).join('')}
      </div>` : '';

    const consHtml = this.lastConsistencyResult ? `
      <div class="role-card" style="margin-bottom:12px;border-color:${this.lastConsistencyResult.consistent ? 'var(--ok)' : 'var(--err)'}">
        <div class="role-card-head" style="margin-bottom:4px">
          <span class="badge ${this.lastConsistencyResult.consistent ? 'ok' : 'err'}">
            ${this.lastConsistencyResult.consistent ? '✓ MUniverse consistent' : '✕ MUniverse inconsistent'}
          </span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:11.5px">
          ${(this.lastConsistencyResult.objects || []).map(o => `
            <span class="badge ${o.consistent ? 'ok' : 'err'}" title="${esc((o.inconsistentRules || []).join(', '))}">
              ${esc(o.objectId)}: ${o.consistent ? 'consistent' : `inconsistent (${(o.inconsistentRules || []).length})`}
            </span>
          `).join('')}
        </div>
      </div>` : '';

    return `
      ${checkHtml}
      ${consHtml}
      ${objListHtml}
      ${detailHtml}
      ${factsHtml}
    `;
  }

  // ---------- Event Binding ----------

  bindEvents(ots, fts) {
    // Primary toolbar
    this.el.querySelector('#selRunnerSource')?.addEventListener('change', e => {
      const val = e.target.value;
      if (val.startsWith('ts:')) {
        this.selectTestSet(val.slice(3), { caseId: '__all__', autoRun: false });
      } else if (val.startsWith('preset:')) {
        this.applyPreset(val.slice(7), { autoRun: false });
      }
    });

    this.el.querySelector('#selRunnerCase')?.addEventListener('change', e => {
      if (!this.selectedTestSetId) return;
      this.selectTestSet(this.selectedTestSetId, { caseId: e.target.value, autoRun: false });
    });

    this.el.querySelector('#btnRunNow')?.addEventListener('click', () => this.runCurrentSelection());
    this.el.querySelector('#btnStartLazy')?.addEventListener('click', () => this.startSession({ runChecks: false }));
    this.el.querySelector('#btnToggleWasmSettings')?.addEventListener('click', () => {
      this.showWasmSettings = !this.showWasmSettings;
      this.render();
    });
    this.el.querySelector('#chkShowAllTestSets')?.addEventListener('change', e => {
      this.showAllTestSets = e.target.checked;
      this.render();
    });
    this.el.querySelector('#btnSwitchMockAndRun')?.addEventListener('click', () => this.handleSwitchToMock({ autoRun: true }));

    // WASM settings drawer
    this.el.querySelector('#wasmJsInput')?.addEventListener('input', e => { this.wasmJsUrl = e.target.value; });
    this.el.querySelector('#wasmBinInput')?.addEventListener('input', e => { this.wasmBinUrl = e.target.value; });
    this.el.querySelector('#btnLoadWasm')?.addEventListener('click', () => this.handleLoadWasmClick());
    this.el.querySelector('#btnUseMock')?.addEventListener('click', () => this.handleSwitchToMock());
    this.el.querySelector('#btnCaps')?.addEventListener('click', async () => {
      const caps = await this.client.getCapabilities();
      this.onToast(`Engine: ${caps.engine} (${(caps.regelgroepen || []).length} regelgroepen, ${(caps.objectTypes || []).length} objecttypes, ${(caps.factTypes || []).length} feittypen)`);
    });

    // Scenario fields
    this.el.querySelector('#inpWorkingDate')?.addEventListener('input', e => { this.workingDate = e.target.value; });
    this.el.querySelector('#chkLazyEval')?.addEventListener('change', e => { this.lazyEval = e.target.checked; });

    // Rule-group chip picker
    this.el.querySelector('#btnToggleRgPicker')?.addEventListener('click', () => {
      this.rgPickerOpen = !this.rgPickerOpen;
      this.psPickerOpen = false;
      this.render();
      if (this.rgPickerOpen) this.el.querySelector('#inpRgSearch')?.focus();
    });
    this.el.querySelector('#btnCloseRgPicker')?.addEventListener('click', () => {
      this.rgPickerOpen = false;
      this.render();
    });
    this.el.querySelector('#btnClearRgs')?.addEventListener('click', () => {
      this.selectedRuleContextIds = [];
      this.render();
    });
    this.el.querySelector('#inpRgSearch')?.addEventListener('input', e => {
      const pos = e.target.selectionStart;
      this.rgPickerQuery = e.target.value;
      this.render();
      const inp = this.el.querySelector('#inpRgSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    this.el.querySelectorAll('[data-remove-rg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removeRg;
        this.selectedRuleContextIds = this.selectedRuleContextIds.filter(x => x !== id);
        this.render();
      });
    });
    this.el.querySelectorAll('[data-remove-rule]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removeRule;
        this.selectedEnabledRuleIds = this.selectedEnabledRuleIds.filter(x => x !== id);
        this.render();
      });
    });
    this.el.querySelectorAll('[data-toggle-rg]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.toggleRg;
        if (this.selectedRuleContextIds.includes(id)) {
          this.selectedRuleContextIds = this.selectedRuleContextIds.filter(x => x !== id);
        } else {
          this.selectedRuleContextIds.push(id);
        }
        this.render();
        const inp = this.el.querySelector('#inpRgSearch');
        if (inp) inp.focus();
      });
    });

    // ParameterSet chip picker
    this.el.querySelector('#btnTogglePsPicker')?.addEventListener('click', () => {
      this.psPickerOpen = !this.psPickerOpen;
      this.rgPickerOpen = false;
      this.render();
    });
    this.el.querySelector('#btnClosePsPicker')?.addEventListener('click', () => {
      this.psPickerOpen = false;
      this.render();
    });
    this.el.querySelectorAll('[data-remove-ps]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.removePs;
        this.selectedParamSetIds = this.selectedParamSetIds.filter(x => x !== id);
        this.render();
      });
    });
    this.el.querySelectorAll('[data-toggle-ps]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.togglePs;
        if (this.selectedParamSetIds.includes(id)) {
          this.selectedParamSetIds = this.selectedParamSetIds.filter(x => x !== id);
        } else {
          this.selectedParamSetIds.push(id);
        }
        this.render();
      });
    });

    // Suite batch inspect buttons
    this.el.querySelectorAll('[data-inspect-suite-case]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [tsId, tgId] = btn.dataset.inspectSuiteCase.split('|');
        this.inspectSuiteCaseLive(tsId, tgId);
      });
    });

    // Objects editor
    this.el.querySelector('#btnAddObject')?.addEventListener('click', () => {
      const firstOt = ots[0];
      if (!firstOt) return;
      const n = this.objects.length + 1;
      const attrs = (firstOt.elem || []).filter(e => e.concept === 'Attribuut');
      this.objects.push({
        id: `obj_${n}`,
        type: firstOt.id,
        attributes: attrs.slice(0, 1).map(a => ({ key: a.id, value: '' })),
        features: [],
      });
      this.render();
    });
    this.el.querySelectorAll('[data-obj-id]').forEach(inp => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.dataset.objId);
        this.objects[idx].id = inp.value.trim() || `obj_${idx + 1}`;
        this.render();
      });
    });
    this.el.querySelectorAll('[data-obj-type]').forEach(sel => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.objType);
        const ot = ots.find(x => x.id === sel.value);
        const attrs = (ot?.elem || []).filter(e => e.concept === 'Attribuut');
        this.objects[idx].type = sel.value;
        this.objects[idx].attributes = attrs.slice(0, 1).map(a => ({ key: a.id, value: '' }));
        this.objects[idx].features = [];
        this.render();
      });
    });
    this.el.querySelectorAll('[data-del-obj]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.objects.splice(Number(btn.dataset.delObj), 1);
        this.render();
      });
    });
    this.el.querySelectorAll('[data-add-attr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.addAttr);
        const ot = ots.find(x => x.id === this.objects[idx].type);
        const attrs = (ot?.elem || []).filter(e => e.concept === 'Attribuut');
        if (!attrs.length) return;
        const used = new Set(this.objects[idx].attributes.map(a => a.key));
        const next = attrs.find(a => !used.has(a.id)) || attrs[0];
        this.objects[idx].attributes.push({ key: next.id, value: '' });
        this.render();
      });
    });
    this.el.querySelectorAll('[data-add-feat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.addFeat);
        const ot = ots.find(x => x.id === this.objects[idx].type);
        const feats = (ot?.elem || []).filter(e => e.concept === 'Kenmerk');
        if (!feats.length) return;
        this.objects[idx].features.push({ key: feats[0].id, value: true });
        this.render();
      });
    });
    this.el.querySelectorAll('[data-attr-key]').forEach(sel => {
      sel.addEventListener('change', () => {
        const [oi, ai] = sel.dataset.attrKey.split('|').map(Number);
        this.objects[oi].attributes[ai].key = sel.value;
      });
    });
    this.el.querySelectorAll('[data-attr-val]').forEach(inp => {
      inp.addEventListener('input', () => {
        const [oi, ai] = inp.dataset.attrVal.split('|').map(Number);
        this.objects[oi].attributes[ai].value = inp.value;
      });
    });
    this.el.querySelectorAll('[data-del-attr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [oi, ai] = btn.dataset.delAttr.split('|').map(Number);
        this.objects[oi].attributes.splice(ai, 1);
        this.render();
      });
    });
    this.el.querySelectorAll('[data-feat-key]').forEach(sel => {
      sel.addEventListener('change', () => {
        const [oi, fi] = sel.dataset.featKey.split('|').map(Number);
        this.objects[oi].features[fi].key = sel.value;
      });
    });
    this.el.querySelectorAll('[data-feat-val]').forEach(sel => {
      sel.addEventListener('change', () => {
        const [oi, fi] = sel.dataset.featVal.split('|').map(Number);
        this.objects[oi].features[fi].value = sel.value === 'true';
      });
    });
    this.el.querySelectorAll('[data-del-feat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [oi, fi] = btn.dataset.delFeat.split('|').map(Number);
        this.objects[oi].features.splice(fi, 1);
        this.render();
      });
    });

    // Facts editor
    this.el.querySelector('#btnAddFact')?.addEventListener('click', () => {
      if (!fts.length) return;
      this.facts.push({ type: fts[0].id, roles: {} });
      this.render();
    });
    this.el.querySelectorAll('[data-fact-type]').forEach(sel => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.factType);
        this.facts[idx] = { type: sel.value, roles: {} };
        this.render();
      });
    });
    this.el.querySelectorAll('[data-fact-role]').forEach(sel => {
      sel.addEventListener('change', () => {
        const [fi, roleId] = sel.dataset.factRole.split('|');
        this.facts[Number(fi)].roles[roleId] = sel.value;
      });
    });
    this.el.querySelectorAll('[data-del-fact]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.facts.splice(Number(btn.dataset.delFact), 1);
        this.render();
      });
    });

    // Expectations editor
    this.el.querySelector('#btnAddExp')?.addEventListener('click', () => {
      const obj = this.objects[0];
      if (!obj) return;
      const otDetails = this.index.getObjectTypeDetails(obj.type);
      const firstAttr = otDetails?.attributes?.[0];
      const firstFeat = otDetails?.features?.[0];
      this.expectations.push({
        objectId: obj.id,
        kind: firstAttr ? 'attribute' : 'feature',
        smiKey: firstAttr?.id || firstFeat?.id || '',
        expected: '',
      });
      this.render();
    });
    this.el.querySelectorAll('[data-exp-obj]').forEach(sel => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.expObj);
        if (sel.value === '__extent__') {
          this.expectations[idx].objectId = '';
          this.expectations[idx].kind = 'objectCount';
          this.expectations[idx].smiKey = ots[0]?.id || '';
        } else if (sel.value === '__universe__') {
          this.expectations[idx].objectId = '';
          this.expectations[idx].kind = 'consistent';
          this.expectations[idx].smiKey = 'universe';
        } else {
          this.expectations[idx].objectId = sel.value;
          const obj = this.objects.find(o => o.id === sel.value);
          const otDetails = obj ? this.index.getObjectTypeDetails(obj.type) : null;
          this.expectations[idx].kind = 'attribute';
          this.expectations[idx].smiKey = otDetails?.attributes?.[0]?.id || '';
        }
        this.render();
      });
    });
    this.el.querySelectorAll('[data-exp-prop]').forEach(sel => {
      sel.addEventListener('change', () => {
        const idx = Number(sel.dataset.expProp);
        const [kind, smiKey] = sel.value.split('|');
        this.expectations[idx].kind = kind;
        this.expectations[idx].smiKey = smiKey;
      });
    });
    this.el.querySelectorAll('[data-exp-val]').forEach(inp => {
      inp.addEventListener('input', () => {
        this.expectations[Number(inp.dataset.expVal)].expected = inp.value;
      });
    });
    this.el.querySelectorAll('[data-del-exp]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.expectations.splice(Number(btn.dataset.delExp), 1);
        this.render();
      });
    });

    // Live session controls
    this.el.querySelector('#btnCheckConsistency')?.addEventListener('click', () => this.runConsistencyCheck());
    this.el.querySelector('#btnDisposeSession')?.addEventListener('click', async () => {
      await this.disposeActiveSessionSilent();
      this.lastCheckResult = null;
      this.render();
      this.onToast('Sessie gesloten');
    });
    this.el.querySelectorAll('[data-select-live-obj]').forEach(btn => {
      btn.addEventListener('click', () => this.inspectSelectedObject(btn.dataset.selectLiveObj, false));
    });
    this.el.querySelectorAll('[data-follow-role]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [fromId, rolKey, roleName, targetId] = btn.dataset.followRole.split('|');
        this.followRoleTarget(fromId, rolKey, roleName, targetId);
      });
    });
    this.el.querySelector('#btnEvalAllObj')?.addEventListener('click', () => {
      if (this.selectedInspectObjectId) this.inspectSelectedObject(this.selectedInspectObjectId, true);
    });
    this.el.querySelectorAll('[data-eval-attr]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [objId, attrKey] = btn.dataset.evalAttr.split('|');
        this.evalSingleAttribute(objId, attrKey);
      });
    });
    this.el.querySelectorAll('[data-eval-feat]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [objId, featKey] = btn.dataset.evalFeat.split('|');
        this.evalSingleFeature(objId, featKey);
      });
    });
    this.el.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', () => this.onNavigateSmi(btn.dataset.nav));
    });
  }
}
