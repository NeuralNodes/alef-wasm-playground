/**
 * SMI Graph Indexer
 *
 * Indexeert een ALEF SMI JSON (`{ rootnodes: [...], testSets?: [...] }`) op SMI-key (`id`),
 * lost `{ "$ref": "<id>" }` relaties op, berekent back-references ("Gebruikt door")
 * en ondersteunt Service-scope berekening (forward BFS zoals in `modelNaarJson`).
 */

export function buildSmiIndex(rawSmi, sourceName = 'smi.json') {
  const rootnodes = Array.isArray(rawSmi?.rootnodes) ? rawSmi.rootnodes : [];
  const testSets = Array.isArray(rawSmi?.testSets) ? rawSmi.testSets : [];

  /** @type {Map<string, { node: any, root: any, parent: any, path: string[] }>} */
  const byId = new Map();
  /** @type {Map<string, Set<string>>} targetId -> Set<sourceId> */
  const backRefs = new Map();
  /** @type {Map<string, Set<string>>} sourceRootId -> Set<targetRootId> */
  const rootForwardRefs = new Map();

  function addBackRef(targetId, sourceId) {
    if (!targetId || !sourceId || targetId === sourceId) return;
    let set = backRefs.get(targetId);
    if (!set) {
      set = new Set();
      backRefs.set(targetId, set);
    }
    set.add(sourceId);
  }

  // Pass 1: index all nodes that have an `id`
  function indexTree(node, root, parent, path) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => indexTree(item, root, parent, [...path, String(idx)]));
      return;
    }
    const nextParent = node.id ? node : parent;
    if (typeof node.id === 'string' && node.id) {
      byId.set(node.id, { node, root, parent, path });
    }
    for (const [k, v] of Object.entries(node)) {
      if (v && typeof v === 'object') {
        indexTree(v, root, nextParent, [...path, k]);
      }
    }
  }

  for (const r of rootnodes) {
    indexTree(r, r, null, [r.id || r.presentation || 'root']);
  }
  for (const ts of testSets) {
    indexTree(ts, ts, null, ['testSets', ts.id || ts.presentation || 'testSet']);
  }

  // Pass 2: collect all `$ref` links (both direct fields and linguistics.targets)
  function collectRefs(obj, currentEntityId, rootId) {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach(item => collectRefs(item, currentEntityId, rootId));
      return;
    }
    const entityId = typeof obj.id === 'string' && obj.id ? obj.id : currentEntityId;
    if (typeof obj.$ref === 'string' && obj.$ref) {
      addBackRef(obj.$ref, entityId);
      const targetEntry = byId.get(obj.$ref);
      if (targetEntry?.root?.id && rootId && targetEntry.root.id !== rootId) {
        let fset = rootForwardRefs.get(rootId);
        if (!fset) {
          fset = new Set();
          rootForwardRefs.set(rootId, fset);
        }
        fset.add(targetEntry.root.id);
      }
      return;
    }
    for (const v of Object.values(obj)) {
      if (v && typeof v === 'object') {
        collectRefs(v, entityId, rootId);
      }
    }
  }

  for (const r of rootnodes) {
    collectRefs(r, r.id, r.id);
  }
  for (const ts of testSets) {
    collectRefs(ts, ts.id, ts.id);
  }

  // Convenience indexes for the Test Runner & Service scoping
  const services = rootnodes.filter(r => r.concept === 'Service');
  const regelgroepen = rootnodes.filter(r => r.concept === 'Regelgroep');
  const parametersets = rootnodes.filter(r => r.concept === 'Parameterset');

  const objectTypes = [];
  const feitTypes = [];
  const parameters = [];
  const domeinen = [];

  for (const r of rootnodes) {
    if (r.concept === 'ObjectModel' && Array.isArray(r.elem)) {
      for (const el of r.elem) {
        if (el.concept === 'ObjectType') objectTypes.push({ ...el, _model: r });
        else if (el.concept === 'FeitType') feitTypes.push({ ...el, _model: r });
        else if (el.concept === 'Parameter') parameters.push({ ...el, _model: r });
        else if (el.concept === 'Domein') domeinen.push({ ...el, _model: r });
      }
    }
  }

  /**
   * Berekent forward BFS-sluiting vanaf een Service-rootnode (zelfde principe als modelNaarJson).
   * Retourneert Set<rootId>.
   */
  function getServiceScopeRootIds(serviceId) {
    if (!serviceId) return null;
    const visited = new Set([serviceId]);
    const queue = [serviceId];
    while (queue.length) {
      const cur = queue.shift();
      const next = rootForwardRefs.get(cur);
      if (!next) continue;
      for (const tgt of next) {
        if (!visited.has(tgt)) {
          visited.add(tgt);
          queue.push(tgt);
        }
      }
    }
    return visited;
  }

  function resolveRef(refOrObj) {
    const id = typeof refOrObj === 'string' ? refOrObj : refOrObj?.$ref;
    if (!id) return null;
    return byId.get(id) || null;
  }

  function getBackRefs(targetId) {
    const ids = backRefs.get(targetId);
    if (!ids) return [];
    const out = [];
    for (const id of ids) {
      const entry = byId.get(id);
      if (entry) out.push(entry);
    }
    return out;
  }

  function getObjectTypeDetails(objectTypeId) {
    const entry = byId.get(objectTypeId);
    const ot = entry?.node;
    if (!ot || ot.concept !== 'ObjectType') return null;
    const elems = Array.isArray(ot.elem) ? ot.elem : [];
    const attributes = elems.filter(e => e.concept === 'Attribuut');
    const features = elems.filter(e => e.concept === 'Kenmerk');
    // Find roles where this objectType is the owner or participant
    const roles = [];
    for (const ft of feitTypes) {
      for (const rol of ft.rollen || []) {
        if (rol.eigenaar?.$ref === objectTypeId || rol.objecttype?.$ref === objectTypeId) {
          roles.push({ feitType: ft, rol });
        }
      }
    }
    return { objectType: ot, root: entry.root, attributes, features, roles };
  }

  return {
    sourceName,
    raw: rawSmi,
    rootnodes,
    testSets,
    byId,
    backRefs,
    rootForwardRefs,
    services,
    regelgroepen,
    parametersets,
    objectTypes,
    feitTypes,
    parameters,
    domeinen,
    resolveRef,
    getBackRefs,
    getServiceScopeRootIds,
    getObjectTypeDetails,
  };
}
