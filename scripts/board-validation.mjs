export const edgeKinds = ["flow", "batch", "stream", "cdc", "api", "file", "event", "read", "write", "loads", "publishes", "materializes", "queries", "serves", "emits", "triggers", "schedules", "depends", "retries", "alerts", "owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs"];
export const edgeDirections = ["forward", "both", "none"];
export const edgeSides = ["auto", "left", "right", "top", "bottom"];
export const relationshipKinds = ["owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "depends", "relates"];

export function normalizeRelationshipTargets(item) {
  const rawTargets = Array.isArray(item?.targets) ? item.targets : [];
  const targets = rawTargets.map(target => {
    if (typeof target === "string") return { nodeId: target };
    if (!target || typeof target !== "object") return null;
    const normalized = {};
    if (target.nodeId) normalized.nodeId = String(target.nodeId);
    if (target.areaId) normalized.areaId = String(target.areaId);
    if (target.selector && typeof target.selector === "object") normalized.selector = target.selector;
    return Object.keys(normalized).length ? normalized : null;
  }).filter(Boolean);
  const deduped = [];
  const seen = new Set();
  targets.forEach(target => {
    const key = JSON.stringify(target);
    if (seen.has(key)) return;
    seen.add(key);
    deduped.push(target);
  });
  return deduped;
}

export function normalizeRelationships(relationships = []) {
  if (!Array.isArray(relationships)) return [];
  const seen = new Set();
  return relationships
    .filter(item => item && typeof item === "object")
    .map(item => {
      const kind = relationshipKinds.includes(item.kind) ? item.kind : "relates";
      const label = String(item.label || "");
      let id = String(item.id || `rel_${Math.random().toString(36).slice(2, 9)}`);
      if (seen.has(id)) id = `rel_${Math.random().toString(36).slice(2, 9)}`;
      seen.add(id);
      return {
        id,
        kind,
        from: String(item.from || ""),
        targets: normalizeRelationshipTargets(item),
        label,
        notes: String(item.notes || ""),
        display: {
          mode: String(item.display?.mode || "rollup"),
          label
        }
      };
    })
    .filter(item => item.from && item.targets.length);
}

export function validateBoardBundle(key, board) {
  validateBoard(key, board);
  const boards = board.boards || {};
  const overviewIds = new Set((board.nodes || []).map(node => node.id));
  for (const [areaId, detailBoard] of Object.entries(boards)) {
    if (areaId === "__overview__") continue;
    if (!overviewIds.has(areaId)) {
      throw new Error(`${key} has detail board ${areaId} without a matching overview node.`);
    }
    validateBoard(`${key}:${areaId}`, detailBoard);
  }
  const badPromotions = (board.nodes || []).filter(node => {
    const details = node.details || {};
    if (!details.promotedFromArea) return false;
    return !boards[details.promotedFromArea]?.nodes?.some(detailNode => detailNode.id === details.promotedFromNode);
  });
  if (badPromotions.length) {
    throw new Error(`${key} has ${badPromotions.length} invalid promoted overview node(s).`);
  }
}

export function validateBoard(key, board) {
  if (!board || !Array.isArray(board.nodes) || !Array.isArray(board.edges)) {
    throw new Error(`${key} must include nodes and edges arrays.`);
  }
  const ids = new Set();
  for (const node of board.nodes) {
    if (!node?.id) throw new Error(`${key} has a node without an id.`);
    if (ids.has(node.id)) throw new Error(`${key} has duplicate node id ${node.id}.`);
    ids.add(node.id);
  }
  const badEdges = board.edges.filter(edge => !ids.has(edge.from) || !ids.has(edge.to));
  if (badEdges.length) {
    throw new Error(`${key} has ${badEdges.length} edge(s) pointing at missing nodes.`);
  }
  const badParents = board.nodes.filter(node => node.parentId && !ids.has(node.parentId));
  if (badParents.length) {
    throw new Error(`${key} has ${badParents.length} node(s) with missing parentId.`);
  }
  const badKinds = board.edges.filter(edge => edge.kind && !edgeKinds.includes(edge.kind));
  if (badKinds.length) {
    throw new Error(`${key} has ${badKinds.length} edge(s) with invalid kind.`);
  }
  const badDirections = board.edges.filter(edge => edge.direction && !edgeDirections.includes(edge.direction));
  if (badDirections.length) {
    throw new Error(`${key} has ${badDirections.length} edge(s) with invalid direction.`);
  }
  const badSides = board.edges.filter(edge => {
    const fromSide = edge.fromSide || "auto";
    const toSide = edge.toSide || "auto";
    return !edgeSides.includes(fromSide) || !edgeSides.includes(toSide);
  });
  if (badSides.length) {
    throw new Error(`${key} has ${badSides.length} edge(s) with invalid anchor side.`);
  }
  const relationships = normalizeRelationships(board.relationships || []);
  const badRelationships = relationships.filter(relationship => {
    if (!ids.has(relationship.from)) return true;
    return !relationship.targets.every(target => {
      if (target.nodeId) return ids.has(target.nodeId);
      if (target.areaId) return ids.has(target.areaId);
      return Boolean(target.selector);
    });
  });
  if (badRelationships.length) {
    throw new Error(`${key} has ${badRelationships.length} relationship(s) pointing at missing nodes.`);
  }
}
