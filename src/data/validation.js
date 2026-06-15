(function () {
  const edgeKinds = [
    "flow", "batch", "stream", "cdc", "api", "file", "event",
    "read", "write", "loads", "publishes", "materializes", "queries", "serves",
    "quarantine", "replay",
    "emits", "triggers", "schedules", "depends", "retries", "alerts", "restate",
    "owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs",
    "reconcile"
  ];
  const edgeDirections = ["forward", "both", "none"];
  const edgeSides = ["auto", "left", "right", "top", "bottom"];
  const edgeLabelPriorities = ["none", "normal", "important"];
  const relationshipKinds = [
    "owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "depends", "relates"
  ];
  const edgeKindGroups = {
    movement: ["flow", "batch", "stream", "cdc", "api", "file", "event", "read", "write", "loads", "publishes", "materializes", "queries", "serves", "quarantine", "replay"],
    control: ["emits", "triggers", "schedules", "depends", "retries", "alerts", "restate"],
    semantic: ["owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "reconcile"]
  };
  const storeLayers = [
    "source", "raw-landing", "accepted", "quarantine", "changelog", "bronze", "silver", "gold", "metadata", "features", "raw", "staging", "mart"
  ];

  function suggestEdgeKind(kind) {
    const value = String(kind || "").trim();
    if (!value) return null;
    if (value === "writes") return "write";
    const lower = value.toLowerCase();
    const exact = edgeKinds.find(item => item === lower);
    if (exact) return exact;
    const prefix = edgeKinds.find(item => item.startsWith(lower) || lower.startsWith(item));
    return prefix || null;
  }

  function normalizeRelationshipTargets(item) {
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

  function normalizeRelationships(relationships) {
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

  function collectBoardIssues(key, board) {
    const issues = [];
    if (!board || !Array.isArray(board.nodes) || !Array.isArray(board.edges)) {
      issues.push({ board: key, code: "missing-arrays", message: "Board must include nodes and edges arrays." });
      return issues;
    }
    const ids = new Set();
    for (const node of board.nodes) {
      if (!node?.id) {
        issues.push({ board: key, code: "missing-node-id", message: "A node is missing an id." });
        continue;
      }
      if (ids.has(node.id)) {
        issues.push({ board: key, code: "duplicate-node-id", message: `Duplicate node id ${node.id}.`, nodeId: node.id });
      }
      ids.add(node.id);
    }
    for (const edge of board.edges) {
      if (!ids.has(edge.from) || !ids.has(edge.to)) {
        issues.push({
          board: key,
          code: "missing-edge-node",
          message: `Edge ${edge.id || "(no id)"} points at missing node(s): from=${edge.from} to=${edge.to}.`,
          edgeId: edge.id,
          from: edge.from,
          to: edge.to
        });
      }
      if (edge.kind && !edgeKinds.includes(edge.kind)) {
        const suggestion = suggestEdgeKind(edge.kind);
        issues.push({
          board: key,
          code: "invalid-edge-kind",
          message: `Edge ${edge.id || "(no id)"} has invalid kind "${edge.kind}".`,
          edgeId: edge.id,
          kind: edge.kind,
          suggestion: suggestion ? `Did you mean "${suggestion}"?` : `Valid kinds include: ${edgeKinds.slice(0, 8).join(", ")}…`
        });
      }
      if (edge.direction && !edgeDirections.includes(edge.direction)) {
        issues.push({
          board: key,
          code: "invalid-edge-direction",
          message: `Edge ${edge.id || "(no id)"} has invalid direction "${edge.direction}".`,
          edgeId: edge.id
        });
      }
      if ((edge.fromSide && !edgeSides.includes(edge.fromSide)) || (edge.toSide && !edgeSides.includes(edge.toSide))) {
        issues.push({
          board: key,
          code: "invalid-edge-side",
          message: `Edge ${edge.id || "(no id)"} has invalid anchor side.`,
          edgeId: edge.id
        });
      }
      if (edge.labelPriority && !edgeLabelPriorities.includes(edge.labelPriority)) {
        issues.push({
          board: key,
          code: "invalid-label-priority",
          message: `Edge ${edge.id || "(no id)"} has invalid labelPriority "${edge.labelPriority}".`,
          edgeId: edge.id,
          suggestion: `Valid labelPriority values are: ${edgeLabelPriorities.join(", ")}.`
        });
      }
    }
    for (const node of board.nodes) {
      if (node.parentId && !ids.has(node.parentId)) {
        issues.push({
          board: key,
          code: "missing-parent",
          message: `Node ${node.id} references missing parentId ${node.parentId}.`,
          nodeId: node.id
        });
      }
    }
    for (const relationship of board.relationships || []) {
      if (!ids.has(relationship.from)) {
        issues.push({
          board: key,
          code: "missing-rel-from",
          message: `Relationship ${relationship.id || "(no id)"} references missing from node ${relationship.from}.`,
          relationshipId: relationship.id
        });
      }
      const badTarget = (relationship.targets || []).find(target => {
        if (target.nodeId) return !ids.has(target.nodeId);
        if (target.areaId) return !ids.has(target.areaId);
        return !target.selector;
      });
      if (badTarget) {
        issues.push({
          board: key,
          code: "missing-rel-target",
          message: `Relationship ${relationship.id || "(no id)"} points at a missing target.`,
          relationshipId: relationship.id
        });
      }
    }
    return issues;
  }

  function validateBoard(key, board) {
    const issues = collectBoardIssues(key, board);
    if (issues.length) {
      const error = new Error(formatImportErrors(issues));
      error.issues = issues;
      throw error;
    }
  }

  function validateBoardBundle(key, board) {
    validateBoard(key, board);
    const boards = board.boards || {};
    const overviewIds = new Set((board.nodes || []).map(node => node.id));
    for (const [areaId, detailBoard] of Object.entries(boards)) {
      if (areaId === "__overview__") continue;
      if (!overviewIds.has(areaId)) {
        const error = new Error(`${key} has detail board ${areaId} without a matching overview node.`);
        error.issues = [{ board: `${key}:${areaId}`, code: "orphan-detail-board", message: error.message, areaId }];
        throw error;
      }
      validateBoard(`${key}:${areaId}`, detailBoard);
    }
    const badPromotions = (board.nodes || []).filter(node => {
      const details = node.details || {};
      if (!details.promotedFromArea) return false;
      return !boards[details.promotedFromArea]?.nodes?.some(detailNode => detailNode.id === details.promotedFromNode);
    });
    if (badPromotions.length) {
      const error = new Error(`${key} has ${badPromotions.length} invalid promoted overview node(s).`);
      error.issues = badPromotions.map(node => ({
        board: key,
        code: "invalid-promotion",
        message: `Node ${node.id} has invalid promotedFromArea/promotedFromNode.`,
        nodeId: node.id
      }));
      throw error;
    }
  }

  function formatImportErrors(issues) {
    if (!issues.length) return "Import validation failed.";
    return issues.map(issue => {
      const parts = [`[${issue.board}] ${issue.message}`];
      if (issue.suggestion) parts.push(`  → ${issue.suggestion}`);
      return parts.join("\n");
    }).join("\n");
  }

  window.PIPEFLOW_VALIDATION = {
    edgeKinds,
    edgeDirections,
    edgeSides,
    edgeLabelPriorities,
    relationshipKinds,
    edgeKindGroups,
    storeLayers,
    suggestEdgeKind,
    normalizeRelationshipTargets,
    normalizeRelationships,
    collectBoardIssues,
    validateBoard,
    validateBoardBundle,
    formatImportErrors
  };
})();
