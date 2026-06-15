import fs from "node:fs";
import vm from "node:vm";

const ctx = { window: {} };
vm.runInContext(
  fs.readFileSync(new URL("../src/data/validation.js", import.meta.url), "utf8"),
  vm.createContext(ctx)
);

const validation = ctx.window.PIPEFLOW_VALIDATION;

export const edgeKinds = validation.edgeKinds;
export const edgeDirections = validation.edgeDirections;
export const edgeSides = validation.edgeSides;
export const edgeLabelPriorities = validation.edgeLabelPriorities;
export const relationshipKinds = validation.relationshipKinds;
export const edgeKindGroups = validation.edgeKindGroups;
export const storeLayers = validation.storeLayers;
export const suggestEdgeKind = validation.suggestEdgeKind;
export const normalizeRelationshipTargets = validation.normalizeRelationshipTargets;
export const normalizeRelationships = validation.normalizeRelationships;
export const collectBoardIssues = validation.collectBoardIssues;
export const validateBoard = validation.validateBoard;
export const validateBoardBundle = validation.validateBoardBundle;
export const formatImportErrors = validation.formatImportErrors;
