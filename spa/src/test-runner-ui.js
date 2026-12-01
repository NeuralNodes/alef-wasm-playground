/**
 * Interactieve Unit-Test & Live Debug-Inspector UI (ADR-06 / ADR-07).
 *
 * Laat gebruikers binnen de gekozen Service-scope (of volledige SMI):
 *  - Een TeaVM `.wasm` + JS-runtime koppelen (of testen met de SMI Mock)
 *  - Snelle WASM-presets laden (WerkdagenTest, TestModel 1 met rollen/objectcreatie, TestModel 2 met enums/hiërarchie)
 *  - Bestaande TestSet/TestGeval (uit top-level `testSets`) inladen OF ad-hoc objecten & feiten samenstellen op SMI-keys
 *  - Een levende `MerlinSession` starten (`createSession`)
 *  - Verwachtingen controleren (`checkExpectations`: attribute, feature, roleCount, objectCount)
 *  - Interactief door de live object- en relatiegraaf wandelen (rollen volgen, rule-created objecten inspecteren, lazy evalueren)
 */

import { esc } from './smi-renderer.js';

const WKD = '91ada6ff-f45e-4b59-8f7e-7fa6c3590a24_ALEF_Testen.RegelsMetdagsoorten__';
const GEG = '0ee82fa4-d058-4165-ad5a-d5321eff906c_ALEF_Testen.gegevens__';
const REG = 'e29bcd0a-0a79-44cd-98ad-21833e17818b_ALEF_Testen.regels__';

const WASM_PRESETS = [
  {
    id: 'werkdagen',
    label: '1. WerkdagenTest (Datums & Dagsoorten)',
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
    label: '2. TestModel 1 (Meervoudige objecten, Rollen & Objectcreatie)',
    badge: 'TestRegels 1',
    serviceScopeId: '',
    description: 'Donald Duck creëert Huisdier "Pluto" + feit "baasje van"; Rataplan creëert Persoon "Lucky Luke" + feit "aanval op"; Mickey Mouse is via invoerfeit baasje van Fikkie.',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '5308915033918683370'],
    parameterSets: [],
    objects: [
      {
        id: 'p1',
        type: GEG + '5308915033918683372', // Persoon
        attributes: [{ key: GEG + '5308915033918683423', value: 'Donald Duck' }],
        features: [],
      },
      {
        id: 'p2',
        type: GEG + '5308915033918683372', // Persoon
        attributes: [{ key: GEG + '5308915033918683423', value: 'Mickey Mouse' }],
        features: [],
      },
      {
        id: 'h1',
        type: GEG + '5308915033918683392', // Huisdier
        attributes: [{ key: GEG + '1165937504481329139', value: 'Fikkie' }],
        features: [],
      },
      {
        id: 'r1',
        type: GEG + '7593368399143898989', // Roofdier
        attributes: [{ key: GEG + '7593368399143900090', value: 'Rataplan' }],
        features: [],
      },
    ],
    facts: [
      {
        type: GEG + '5308915033918707770', // baasje van
        roles: {
          [GEG + '5308915033918708060']: 'p2', // baasje = Mickey Mouse
          [GEG + '5308915033918710721']: 'h1', // gezelschapsdier = Fikkie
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
    label: '3. TestModel 2 (Enums, Hiërarchie-rollen & Objectcreatie)',
    badge: 'TestRegels 2',
    serviceScopeId: '',
    description: 'Werknemers met enum Vervoerswijze (OV / Fiets / Skateboard) + zelf-referentie "onderknuppel" → creëert live TegemoetkomingObj (100 en 250).',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '4936105317114451603'],
    parameterSets: [],
    objects: [
      {
        id: 'w1',
        type: GEG + '4936105317114451334', // Werknemer
        attributes: [{ key: GEG + '4936105317114454756', value: 'OV' }],
        features: [],
      },
      {
        id: 'w2',
        type: GEG + '4936105317114451334', // Werknemer
        attributes: [{ key: GEG + '4936105317114454756', value: 'Fiets' }],
        features: [],
      },
      {
        id: 'w3',
        type: GEG + '4936105317114451334', // Werknemer
        attributes: [{ key: GEG + '4936105317114454756', value: 'Skateboard' }],
        features: [],
      },
    ],
    facts: [
      {
        type: GEG + '8220867309770704303', // onderknuppel
        roles: {
          [GEG + '8220867309770704305']: 'w1', // rapporterende = w1
          [GEG + '8220867309770704335']: 'w2', // leidinggevende = w2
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
    label: '4. Huis (Consistentieregel)',
    badge: 'Huis',
    serviceScopeId: '',
    description: 'Consistentieregel "Een schuurtje is geen huis" (woonoppervlak ≥ 10 én aantal ramen ≥ 2): villa is consistent, schuurtje is inconsistent.',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '5456517146936294913'],
    parameterSets: [],
    objects: [
      {
        id: 'villa',
        type: GEG + '5456517146936293378', // Huis
        attributes: [
          { key: GEG + '5456517146936293408', value: '50' },
          { key: GEG + '5456517146936293566', value: '4' },
        ],
        features: [],
      },
      {
        id: 'schuurtje',
        type: GEG + '5456517146936293378', // Huis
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
    label: '5. Condities (Kenmerken)',
    badge: 'SamengesteldeCondities',
    serviceScopeId: '',
    description: 'Invoer-kenmerken (a, b, c, d) op "bak" leiden afgeleide kenmerken af (alle, geen, ten minste 2, ten hoogste 2, precies 2).',
    workingDate: '2025-01-01T00:00:00',
    ruleContexts: [REG + '3348627138562155772'],
    parameterSets: [],
    objects: [
      {
        id: 'bak_twee',
        type: GEG + '3348627138562164923', // bak
        attributes: [],
        features: [
          { key: GEG + '3348627138562165736', value: true },
          { key: GEG + '3348627138562166565', value: true },
        ],
      },
      {
        id: 'bak_alle',
        type: GEG + '3348627138562164923', // bak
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
    this.activePresetId = null;
    this.wasmJsUrl = './wasm/merlin.wasm-runtime.js';
    this.wasmBinUrl = './wasm/merlin.wasm';

    // Editable scenario state (uses SMI-keys!)
    this.workingDate = '2025-01-01T00:00:00';
    this.lazyEval = true;
    this.selectedRuleContextIds = [];
    this.selectedParamSetIds = [];
    this.objects = [];
    this.facts = [];
    this.expectations = [];

    // Live session state
    this.activeSessionId = null;
    this.sessionObjects = [];
    this.sessionFacts = [];
    this.selectedInspectObjectId = null;
    this.inspectedObjectData = null;
    this.navTrail = []; // [{ objectId, label, viaRole }]
    this.lastCheckResult = null;
    this.lastConsistencyResult = null;
    this.lastError = null;
  }

  setSmi(index, serviceScopeId = '') {
    this.index = index;
    this.serviceScopeId = serviceScopeId || '';
    this.resetScenarioForScope();
    this.render();
  }

  setServiceScope(serviceScopeId) {
    this.serviceScopeId = serviceScopeId || '';
    this.resetScenarioForScope();
    this.render();
  }

  getScopedRoots() {
    if (!this.index) return [];
    const scopeIds = this.serviceScopeId ? this.index.getServiceScopeRootIds(this.serviceScopeId) : null;
    return this.index.rootnodes.filter(r => !scopeIds || scopeIds.has(r.id));
  }

  getScopedObjectTypes() {
    const roots = this.getScopedRoots();
    const out = [];
    for (const r of roots) {
      if (r.concept === 'ObjectModel') {
        for (const el of r.elem || []) {
          if (el.concept === 'ObjectType') out.push({ ...el, _model: r });
        }
      }
    }
    return out;
  }

  getScopedFeitTypes() {
    const roots = this.getScopedRoots();
    const out = [];
    for (const r of roots) {
      if (r.concept === 'ObjectModel') {
        for (const el of r.elem || []) {
          if (el.concept === 'FeitType') out.push({ ...el, _model: r });
        }
      }
    }
    return out;
  }

  getScopedRegelgroepen() {
    return this.getScopedRoots().filter(r => r.concept === 'Regelgroep');
  }

  getScopedParametersets() {
    return this.getScopedRoots().filter(r => r.concept === 'Parameterset');
  }

  getRolesForObjectType(otId) {
    const fts = this.getScopedFeitTypes();
    const out = [];
    for (const ft of fts) {
      for (const rol of ft.rollen || []) {
        const ownerRef = rol.eigenaar?.$ref;
        if (ownerRef === otId) {
          out.push({ id: rol.id, name: rol.presentation, feitName: ft.presentation });
        }
      }
    }
    return out;
  }

  applyPreset(presetId) {
    const preset = WASM_PRESETS.find(p => p.id === presetId);
    if (!preset) return;
    this.disposeActiveSessionSilent();
    this.activePresetId = preset.id;
    this.lastCheckResult = null;
    this.lastError = null;
    this.navTrail = [];

    if (preset.serviceScopeId !== this.serviceScopeId) {
      this.serviceScopeId = preset.serviceScopeId;
      this.onServiceScopeChange?.(this.serviceScopeId);
    }

    this.workingDate = preset.workingDate;
    this.selectedRuleContextIds = preset.ruleContexts.slice();
    this.selectedParamSetIds = preset.parameterSets.slice();
    this.objects = JSON.parse(JSON.stringify(preset.objects));
    this.facts = JSON.parse(JSON.stringify(preset.facts));
    this.expectations = JSON.parse(JSON.stringify(preset.expectations));

    this.render();
    this.onToast(`Preset geladen: ${preset.label}`);
  }

  resetScenarioForScope() {
    this.disposeActiveSessionSilent();
    this.activePresetId = null;
    this.lastCheckResult = null;
    this.lastError = null;

    const rgs = this.getScopedRegelgroepen();
    const psets = this.getScopedParametersets();
    const ots = this.getScopedObjectTypes();

    this.selectedRuleContextIds = rgs.map(r => r.id);
    this.selectedParamSetIds = psets.map(p => p.id);
    this.facts = [];
    this.expectations = [];

    if (ots.length) {
      const firstOt = ots[0];
      const attrs = (firstOt.elem || []).filter(e => e.concept === 'Attribuut');
      if (firstOt.id === WKD + '2451177311546257606') {
        this.applyPreset('werkdagen');
        return;
      }
      this.objects = [{
        id: 'obj_1',
        type: firstOt.id,
        attributes: attrs.slice(0, 1).map(a => ({ key: a.id, value: '' })),
        features: [],
      }];
      if (attrs.length > 1) {
        this.expectations = [{
          objectId: 'obj_1',
          kind: 'attribute',
          smiKey: attrs[1].id,
          expected: '',
        }];
      }
    } else {
      this.objects = [];
    }
  }

  loadTestGevalFromSmi(testSetId, testGevalId) {
    if (!this.index) return;
    const ts = this.index.testSets.find(t => t.id === testSetId);
    const tg = ts?.testGevallen?.find(g => g.id === testGevalId) || ts?.testGevallen?.[0];
    if (!tg) return;
    this.disposeActiveSessionSilent();
    this.activePresetId = null;
    if (tg.workingDate) this.workingDate = tg.workingDate;
    if (Array.isArray(tg.ruleContexts)) this.selectedRuleContextIds = tg.ruleContexts.slice();
    if (Array.isArray(tg.parameterSets)) this.selectedParamSetIds = tg.parameterSets.slice();
    if (Array.isArray(tg.objects)) {
      this.objects = tg.objects.map(o => ({
        id: o.id,
        type: o.type,
        attributes: Object.entries(o.attributes || {}).map(([key, value]) => ({ key, value: String(value ?? '') })),
        features: Object.entries(o.features || {}).map(([key, value]) => ({ key, value: Boolean(value) })),
      }));
    }
    this.facts = Array.isArray(tg.facts) ? JSON.parse(JSON.stringify(tg.facts)) : [];
    this.expectations = Array.isArray(tg.expectations) ? JSON.parse(JSON.stringify(tg.expectations)) : [];
    this.render();
    this.onToast(`Testgeval "${tg.presentation || tg.name}" geladen`);
  }

  async disposeActiveSessionSilent() {
    if (this.activeSessionId) {
      const old = this.activeSessionId;
      this.activeSessionId = null;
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

  async startSession({ runChecks = false } = {}) {
    this.lastError = null;
    try {
      await this.disposeActiveSessionSilent();
      const summary = await this.client.createSession(this.buildInitPayload());
      this.activeSessionId = summary.sessionId;
      this.sessionObjects = summary.objects || [];
      this.sessionFacts = summary.facts || [];
      this.lastCheckResult = null;
      this.lastConsistencyResult = null;
      this.navTrail = [];

      if (runChecks && this.expectations.some(e => e.smiKey && (e.kind === 'objectCount' || e.kind === 'consistent' || e.objectId))) {
        const activeExps = this.expectations.filter(e => e.smiKey && (e.kind === 'objectCount' || e.kind === 'consistent' || e.objectId));
        this.lastCheckResult = await this.client.checkExpectations(this.activeSessionId, activeExps);
        if (this.lastCheckResult.objects) this.sessionObjects = this.lastCheckResult.objects;
        if (this.lastCheckResult.facts) this.sessionFacts = this.lastCheckResult.facts;
      }

      if (this.sessionObjects.length) {
        await this.inspectSelectedObject(this.sessionObjects[0].id, false, { resetTrail: true });
      } else {
        this.render();
      }
      this.onToast(runChecks ? 'Sessie gestart en verwachtingen gecontroleerd' : `Live MerlinSession gestart (${this.activeSessionId})`);
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async inspectSelectedObject(objectId, evaluate = false, { viaRole = null, resetTrail = false } = {}) {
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
      this.render();
    } catch (err) {
      this.lastError = err.message || String(err);
      this.render();
    }
  }

  async followRoleTarget(fromObjectId, rolSmiKey, roleName, targetObjectId) {
    if (!this.activeSessionId) return;
    try {
      // Explicit inspectRole call so the WASM Protocol log records role traversal too!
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
      this.onToast(res.mode === 'wasm' ? 'TeaVM Merlin WASM geladen!' : res.message);
      this.render();
    } catch (err) {
      this.lastError = `WASM laden mislukt: ${err.message}`;
      this.render();
    }
  }

  async handleSwitchToMock() {
    const res = await this.client.loadWasm('', '');
    this.onEngineModeChange(res.mode);
    this.onToast(res.message);
    this.render();
  }

  render() {
    if (!this.index) {
      this.el.innerHTML = '<div class="empty">Laad eerst een SMI JSON bestand.</div>';
      return;
    }

    const ots = this.getScopedObjectTypes();
    const rgs = this.getScopedRegelgroepen();
    const psets = this.getScopedParametersets();
    const fts = this.getScopedFeitTypes();
    const scopeService = this.serviceScopeId ? this.index.resolveRef(this.serviceScopeId)?.node : null;
    const activePreset = WASM_PRESETS.find(p => p.id === this.activePresetId);

    this.el.innerHTML = `
      <div class="wasm-banner">
        <span class="badge ${this.client.mode === 'wasm' ? 'ok' : 'warn'}">
          ${this.client.mode === 'wasm' ? 'TeaVM WASM actief' : 'SMI Mock-modus'}
        </span>
        <input type="text" id="wasmJsInput" value="${esc(this.wasmJsUrl)}" placeholder="/wasm/merlin.wasm-runtime.js" title="TeaVM JS runtime module URL">
        <input type="text" id="wasmBinInput" value="${esc(this.wasmBinUrl)}" placeholder="/wasm/merlin.wasm" title="TeaVM .wasm binary URL">
        <button class="btn sm" id="btnLoadWasm">Laad TeaVM WASM</button>
        ${this.client.mode === 'wasm' ? '<button class="btn sm ghost" id="btnUseMock">Gebruik Mock</button>' : ''}
        <button class="btn sm ghost" id="btnCaps">Capabilities</button>
      </div>

      <div class="preset-bar">
        <span class="preset-bar-label">WASM-scenario's:</span>
        ${WASM_PRESETS.map(p => `
          <button class="pill ${this.activePresetId === p.id ? 'active' : ''}" data-preset="${esc(p.id)}" title="${esc(p.description)}">
            ${esc(p.label)}
          </button>
        `).join('')}
        ${activePreset ? `<div style="width:100%;font-size:12px;color:var(--muted);margin-top:2px">${esc(activePreset.description)}</div>` : ''}
      </div>

      ${this.lastError ? `<div class="section-card" style="border-color:var(--err)"><div class="section-body" style="color:var(--err)"><strong>Fout:</strong> ${esc(this.lastError)}</div></div>` : ''}

      <div class="runner-grid">
        <!-- LINKS: SCENARIO & INVOER (SMI-KEYED) -->
        <div>
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-TestSet">1. Scenario &amp; Scope</span>
              <h3>${scopeService ? `Service: ${esc(scopeService.presentation)}` : 'Volledige SMI'}</h3>
              <span class="badge" style="margin-left:auto">${rgs.length} regelgroepen · ${ots.length} objecttypes</span>
            </div>
            <div class="section-body">
              <div class="form-row">
                <div class="field">
                  <label for="inpWorkingDate">Rekendatum (workingDate)</label>
                  <input type="text" id="inpWorkingDate" value="${esc(this.workingDate)}">
                </div>
                <div class="field" style="flex:0 0 auto;min-width:120px">
                  <label>Evaluatiemodus</label>
                  <label class="toggle-inline" style="padding:6px 0">
                    <input type="checkbox" id="chkLazyEval" ${this.lazyEval ? 'checked' : ''}>
                    <span>Lazy evaluation</span>
                  </label>
                </div>
              </div>

              <div class="field" style="margin-bottom:10px">
                <label>Actieve Regelgroepen (${this.selectedRuleContextIds.length}/${rgs.length})</label>
                <div style="display:flex;gap:5px;flex-wrap:wrap;max-height:92px;overflow-y:auto;padding:4px 0">
                  ${rgs.length ? rgs.map(rg => {
                    const on = this.selectedRuleContextIds.includes(rg.id);
                    return `<button class="pill ${on ? 'active' : ''}" data-toggle-rg="${esc(rg.id)}" title="${esc(rg.id)}">${esc(rg.presentation)}</button>`;
                  }).join('') : '<span class="empty" style="padding:0">Geen regelgroepen in scope</span>'}
                </div>
              </div>

              ${psets.length ? `
                <div class="field" style="margin-bottom:10px">
                  <label>Parametersets (${this.selectedParamSetIds.length}/${psets.length})</label>
                  <div style="display:flex;gap:5px;flex-wrap:wrap">
                    ${psets.map(ps => {
                      const on = this.selectedParamSetIds.includes(ps.id);
                      return `<button class="pill ${on ? 'active' : ''}" data-toggle-ps="${esc(ps.id)}" title="${esc(ps.id)}">${esc(ps.presentation)}</button>`;
                    }).join('')}
                  </div>
                </div>
              ` : ''}

              ${this.index.testSets.length ? `
                <div class="field">
                  <label>Laad bestaand TestGeval uit <code>smi.testSets</code></label>
                  <select id="selSmiTestGeval">
                    <option value="">— kies een TestGeval —</option>
                    ${this.index.testSets.flatMap(ts => (ts.testGevallen || []).map(g =>
                      `<option value="${esc(ts.id)}|${esc(g.id)}">${esc(ts.presentation || ts.name)} → ${esc(g.presentation || g.name)}</option>`
                    )).join('')}
                  </select>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- OBJECTEN INVOER -->
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-ObjectModel">2. Invoerobjecten (SMI-keys)</span>
              <h3>${this.objects.length} object(en)</h3>
              <button class="btn sm ghost" style="margin-left:auto" id="btnAddObject" ${!ots.length ? 'disabled' : ''}>+ Object</button>
            </div>
            <div class="section-body">
              ${this.objects.map((o, idx) => this.renderObjectEditor(o, idx, ots)).join('') || '<div class="empty">Voeg een object toe om een MerlinSession te starten.</div>'}
            </div>
          </div>

          <!-- FEITEN (RELATIES) -->
          ${fts.length ? `
            <div class="section-card">
              <div class="section-head">
                <span class="badge">3. Invoerfeiten / Relaties</span>
                <h3>${this.facts.length} feit(en)</h3>
                <button class="btn sm ghost" style="margin-left:auto" id="btnAddFact">+ Feit</button>
              </div>
              <div class="section-body">
                ${this.facts.map((f, idx) => this.renderFactEditor(f, idx, fts)).join('') || '<div class="empty">Geen invoerrelaties ingesteld (regels kunnen nog steeds zelf feiten &amp; objecten creëren).</div>'}
              </div>
            </div>
          ` : ''}

          <!-- VERWACHTINGEN -->
          <div class="section-card">
            <div class="section-head">
              <span class="badge c-TestSet">4. Verwachtingen (ExpectationChecker)</span>
              <h3>${this.expectations.length} check(s)</h3>
              <button class="btn sm ghost" style="margin-left:auto" id="btnAddExp" ${!this.objects.length ? 'disabled' : ''}>+ Verwachting</button>
            </div>
            <div class="section-body">
              ${this.expectations.map((ex, idx) => this.renderExpectationEditor(ex, idx, ots)).join('') || '<div class="empty">Optioneel: voeg verwachte uitkomsten toe voor groen/rood testresultaat.</div>'}
              <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
                <button class="btn ok" id="btnRunTest" ${!this.objects.length ? 'disabled' : ''}>▶ Start sessie &amp; draai checks</button>
                <button class="btn ghost" id="btnStartOnly" ${!this.objects.length ? 'disabled' : ''}>Start lege lazy sessie</button>
              </div>
            </div>
          </div>
        </div>

        <!-- RECHTS: LIVE MERLIN SESSION & ON-DEMAND DEBUG INSPECTOR -->
        <div>
          <div class="section-card">
            <div class="section-head">
              <span class="badge ${this.activeSessionId ? 'ok' : ''}">Live MerlinSession</span>
              <h3>${this.activeSessionId ? esc(this.activeSessionId) : 'Geen actieve sessie'}</h3>
              ${this.activeSessionId ? '<button class="btn sm ghost" style="margin-left:auto" id="btnCheckConsistency">Check consistentie</button><button class="btn sm ghost" id="btnDisposeSession">Sluit sessie</button>' : ''}
            </div>
            <div class="section-body">
              ${this.renderLiveSessionPanel()}
            </div>
          </div>
        </div>
      </div>
    `;

    this.bindEvents(ots, fts);
  }

  renderObjectEditor(o, idx, ots) {
    const ot = ots.find(x => x.id === o.type) || ots[0];
    const otAttrs = (ot?.elem || []).filter(e => e.concept === 'Attribuut');
    const otFeats = (ot?.elem || []).filter(e => e.concept === 'Kenmerk');

    return `
      <div class="obj-card">
        <div class="obj-card-head">
          <input type="text" value="${esc(o.id)}" data-obj-id="${idx}" style="width:82px;padding:4px 7px;border-radius:6px;border:1px solid var(--border-strong);background:var(--surface);color:var(--fg);font-family:var(--mono);font-size:12px">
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
    const ft = fts.find(x => x.id === f.type) || fts[0];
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

  renderLiveSessionPanel() {
    if (!this.activeSessionId) {
      return `
        <div class="empty">
          Kies bovenaan een van de 3 <strong>WASM-scenario's</strong> en klik op <strong>Start sessie &amp; draai checks</strong> om een levende <code>MerlinSession</code> in TeaVM WASM op te bouwen.<br><br>
          Daarna kun je hier objecten (inclusief door regels gecreëerde objecten!), attributen én <strong>rollen/relaties</strong> interactief aanklikken om door de live objectgraaf te wandelen (ADR-07).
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
          Live objecten in MUniverse (${inputObjs.length} input · ${createdObjs.length} door regels gecreëerd)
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
          Attributen &amp; Kenmerken (klik Evalueer voor lazy evaluatie)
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
                <span class="live-prop-val">${hasVal ? esc(info.value) : '— (niet geëvalueerd)'}</span>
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
                <span class="live-prop-val">${isEval ? esc(info.value) : '— (niet geëvalueerd)'}</span>
                ${!isEval ? `<button class="btn sm ghost" data-eval-feat="${esc(d.objectId)}|${esc(k)}">Evalueer</button>` : ''}
              </div>
            </div>`;
        }).join('')}

        ${roleEntries.length ? `
          <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.04em;margin:12px 0 5px">
            Rollen &amp; Relaties (klik op een doelobject om de rol live te volgen)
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
          Alle live Feiten in sessie (${this.sessionFacts.length})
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

  bindEvents(ots, fts) {
    this.el.querySelector('#wasmJsInput')?.addEventListener('input', e => { this.wasmJsUrl = e.target.value; });
    this.el.querySelector('#wasmBinInput')?.addEventListener('input', e => { this.wasmBinUrl = e.target.value; });
    this.el.querySelector('#btnLoadWasm')?.addEventListener('click', () => this.handleLoadWasmClick());
    this.el.querySelector('#btnUseMock')?.addEventListener('click', () => this.handleSwitchToMock());
    this.el.querySelector('#btnCaps')?.addEventListener('click', async () => {
      const caps = await this.client.getCapabilities();
      this.onToast(`Engine: ${caps.engine} (${(caps.objectTypes || []).length} objecttypes, ${(caps.factTypes || []).length} feittypen)`);
    });

    this.el.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => this.applyPreset(btn.dataset.preset));
    });

    this.el.querySelector('#inpWorkingDate')?.addEventListener('input', e => { this.workingDate = e.target.value; });
    this.el.querySelector('#chkLazyEval')?.addEventListener('change', e => { this.lazyEval = e.target.checked; });

    this.el.querySelector('#selSmiTestGeval')?.addEventListener('change', e => {
      if (!e.target.value) return;
      const [tsId, tgId] = e.target.value.split('|');
      this.loadTestGevalFromSmi(tsId, tgId);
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

    this.el.querySelector('#btnRunTest')?.addEventListener('click', () => this.startSession({ runChecks: true }));
    this.el.querySelector('#btnStartOnly')?.addEventListener('click', () => this.startSession({ runChecks: false }));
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
