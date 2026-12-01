/**
 * SMI Renderer
 *
 * Rendert alle ALEF SMI-concepten (ObjectModel, Regelgroep, Beslistabel, Service,
 * Invoer/Uitvoerberichtmapping, Enumeratiemapping, Parameterset, RegelgroepBundel,
 * Flow en het nieuwe top-level `testSets` veld uit ADR-10).
 *
 * Bevat een recursieve parser voor `linguistics.template` markers:
 *   `{{o0:een dag is een {{t0:werkdag}}}}`
 */

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
  }[c]));
}

export function smiKeyChip(id) {
  if (!id) return '';
  return `<button class="smi-key-chip" data-copy="${esc(id)}" title="Klik om SMI-key te kopiëren">${esc(id)}</button>`;
}

export function refButton(index, refObj, fallbackText) {
  const id = typeof refObj === 'string' ? refObj : refObj?.$ref;
  if (!id) return esc(fallbackText || '—');
  const entry = index.resolveRef(id);
  if (!entry) {
    return `<span class="ref-link unresolved" title="Externe/niet-opgenomen SMI-key: ${esc(id)}">${esc(fallbackText || id)}</span>`;
  }
  const label = fallbackText || entry.node.presentation || entry.node.concept || id;
  const concept = entry.node.concept || '';
  return `<button class="ref-link" data-nav="${esc(id)}" title="${esc(concept)} · ${esc(id)}">${esc(label)}</button>`;
}

/**
 * Recursieve stack-gebaseerde parser voor ALEF `JsonRegelRenderer` templates:
 * ondersteunt willekeurig geneste `{{o0:...}}` (origin) en `{{t0:...}}` (target) markers,
 * en ge-escapete `\{{` / `\}}`.
 */
export function renderLinguisticsTemplate(index, linguistics) {
  const tpl = linguistics?.template;
  if (!tpl) return '';
  const targets = linguistics.targets || {};
  const origins = linguistics.origins || {};

  let i = 0;
  function parseSegment(stopAtClose) {
    let html = '';
    while (i < tpl.length) {
      if (stopAtClose && tpl[i] === '}' && tpl[i + 1] === '}') {
        i += 2;
        return html;
      }
      if (tpl[i] === '\\' && (tpl.startsWith('\\{{', i) || tpl.startsWith('\\}}', i))) {
        html += esc(tpl.slice(i + 1, i + 3));
        i += 3;
        continue;
      }
      if (tpl[i] === '{' && tpl[i + 1] === '{') {
        const colon = tpl.indexOf(':', i + 2);
        if (colon !== -1) {
          const marker = tpl.slice(i + 2, colon);
          i = colon + 1;
          const innerHtml = parseSegment(true);
          if (marker.startsWith('t') && targets[marker]) {
            const refId = targets[marker].$ref;
            const entry = index.resolveRef(refId);
            if (entry) {
              html += `<button class="ref-link" data-nav="${esc(refId)}" title="${esc(entry.node.concept)}: ${esc(entry.node.presentation)} (${esc(refId)})">${innerHtml}</button>`;
            } else {
              html += `<span class="ref-link unresolved" title="Externe referentie (${esc(refId)})">${innerHtml}</span>`;
            }
          } else if (marker.startsWith('o')) {
            const originId = origins[marker] || marker;
            html += `<span class="origin-span" data-origin="${esc(originId)}" title="Origin ${esc(marker)}: ${esc(originId)}">${innerHtml}</span>`;
          } else {
            html += innerHtml;
          }
          continue;
        }
      }
      html += esc(tpl[i]);
      i++;
    }
    return html;
  }

  return parseSegment(false);
}

function renderGeldigheid(g) {
  if (!g) return '';
  if (g.altijdGeldig) return `<span class="badge">altijd geldig</span>`;
  return `<span class="badge warn">${esc(g.text || `${g.van || '…'} t/m ${g.tot || '…'}`)}</span>`;
}

function renderDatatype(index, dt) {
  if (!dt) return '<span class="muted">—</span>';
  if (dt.$ref) return refButton(index, dt);
  if (dt.domein?.$ref) {
    return `${refButton(index, dt.domein)} <span class="badge">${esc(dt.concept || '')}</span>`;
  }
  const extra = [];
  if (dt.soortGetal) extra.push(dt.soortGetal);
  if (dt.eenheid) extra.push(`in ${dt.eenheid}`);
  if (dt.decimalen) extra.push(`${dt.decimalen} dec`);
  if (dt.granulariteit) extra.push(dt.granulariteit);
  const label = dt.presentation || dt.concept || 'Datatype';
  return `<span>${esc(label)}</span>${extra.length ? ` <span class="badge">${esc(extra.join(' · '))}</span>` : ''}`;
}

function renderLocation(loc) {
  if (!loc) return '';
  const parts = [loc.module, loc.model, loc.virtual_package].filter(Boolean);
  return parts.length ? `<span class="badge">${esc(parts.join(' / '))}</span>` : '';
}

function renderBronAndMeta(node) {
  let html = '';
  if (Array.isArray(node.bronverwijzingen) && node.bronverwijzingen.length) {
    html += `<div class="hero-meta"><strong>Bron:</strong> ${node.bronverwijzingen.map(b =>
      b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.tekst || b.presentation || b.url)}</a>` : esc(b.tekst || b.presentation || '')
    ).join(' · ')}</div>`;
  }
  if (Array.isArray(node.metatags) && node.metatags.length) {
    html += `<div class="hero-meta">${node.metatags.map(m =>
      `<span class="badge">${esc(m.name || m.key || 'tag')}: ${esc(m.value || m.presentation || '')}</span>`
    ).join('')}</div>`;
  }
  return html;
}

function renderObjectModel(index, root, focusId) {
  const elems = Array.isArray(root.elem) ? root.elem : [];
  let html = '';

  const objectTypes = elems.filter(e => e.concept === 'ObjectType');
  const feitTypes = elems.filter(e => e.concept === 'FeitType');
  const domeinen = elems.filter(e => e.concept === 'Domein');
  const params = elems.filter(e => e.concept === 'Parameter');
  const dagsoorten = elems.filter(e => e.concept === 'Dagsoort');
  const eenheden = elems.filter(e => e.concept === 'EenheidSysteem');
  const comments = elems.filter(e => e.concept === 'Commentaar');

  for (const c of comments) {
    html += `<div class="comment-box">${esc(c.text || c.presentation)}</div>`;
  }

  for (const ot of objectTypes) {
    const items = Array.isArray(ot.elem) ? ot.elem : [];
    const attrs = items.filter(e => e.concept === 'Attribuut');
    const kenmerken = items.filter(e => e.concept === 'Kenmerk');
    const isHl = ot.id === focusId;
    html += `
      <div class="section-card${isHl ? ' highlighted' : ''}" id="node-${esc(ot.id)}">
        <div class="section-head">
          <span class="badge c-ObjectModel">ObjectType</span>
          <h2>${esc((ot.lidwoord ? ot.lidwoord + ' ' : '') + ot.presentation)}</h2>
          ${ot.meervoudsvorm ? `<span class="badge">mv: ${esc(ot.meervoudsvorm)}</span>` : ''}
          ${ot.bezield ? `<span class="badge">bezield</span>` : ''}
          <span style="margin-left:auto">${smiKeyChip(ot.id)}</span>
        </div>
        <div class="section-body">
          ${attrs.length ? `
            <table class="grid">
              <thead><tr><th>Attribuut</th><th>Datatype</th><th>SMI-key</th></tr></thead>
              <tbody>
                ${attrs.map(a => `
                  <tr id="node-${esc(a.id)}" class="${a.id === focusId ? 'highlighted' : ''}">
                    <td><strong>${esc((a.lidwoord ? a.lidwoord + ' ' : '') + a.presentation)}</strong></td>
                    <td>${renderDatatype(index, a.datatype)}</td>
                    <td>${smiKeyChip(a.id)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          ` : ''}
          ${kenmerken.length ? `
            <div style="margin-top:${attrs.length ? '12px' : '0'}">
              <strong style="font-size:12px;color:var(--muted)">Kenmerken</strong>
              <table class="grid" style="margin-top:6px">
                <thead><tr><th>Kenmerk</th><th>Eigenschappen</th><th>SMI-key</th></tr></thead>
                <tbody>
                  ${kenmerken.map(k => `
                    <tr id="node-${esc(k.id)}" class="${k.id === focusId ? 'highlighted' : ''}">
                      <td><strong>${esc(k.presentation)}</strong></td>
                      <td>
                        ${k.bezittelijk ? '<span class="badge">bezittelijk</span> ' : ''}
                        ${k.bijvoeglijk ? '<span class="badge">bijvoeglijk</span>' : ''}
                      </td>
                      <td>${smiKeyChip(k.id)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : ''}
          ${!attrs.length && !kenmerken.length ? '<div class="empty">Geen attributen of kenmerken.</div>' : ''}
        </div>
      </div>`;
  }

  if (feitTypes.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">Feittypen</span><h3>${feitTypes.length} feittypen</h3></div>
        <div class="section-body">
          <table class="grid">
            <thead><tr><th>Feittype</th><th>Rollen</th><th>SMI-key</th></tr></thead>
            <tbody>
              ${feitTypes.map(ft => `
                <tr id="node-${esc(ft.id)}" class="${ft.id === focusId ? 'highlighted' : ''}">
                  <td><strong>${esc(ft.presentation)}</strong>${ft.wederkerig ? ' <span class="badge">wederkerig</span>' : ''}</td>
                  <td>${(ft.rollen || []).map(r => `
                    <div id="node-${esc(r.id)}" style="margin-bottom:4px">
                      <strong>${esc(r.presentation)}</strong> → ${refButton(index, r.objecttype)}
                      ${r.kardinaliteit ? `<span style="color:var(--muted);font-size:11.5px"> (${esc(r.kardinaliteit)})</span>` : ''}
                    </div>
                  `).join('')}</td>
                  <td>${smiKeyChip(ft.id)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  if (domeinen.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">Domeinen</span><h3>${domeinen.length} domeinen</h3></div>
        <div class="section-body">
          <table class="grid">
            <thead><tr><th>Domein</th><th>Datatype / Waarden</th><th>SMI-key</th></tr></thead>
            <tbody>
              ${domeinen.map(dom => `
                <tr id="node-${esc(dom.id)}" class="${dom.id === focusId ? 'highlighted' : ''}">
                  <td><strong>${esc(dom.presentation)}</strong></td>
                  <td>
                    ${renderDatatype(index, dom.datatype)}
                    ${Array.isArray(dom.datatype?.waarden) ? `<div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap">${dom.datatype.waarden.map(w => `<span class="badge">${esc(w.presentation || w.waarde || w)}</span>`).join('')}</div>` : ''}
                  </td>
                  <td>${smiKeyChip(dom.id)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  if (params.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">Parameters</span><h3>${params.length} parameters</h3></div>
        <div class="section-body">
          <table class="grid">
            <thead><tr><th>Parameter</th><th>Datatype</th><th>SMI-key</th></tr></thead>
            <tbody>
              ${params.map(p => `
                <tr id="node-${esc(p.id)}" class="${p.id === focusId ? 'highlighted' : ''}">
                  <td><strong>${esc((p.lidwoord ? p.lidwoord + ' ' : '') + p.presentation)}</strong></td>
                  <td>${renderDatatype(index, p.datatype)}</td>
                  <td>${smiKeyChip(p.id)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  if (dagsoorten.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">Dagsoorten</span><h3>${dagsoorten.length} dagsoorten</h3></div>
        <div class="section-body" style="display:flex;gap:8px;flex-wrap:wrap">
          ${dagsoorten.map(d => `<span class="badge" id="node-${esc(d.id)}" title="${esc(d.id)}">${esc((d.lidwoord ? d.lidwoord + ' ' : '') + d.presentation)}</span>`).join('')}
        </div>
      </div>`;
  }

  if (eenheden.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">EenheidSystemen</span><h3>${eenheden.length} eenheidsystemen</h3></div>
        <div class="section-body">
          ${eenheden.map(es => `
            <div id="node-${esc(es.id)}" style="margin-bottom:8px">
              <strong>${esc(es.presentation)}</strong>:
              ${(es.eenheid || []).map(u => `<span class="badge">${esc(u.presentation)}${u.afkorting ? ` (${esc(u.afkorting)})` : ''}</span>`).join(' ')}
            </div>
          `).join('')}
        </div>
      </div>`;
  }

  return html || '<div class="empty">Leeg ObjectModel.</div>';
}

function renderBeslistabel(index, bt, focusId) {
  const versies = Array.isArray(bt.versies) ? bt.versies : [];
  return `
    <div class="section-card${bt.id === focusId ? ' highlighted' : ''}" id="node-${esc(bt.id)}">
      <div class="section-head">
        <span class="badge c-Regelgroep">Beslistabel</span>
        <h3>${esc(bt.presentation)}</h3>
        <span style="margin-left:auto">${smiKeyChip(bt.id)}</span>
      </div>
      <div class="section-body">
        ${versies.map(v => {
          const cols = [...(v.conclusies || []), ...(v.condities || [])];
          const rows = v.rijen || [];
          return `
            <div class="rule-version" id="node-${esc(v.id)}">
              <div class="rule-meta">${renderGeldigheid(v.geldigheid)} ${smiKeyChip(v.id)}</div>
              ${cols.length ? `
                <table class="grid">
                  <thead>
                    <tr>
                      ${(v.conclusies || []).map(c => `<th style="background:var(--accent-soft)">${esc(c.presentation || c.tekst || 'Conclusie')}</th>`).join('')}
                      ${(v.condities || []).map(c => `<th>${esc(c.presentation || c.tekst || 'Conditie')}</th>`).join('')}
                    </tr>
                  </thead>
                  <tbody>
                    ${rows.map(r => `<tr>${(r.cellen || []).map(cell => `<td>${esc(cell.presentation || cell.waarde || 'n.v.t.')}</td>`).join('')}</tr>`).join('')}
                  </tbody>
                </table>
              ` : `<pre class="json-pre">${esc(JSON.stringify(v, null, 2))}</pre>`}
            </div>`;
        }).join('')}
      </div>
    </div>`;
}

function renderRegelgroep(index, root, focusId) {
  const inhoud = Array.isArray(root.inhoud) ? root.inhoud : [];
  let html = '';
  for (const item of inhoud) {
    if (item.concept === 'Witruimte') continue;
    if (item.concept === 'Commentaar') {
      html += `<div class="comment-box">${esc(item.text || item.presentation)}</div>`;
      continue;
    }
    if (item.concept === 'Beslistabel') {
      html += renderBeslistabel(index, item, focusId);
      continue;
    }
    if (item.concept === 'Regel') {
      const versies = Array.isArray(item.versies) ? item.versies : [];
      const isHl = item.id === focusId;
      html += `
        <div class="section-card${isHl ? ' highlighted' : ''}" id="node-${esc(item.id)}">
          <div class="section-head">
            <span class="badge c-Regelgroep">Regel</span>
            <h3>${esc(item.presentation)}</h3>
            <span style="margin-left:auto">${smiKeyChip(item.id)}</span>
          </div>
          <div class="section-body">
            ${versies.map(v => `
              <div class="rule-version${v.id === focusId ? ' highlighted' : ''}" id="node-${esc(v.id)}">
                <div class="rule-meta">
                  ${renderGeldigheid(v.geldigheid)}
                  ${v.linguistics?.origins ? `<span class="badge">${Object.keys(v.linguistics.origins).length} origins</span>` : ''}
                  ${v.linguistics?.targets ? `<span class="badge">${Object.keys(v.linguistics.targets).length} targets</span>` : ''}
                  <span style="margin-left:auto">${smiKeyChip(v.id)}</span>
                </div>
                <div class="rule-sentence">${v.linguistics?.template ? renderLinguisticsTemplate(index, v.linguistics) : esc(v.presentation)}</div>
              </div>
            `).join('')}
          </div>
        </div>`;
    }
  }
  return html || '<div class="empty">Lege Regelgroep.</div>';
}

function renderService(index, root, focusId) {
  const entrypoints = Array.isArray(root.entrypoints) ? root.entrypoints : [];
  const mappings = Array.isArray(root.mapping) ? root.mapping : [];
  const scopeIds = index.getServiceScopeRootIds(root.id);
  const scopeCount = scopeIds ? scopeIds.size : 0;

  let html = `
    <div class="section-card">
      <div class="section-head">
        <span class="badge c-Service">Service Configuratie</span>
        <h3>${esc(root.serviceAcroniem || root.presentation)}</h3>
        <span class="badge">${scopeCount} rootnodes in Service-scope</span>
        <button class="btn sm" style="margin-left:auto" data-open-runner="${esc(root.id)}">Open in Test Runner →</button>
      </div>
      <div class="section-body">
        <table class="grid">
          <tbody>
            <tr><th>Project / Component</th><td>${esc(root.projectnaam || '—')} / ${esc(root.componentnaam || '—')}</td><th>Versie</th><td>${esc(root.serviceVersie || root.versienummer || '—')}</td></tr>
            <tr><th>Service Namespace</th><td class="mono">${esc(root.serviceNamespace || '—')}</td><th>XSD Namespace</th><td class="mono">${esc(root.xsdNamespace || '—')}</td></tr>
            <tr><th>Berichtformaat</th><td>${esc(root.berichtformaat || '—')}</td><th>Key-Value Pair</th><td>${root.gebruikKeyValuePair ? 'Ja' : 'Nee'}</td></tr>
          </tbody>
        </table>
      </div>
    </div>`;

  for (const ep of entrypoints) {
    html += `
      <div class="section-card${ep.id === focusId ? ' highlighted' : ''}" id="node-${esc(ep.id)}">
        <div class="section-head">
          <span class="badge c-Service">Entrypoint</span>
          <h3>${esc(ep.presentation)}</h3>
          ${ep.soapOperatie ? `<span class="badge mono">${esc(ep.soapOperatie)}</span>` : ''}
          <span style="margin-left:auto">${smiKeyChip(ep.id)}</span>
        </div>
        <div class="section-body">
          <table class="grid">
            <tbody>
              <tr><th>Rekenmoment</th><td>${esc(ep.rekenmoment || '—')} (veld: <code>${esc(ep.xmlRekenmomentVeld || '—')}</code>)</td></tr>
              ${ep.startFlow ? `<tr><th>Start Flow / Bundel</th><td>${refButton(index, ep.startFlow)}</td></tr>` : ''}
              ${Array.isArray(ep.regelgroep) && ep.regelgroep.length ? `<tr><th>Regelgroepen</th><td>${ep.regelgroep.map(rg => refButton(index, rg)).join(' ')}</td></tr>` : ''}
              ${Array.isArray(ep.parameterset) && ep.parameterset.length ? `<tr><th>Parametersets</th><td>${ep.parameterset.map(ps => refButton(index, ps)).join(' ')}</td></tr>` : ''}
              ${Array.isArray(ep.invoer) && ep.invoer.length ? `<tr><th>Invoer</th><td>${ep.invoer.map(v => `${esc(v.presentation)}${v.sub ? ' → ' + refButton(index, v.sub) : ''}`).join('<br>')}</td></tr>` : ''}
              ${Array.isArray(ep.uitvoer) && ep.uitvoer.length ? `<tr><th>Uitvoer</th><td>${ep.uitvoer.map(v => `${esc(v.presentation)}${v.sub ? ' → ' + refButton(index, v.sub) : ''}`).join('<br>')}</td></tr>` : ''}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  if (mappings.length) {
    html += `
      <div class="section-card">
        <div class="section-head"><span class="badge">Datatype Mappings</span><h3>${mappings.length} mappings</h3></div>
        <div class="section-body">
          <table class="grid">
            <thead><tr><th>Mapping</th><th>Intern</th><th>Extern</th></tr></thead>
            <tbody>
              ${mappings.map(m => `
                <tr>
                  <td>${esc(m.presentation)}</td>
                  <td>${renderDatatype(index, m.intern)}</td>
                  <td>${renderDatatype(index, m.extern)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  return html;
}

function renderBerichtmapping(index, root, focusId) {
  const velden = Array.isArray(root.velden) ? root.velden : [];
  return `
    <div class="section-card">
      <div class="section-head">
        <span class="badge c-${esc(root.concept)}">${esc(root.concept)}</span>
        <h3>ObjectType: ${refButton(index, root.object)}</h3>
        ${root.isGeordend ? '<span class="badge">geordend</span>' : ''}
      </div>
      <div class="section-body">
        <table class="grid">
          <thead><tr><th>Berichtveld</th><th>Soort</th><th>Koppeling in ObjectModel</th><th>Verplicht</th></tr></thead>
          <tbody>
            ${velden.map(v => `
              <tr id="node-${esc(v.id)}" class="${v.id === focusId ? 'highlighted' : ''}">
                <td><strong>${esc(v.presentation)}</strong></td>
                <td><span class="badge">${esc(v.concept)}</span></td>
                <td>
                  ${v.attribuut ? refButton(index, v.attribuut) : ''}
                  ${v.kenmerk ? refButton(index, v.kenmerk) : ''}
                  ${v.rol ? refButton(index, v.rol) : ''}
                  ${v.sub ? ' → ' + refButton(index, v.sub) : ''}
                </td>
                <td>${v.verplicht ? 'Ja' : 'Nee'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function renderParameterset(index, root) {
  const toek = Array.isArray(root.toekenningen) ? root.toekenningen : [];
  return `
    <div class="section-card">
      <div class="section-head">
        <span class="badge c-Parameterset">Parameterset</span>
        <h3>${esc(root.presentation)}</h3>
        ${renderGeldigheid(root.geldigheid)}
      </div>
      <div class="section-body">
        <table class="grid">
          <thead><tr><th>Parameter</th><th>Waarde</th></tr></thead>
          <tbody>
            ${toek.map(t => `
              <tr>
                <td>${refButton(index, t.parameter)}</td>
                <td class="mono"><strong>${esc(t.waarde)}</strong></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function renderEnumeratiemapping(index, root) {
  const items = Array.isArray(root.waardeMapping) ? root.waardeMapping : [];
  return `
    <div class="section-card">
      <div class="section-head">
        <span class="badge">Enumeratiemapping</span>
        <h3>Domein: ${refButton(index, root.domein)}</h3>
      </div>
      <div class="section-body">
        <table class="grid">
          <thead><tr><th>Extern</th><th>Intern</th></tr></thead>
          <tbody>
            ${items.map(w => `<tr><td class="mono">${esc(w.extern)}</td><td>${refButton(index, w.intern, w.presentation)}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function renderFlow(index, root) {
  const versies = Array.isArray(root.versies) ? root.versies : [];
  return `
    <div class="section-card">
      <div class="section-head">
        <span class="badge c-Flow">Flow (legacy)</span>
        <h3>Onderwerp: ${refButton(index, root.onderwerp)}</h3>
      </div>
      <div class="section-body">
        ${versies.map(v => `
          <div class="rule-version">
            <div class="rule-meta">${renderGeldigheid(v.geldigheid)}</div>
            <ol style="margin:6px 0 0;padding-left:20px">
              ${(v.tasks || []).map(t => `<li>${esc(t.concept)}: ${t.regelgroep ? refButton(index, t.regelgroep, t.presentation) : esc(t.presentation)}</li>`).join('')}
            </ol>
          </div>
        `).join('')}
      </div>
    </div>`;
}

function renderTestSet(index, root) {
  const gevallen = Array.isArray(root.testGevallen) ? root.testGevallen : [];
  return `
    <div class="section-card">
      <div class="section-head">
        <span class="badge c-TestSet">TestSet (ADR-10)</span>
        <h3>${esc(root.presentation || root.name)}</h3>
        <button class="btn sm" style="margin-left:auto" data-run-testset="${esc(root.id)}">Open in Test Runner →</button>
      </div>
      <div class="section-body">
        ${gevallen.length ? `
          <table class="grid">
            <thead><tr><th>Testgeval</th><th>Objecten</th><th>Verwachtingen</th><th></th></tr></thead>
            <tbody>
              ${gevallen.map(g => `
                <tr>
                  <td><strong>${esc(g.presentation || g.name)}</strong></td>
                  <td>${(g.objects || g.situatie || []).length}</td>
                  <td>${(g.expectations || g.resultaat || []).length}</td>
                  <td><button class="btn sm ghost" data-run-testgeval="${esc(root.id)}|${esc(g.id)}">Run →</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        ` : '<div class="empty">Geen testgevallen in deze TestSet.</div>'}
      </div>
    </div>`;
}

export function renderRootNode(index, root, { focusId = null, showRaw = false } = {}) {
  if (!root) {
    return `<div class="empty">Selecteer een rootnode uit de lijst links om het SMI-model te bekijken.</div>`;
  }

  let bodyHtml;
  if (showRaw) {
    bodyHtml = `<pre class="json-pre">${esc(JSON.stringify(root, null, 2))}</pre>`;
  } else {
    switch (root.concept) {
      case 'ObjectModel': bodyHtml = renderObjectModel(index, root, focusId); break;
      case 'Regelgroep': bodyHtml = renderRegelgroep(index, root, focusId); break;
      case 'Service': bodyHtml = renderService(index, root, focusId); break;
      case 'Invoerberichtmapping':
      case 'Uitvoerberichtmapping': bodyHtml = renderBerichtmapping(index, root, focusId); break;
      case 'Parameterset': bodyHtml = renderParameterset(index, root); break;
      case 'Enumeratiemapping': bodyHtml = renderEnumeratiemapping(index, root); break;
      case 'Flow': bodyHtml = renderFlow(index, root); break;
      case 'TestSet': bodyHtml = renderTestSet(index, root); break;
      default:
        bodyHtml = `
          <div class="section-card">
            <div class="section-head"><span class="badge">${esc(root.concept || 'Node')}</span><h3>Ruwe weergave</h3></div>
            <div class="section-body"><pre class="json-pre">${esc(JSON.stringify(root, null, 2))}</pre></div>
          </div>`;
    }
  }

  return `
    <div class="hero">
      <div class="hero-top">
        <span class="badge c-${esc(root.concept)}">${esc(root.concept || 'Root')}</span>
        <h1>${esc(root.presentation || root.name || root.id)}</h1>
        ${renderLocation(root.locatie)}
      </div>
      <div class="hero-meta">
        <span>SMI-key:</span>
        ${smiKeyChip(root.id)}
      </div>
      ${renderBronAndMeta(root)}
    </div>
    ${bodyHtml}
  `;
}
