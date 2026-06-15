import fs from "node:fs";
import { validateBoardBundle } from "./board-validation.mjs";

export const emptyNodeFields = () => ({
  columns: "",
  grain: "",
  primaryKey: "",
  foreignKeys: "",
  timestamps: "",
  tests: "",
  parentId: ""
});

export function area(id, label, x, y, w, h, notes, details) {
  return {
    id,
    label,
    type: "area",
    notes,
    x,
    y,
    width: w,
    height: h,
    ...emptyNodeFields(),
    details
  };
}

export function card(id, label, type, x, y, w, h, notes, details) {
  return {
    id,
    label,
    type,
    notes,
    x,
    y,
    width: w,
    height: h,
    ...emptyNodeFields(),
    details
  };
}

export function edge(id, from, to, label, kind, direction = "forward", fromSide = "right", toSide = "left") {
  return { id, from, to, label, kind, direction, fromSide, toSide };
}

export function rel(id, kind, from, targets, label, notes = "") {
  return {
    id,
    kind,
    from,
    targets: targets.map(nodeId => ({ nodeId })),
    label,
    notes,
    display: { mode: "rollup", label }
  };
}

export function table(id, label, x, y, w, h, notes, details, meta = {}) {
  return {
    ...card(id, label, "table", x, y, w, h, notes, details),
    ...meta
  };
}

export function writeBoard(filename, board) {
  const outPath = new URL(`../examples/${filename}`, import.meta.url);
  fs.writeFileSync(outPath, `${JSON.stringify(board, null, 2)}\n`);
  validateBoardBundle(filename, board);
  console.log(`Wrote ${outPath.pathname} (${board.nodes.length} nodes, ${Object.keys(board.boards || {}).length} detail boards)`);
}
