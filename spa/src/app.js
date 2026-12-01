import { buildSmiIndex } from './smi-index.js';
import { esc, renderRootNode, smiKeyChip } from './smi-renderer.js';
import { MerlinClient } from './merlin-client.js';
import { TestRunnerUI } from './test-runner-ui.js';

const $ = id => document.getElementById(id);

const state = {
  index: null,
  mode: 'explorer',       // 'explorer' | 'runner'
  serviceScopeId: '',     // '' = volledige SMI
  conceptFilter: '',      // '' = alle concepten
  searchQuery: '',
  selectedRootId: null,
  focusNodeId: null,
  showRawJson: false,
  showOrigins: false,
  history: [],
  historyPos: -1,
  inspectorTab: 'context',
};

let toastTimer = null;
function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

function copyText(text) {
  if (!text) return;
  navigator.clipboard?.writeText(text).then(() => toast('SMI-key gekopieerd')).catch(() => toast(text));
}

function updateEnginePill(mode) {
  const pill = $('engineStatusPill');
  const txt = $('engineStatusText');
  pill.classList.toggle('wasm', mode === 'wasm');
  pill.classList.toggle('mock', mode !== 'wasm');
  txt.textContent = mode === 'wasm' ? 'Worker: TeaVM WASM' : 'Worker: SMI Mock';
}

const merlinClient = new MerlinClient((log, mode) => {
  updateEnginePill(mode);
  renderProtocolInspector(log);
});

const runnerUI = new TestRunnerUI($('runnerView'), {
  client: merlinClient,
  onToast: toast,
  onNavigateSmi: (id) => {
    setMode('explorer');
    navigateToId(id);
  },
  onEngineModeChange: updateEnginePill,
  onServiceScopeChange: (scopeId) => {
    state.serviceScopeId = scopeId || '';
    $('serviceScopeSelect').value = state.serviceScopeId;
    renderSidebar();
  },
});

function setMode(mode) {
  state.mode = mode;
  $('modeExplorer').classList.toggle('active', mode === 'explorer');
  $('modeRunner').classList.toggle('active', mode === 'runner');
  $('explorerBar').classList.toggle('hidden', mode !== 'explorer');
  $('explorerView').classList.toggle('hidden', mode !== 'explorer');
  $('runnerView').classList.toggle('hidden', mode !== 'runner');
  if (mode === 'runner') {
    runnerUI.render();
  }
}

function setInspectorTab(tab) {
  state.inspectorTab = tab;
  document.querySelectorAll('.ins-tab').forEach(b => b.classList.toggle('active', b.dataset.ins === tab));
  $('inspectorContext').classList.toggle('hidden', tab !== 'context');
  $('inspectorProtocol').classList.toggle('hidden', tab !== 'protocol');
}

function getAllTopLevelItems() {
  if (!state.index) return [];
  const scopeIds = state.serviceScopeId ? state.index.getServiceScopeRootIds(state.serviceScopeId) : null;
  const roots = state.index.rootnodes.filter(r => !scopeIds || scopeIds.has(r.id));
  const tests = state.index.testSets.map(t => ({ ...t, concept: t.concept || 'TestSet' }));
  return [...roots, ...tests];
}

function populateServiceScopeSelect() {
  const sel = $('serviceScopeSelect');
  sel.innerHTML = '<option value="">Volledige SMI</option>';
  if (!state.index) return;
  for (const s of state.index.services) {
    const scopeSize = state.index.getServiceScopeRootIds(s.id)?.size || 0;
    const opt = document.createElement('option');
    opt.value = s.id;
    opt.textContent = `${s.presentation} (${scopeSize} roots)`;
    sel.appendChild(opt);
  }
  sel.value = state.serviceScopeId;
}

function renderSidebar() {
  const items = getAllTopLevelItems();
  const counts = {};
  for (const it of items) {
    const c = it.concept || 'Overig';
    counts[c] = (counts[c] || 0) + 1;
  }

  const order = ['Service', 'ObjectModel', 'Regelgroep', 'RegelgroepBundel', 'Parameterset', 'Invoerberichtmapping', 'Uitvoerberichtmapping', 'Enumeratiemapping', 'TestSet', 'Flow'];
  const concepts = Object.keys(counts).sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
  });

  $('conceptPills').innerHTML = [
    `<button class="pill ${!state.conceptFilter ? 'active' : ''}" data-concept="">Alle (${items.length})</button>`,
    ...concepts.map(c => `<button class="pill ${state.conceptFilter === c ? 'active' : ''}" data-concept="${esc(c)}">${esc(c)} (${counts[c]})</button>`),
  ].join('');

  $('conceptPills').querySelectorAll('[data-concept]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.conceptFilter = btn.dataset.concept;
      renderSidebar();
    });
  });

  const q = state.searchQuery.trim().toLowerCase();
  const filtered = [];

  if (q && state.index) {
    // Search across all indexed nodes inside current scope
    const scopeIds = state.serviceScopeId ? state.index.getServiceScopeRootIds(state.serviceScopeId) : null;
    for (const [id, entry] of state.index.byId.entries()) {
      const root = entry.root;
      if (scopeIds && root?.id && !scopeIds.has(root.id)) continue;
      if (state.conceptFilter && root?.concept !== state.conceptFilter && entry.node.concept !== state.conceptFilter) continue;
      const hay = `${entry.node.presentation || ''} ${entry.node.concept || ''} ${id} ${root?.locatie?.model || ''}`.toLowerCase();
      if (hay.includes(q)) {
        filtered.push({
          id,
          concept: entry.node.concept,
          presentation: entry.node.presentation || id,
          sub: entry.node === root ? (root.locatie?.model || '') : `${root.concept}: ${root.presentation}`,
          isActive: id === state.focusNodeId || id === state.selectedRootId,
        });
      }
      if (filtered.length >= 200) break;
    }
  } else {
    for (const it of items) {
      if (state.conceptFilter && it.concept !== state.conceptFilter) continue;
      filtered.push({
        id: it.id,
        concept: it.concept,
        presentation: it.presentation || it.name || it.id,
        sub: it.locatie ? `${it.locatie.module} · ${it.locatie.model}` : '',
        isActive: it.id === state.selectedRootId,
      });
    }
  }

  $('navMeta').textContent = q
    ? `${filtered.length} zoekresultaten voor “${state.searchQuery.trim()}”`
    : `${filtered.length} van ${items.length} rootnodes`;

  $('navList').innerHTML = filtered.length
    ? filtered.map(it => `
        <button class="nav-item ${it.isActive ? 'active' : ''}" data-nav="${esc(it.id)}">
          <div class="nav-item-top">
            <span class="badge c-${esc(it.concept)}">${esc(it.concept)}</span>
            <span class="nav-item-name">${esc(it.presentation)}</span>
          </div>
          ${it.sub ? `<span class="nav-item-sub">${esc(it.sub)}</span>` : ''}
        </button>`).join('')
    : '<div class="empty">Geen overeenkomende elementen.</div>';

  $('navList').querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.mode !== 'explorer') setMode('explorer');
      navigateToId(btn.dataset.nav);
    });
  });
}

function navigateToId(id, { pushHistory = true } = {}) {
  if (!state.index || !id) return;
  const entry = state.index.resolveRef(id);
  if (!entry) {
    toast(`SMI-key niet gevonden in huidige SMI: ${id}`);
    return;
  }
  state.selectedRootId = entry.root.id;
  state.focusNodeId = entry.node.id;

  if (pushHistory) {
    state.history = state.history.slice(0, state.historyPos + 1);
    state.history.push(id);
    state.historyPos = state.history.length - 1;
  }
  updateHistoryButtons();
  renderSidebar();
  renderExplorer();
  renderContextInspector(entry);

  if (entry.node.id !== entry.root.id) {
    requestAnimationFrame(() => {
      const targetEl = document.getElementById(`node-${entry.node.id}`);
      if (targetEl) targetEl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }
}

function updateHistoryButtons() {
  $('btnBack').disabled = state.historyPos <= 0;
  $('btnForward').disabled = state.historyPos >= state.history.length - 1;
}

function renderExplorer() {
  const view = $('explorerView');
  view.classList.toggle('show-origins', state.showOrigins);

  const rootEntry = state.selectedRootId ? state.index.resolveRef(state.selectedRootId) : null;
  const root = rootEntry?.root || null;
  const focusEntry = state.focusNodeId ? state.index.resolveRef(state.focusNodeId) : null;

  $('breadcrumbs').innerHTML = root
    ? `${esc(root.locatie?.module || 'SMI')} › ${esc(root.locatie?.model || '')} › <strong>${esc(root.presentation || root.id)}</strong>` +
      (focusEntry && focusEntry.node.id !== root.id ? ` › ${esc(focusEntry.node.concept)}: <strong>${esc(focusEntry.node.presentation)}</strong>` : '')
    : 'Selecteer een rootnode links';

  view.innerHTML = renderRootNode(state.index, root, {
    focusId: state.focusNodeId,
    showRaw: state.showRawJson,
  });

  view.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => navigateToId(btn.dataset.nav));
  });
  view.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy));
  });
  view.querySelectorAll('[data-open-runner]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.serviceScopeId = btn.dataset.openRunner;
      $('serviceScopeSelect').value = state.serviceScopeId;
      runnerUI.setServiceScope(state.serviceScopeId);
      setMode('runner');
      renderSidebar();
    });
  });
  view.querySelectorAll('[data-run-testset]').forEach(btn => {
    btn.addEventListener('click', () => {
      setMode('runner');
      runnerUI.selectTestSet(btn.dataset.runTestset, { caseId: '__all__', autoRun: true });
    });
  });
  view.querySelectorAll('[data-run-testgeval]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tsId, tgId] = btn.dataset.runTestgeval.split('|');
      setMode('runner');
      runnerUI.selectTestSet(tsId, { caseId: tgId, autoRun: true });
    });
  });
}

function renderContextInspector(entry) {
  const el = $('inspectorContext');
  if (!entry || !state.index) {
    el.innerHTML = '<div class="empty">Selecteer een entiteit om relaties en back-references te bekijken.</div>';
    return;
  }

  const node = entry.node;
  const backRefs = state.index.getBackRefs(node.id);
  const rootBackRefs = node.id !== entry.root.id ? state.index.getBackRefs(entry.root.id) : [];

  el.innerHTML = `
    <div class="ins-section">
      <h4>Geselecteerde entiteit</h4>
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
        <span class="badge c-${esc(node.concept)}">${esc(node.concept)}</span>
        <strong>${esc(node.presentation || node.name || '')}</strong>
      </div>
      ${smiKeyChip(node.id)}
    </div>

    <div class="ins-section">
      <h4>Gebruikt door (${backRefs.length})</h4>
      <div class="ref-list">
        ${backRefs.length ? backRefs.slice(0, 40).map(b => `
          <button class="ref-row" data-nav="${esc(b.node.id)}">
            <span class="badge c-${esc(b.root.concept)}">${esc(b.node.concept)}</span>
            <span class="ref-row-txt" title="${esc(b.root.presentation)} › ${esc(b.node.presentation)}">${esc(b.node.presentation || b.root.presentation)}</span>
          </button>`).join('') : '<div class="empty" style="padding:4px 0">Geen inkomende referenties op deze node.</div>'}
      </div>
    </div>

    ${rootBackRefs.length ? `
      <div class="ins-section">
        <h4>Root gebruikt door (${rootBackRefs.length})</h4>
        <div class="ref-list">
          ${rootBackRefs.slice(0, 25).map(b => `
            <button class="ref-row" data-nav="${esc(b.node.id)}">
              <span class="badge c-${esc(b.root.concept)}">${esc(b.node.concept)}</span>
              <span class="ref-row-txt">${esc(b.node.presentation || b.root.presentation)}</span>
            </button>`).join('')}
        </div>
      </div>` : ''}
  `;

  el.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      setMode('explorer');
      navigateToId(btn.dataset.nav);
    });
  });
  el.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy));
  });
}

function renderProtocolInspector(log) {
  const el = $('inspectorProtocol');
  if (!log.length) {
    el.innerHTML = '<div class="empty">Nog geen Worker/WASM-aanroepen uitgevoerd. Start een sessie in de Test Runner.</div>';
    return;
  }
  el.innerHTML = log.map(item => `
    <details class="proto-entry">
      <summary class="proto-head">
        <span class="badge ${item.ok ? 'ok' : 'err'}">${item.ok ? 'OK' : 'ERR'}</span>
        <strong>${esc(item.method)}</strong>
        <span style="margin-left:auto;color:var(--muted)">${item.durationMs}ms · ${esc(item.time)}</span>
      </summary>
      <pre class="proto-body">→ REQ:\n${esc(JSON.stringify(item.request, null, 2))}\n\n← RES:\n${esc(JSON.stringify(item.response, null, 2))}</pre>
    </details>
  `).join('');
}

async function loadSmiData(rawJson, sourceName) {
  const index = buildSmiIndex(rawJson, sourceName);
  state.index = index;
  state.serviceScopeId = '';
  state.conceptFilter = '';
  state.searchQuery = '';
  state.history = [];
  state.historyPos = -1;
  $('navSearch').value = '';

  $('smiStats').textContent = `${sourceName} · ${index.rootnodes.length} roots · ${index.byId.size} SMI-keys · ${index.services.length} services`;
  populateServiceScopeSelect();
  renderSidebar();

  await merlinClient.syncSmiIndex(index);
  runnerUI.setSmi(index, '');

  const first = index.services[0] || index.rootnodes[0];
  if (first) navigateToId(first.id);
}

// Wire top-level controls
$('modeExplorer').addEventListener('click', () => setMode('explorer'));
$('modeRunner').addEventListener('click', () => setMode('runner'));

$('serviceScopeSelect').addEventListener('change', (e) => {
  state.serviceScopeId = e.target.value;
  renderSidebar();
  runnerUI.setServiceScope(state.serviceScopeId);
  if (state.serviceScopeId && state.mode === 'explorer') {
    navigateToId(state.serviceScopeId);
  }
});

$('navSearch').addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  renderSidebar();
});

$('btnBack').addEventListener('click', () => {
  if (state.historyPos > 0) {
    state.historyPos--;
    navigateToId(state.history[state.historyPos], { pushHistory: false });
  }
});
$('btnForward').addEventListener('click', () => {
  if (state.historyPos < state.history.length - 1) {
    state.historyPos++;
    navigateToId(state.history[state.historyPos], { pushHistory: false });
  }
});

$('toggleOrigins').addEventListener('change', (e) => {
  state.showOrigins = e.target.checked;
  $('explorerView').classList.toggle('show-origins', state.showOrigins);
});

$('btnShowRawJson').addEventListener('click', () => {
  state.showRawJson = !state.showRawJson;
  $('btnShowRawJson').classList.toggle('active', state.showRawJson);
  renderExplorer();
});

document.querySelectorAll('.ins-tab').forEach(btn => {
  btn.addEventListener('click', () => setInspectorTab(btn.dataset.ins));
});

// Theme toggle
const savedTheme = localStorage.getItem('alef-playground-theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
$('themeToggle').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('alef-playground-theme', next);
});

// File upload + drag & drop
async function handleFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const json = JSON.parse(text);
    await loadSmiData(json, file.name);
    toast(`SMI geladen: ${file.name}`);
  } catch (err) {
    toast(`Ongeldige JSON: ${err.message}`);
  }
}

$('smiFileInput').addEventListener('change', (e) => handleFile(e.target.files?.[0]));

window.addEventListener('dragover', (e) => {
  e.preventDefault();
  $('dropOverlay').classList.remove('hidden');
});
window.addEventListener('dragleave', (e) => {
  if (e.relatedTarget === null) $('dropOverlay').classList.add('hidden');
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  $('dropOverlay').classList.add('hidden');
  handleFile(e.dataTransfer?.files?.[0]);
});

// Boot: load bundled real ALEF sample SMI + auto-connect TeaVM WASM if deployed in ./wasm/
(async function boot() {
  renderProtocolInspector([]);
  try {
    let resp = await fetch('./samples/smi_SMI_ALEF_Testen.json');
    if (!resp.ok) resp = await fetch('../samples/smi_SMI_ALEF_Testen.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    await loadSmiData(data, 'smi_SMI_ALEF_Testen.json');
  } catch (err) {
    $('smiStats').textContent = 'Geen standaard SMI geladen — upload een smi_*.json bestand';
    $('explorerView').innerHTML = `<div class="empty">Kon standaard sample niet laden (${esc(err.message)}). Gebruik <strong>Laad SMI JSON</strong> rechtsboven.</div>`;
  }
  try {
    const res = await merlinClient.loadWasm('./wasm/merlin.wasm-runtime.js', './wasm/merlin.wasm');
    updateEnginePill(res.mode);
    runnerUI.setWasmCapabilities(res.capabilities || null);
    if (state.mode === 'runner') runnerUI.render();
  } catch {
    // Blijf stil op SMI Mock als er geen .wasm aanwezig is
  }
})();
