    const state = {
      schemaVersion: 2,
      title: "TrailShop pipeline",
      nodes: [],
      edges: [],
      relationships: [],
      selectedNodeId: null,
      selectedEdgeId: null,
      linkMode: false,
      pendingLinkFrom: null,
      zoom: 1,
      exportMode: "mermaid",
      mode: "interview",
      checklist: {},
      history: [],
      lastHistoryLabel: "",
      ui: {
        leftCollapsed: false,
        rightCollapsed: false,
        focusCanvas: false,
        coachingMode: "quiet"
      },
      activeAreaId: null,
      boards: {
        __overview__: {
          title: "Pipeline Overview",
          nodes: [],
          edges: []
        }
      }
    };

    const typeOrder = ["area", "source", "contract", "ingest", "store", "orchestrate", "transform", "quality", "table", "metric", "catalog", "serve", "monitor"];
    const nodeTypes = ["source", "contract", "ingest", "store", "orchestrate", "transform", "quality", "table", "metric", "catalog", "serve", "monitor", "area"];
    const edgeKinds = ["flow", "batch", "stream", "cdc", "api", "file", "event", "owns", "runs", "builds", "tests", "monitors", "governs", "belongs"];
    const areaKinds = ["generic", "source", "ingestion", "warehouse", "orchestration", "transformation", "quality", "semantic", "serving", "observability", "governance"];
    const subtypeOptions = [
      "",
      "airflow.dag",
      "airflow.task_group",
      "airflow.task",
      "airflow.sensor",
      "dbt.project",
      "dbt.model",
      "dbt.snapshot",
      "dbt.seed",
      "dbt.source",
      "dbt.test",
      "dbt.metric"
    ];
    const boardSize = { width: 4200, height: 2400 };
    const checklistItems = [
      ["sources", "Sources and access patterns"],
      ["volume", "Volume, latency, and freshness"],
      ["ingestion", "Ingestion, replay, and idempotency"],
      ["storage", "Raw/bronze storage strategy"],
      ["modeling", "Model grain, keys, and metrics"],
      ["quality", "Data quality and freshness checks"],
      ["orchestration", "Orchestration and dependencies"],
      ["observability", "Monitoring, alerts, and failure policy"]
    ];
    const board = document.getElementById("board");
    const edgesSvg = document.getElementById("edges");
    const emptyState = document.getElementById("emptyState");
    const nodeEditor = document.getElementById("nodeEditor");
    const exportText = document.getElementById("exportText");
    const statusEl = document.getElementById("status");
    const canvas = document.getElementById("canvas");
    const starterBoards = window.WHITEBOARD_STARTERS || {};
    const starterLabels = {
      "sample-elt-pipeline": "Sample ELT Pipeline",
      "sample-etl-lakehouse": "Sample ETL Pipeline (Lakehouse)",
      "sample-streaming-snowflake": "Sample Streaming Pipeline Snowflake",
      "sample-streaming-lakehouse-aws": "Sample Streaming Pipeline Lakehouse / AWS"
    };
    const detailFields = {
      source: [
        ["owner", "Owner"],
        ["access", "Access method"],
        ["volume", "Volume"],
        ["freshness", "Freshness"],
        ["schemaDrift", "Schema drift"],
        ["sensitivity", "Sensitivity"]
      ],
      contract: [
        ["owner", "Owner"],
        ["schemaPolicy", "Schema policy"],
        ["changePolicy", "Change policy"],
        ["producer", "Producer"],
        ["consumer", "Consumer"],
        ["sensitivity", "Sensitivity"],
        ["sla", "SLA"]
      ],
      ingest: [
        ["schedule", "Schedule"],
        ["retryPolicy", "Retry policy"],
        ["replay", "Replay strategy"],
        ["idempotencyKey", "Idempotency key"],
        ["failureMode", "Failure mode"]
      ],
      orchestrate: [
        ["schedule", "Schedule"],
        ["dependencies", "Dependencies"],
        ["retryPolicy", "Retry policy"],
        ["backfill", "Backfill"],
        ["sla", "SLA"],
        ["owner", "Owner"],
        ["criticality", "Criticality"]
      ],
      store: [
        ["layer", "Layer"],
        ["loadPattern", "Load pattern"],
        ["partitioning", "Partitioning"],
        ["retention", "Retention"],
        ["freshness", "Freshness"]
      ],
      transform: [
        ["framework", "Framework"],
        ["buildMode", "Build mode"],
        ["dependencies", "Dependencies"],
        ["freshness", "Freshness"],
        ["owner", "Owner"]
      ],
      quality: [
        ["checks", "Checks"],
        ["gate", "Gate"],
        ["severity", "Severity"],
        ["targetScope", "Target scope"],
        ["owner", "Owner"],
        ["action", "Action"],
        ["channel", "Channel"]
      ],
      table: [
        ["owner", "Owner"],
        ["layer", "Layer"],
        ["loadPattern", "Load pattern"],
        ["freshness", "Freshness"],
        ["partitioning", "Partitioning"],
        ["volume", "Volume"],
        ["sensitivity", "Sensitivity"],
        ["sla", "SLA"]
      ],
      metric: [
        ["definition", "Definition"],
        ["numerator", "Numerator"],
        ["denominator", "Denominator"],
        ["dimensions", "Dimensions"],
        ["owner", "Owner"]
      ],
      catalog: [
        ["owner", "Owner"],
        ["system", "System"],
        ["coverage", "Coverage"],
        ["lineage", "Lineage"],
        ["classification", "Classification"],
        ["retention", "Retention"],
        ["accessPolicy", "Access policy"]
      ],
      serve: [
        ["audience", "Audience"],
        ["access", "Access"],
        ["refreshSla", "Refresh SLA"],
        ["criticality", "Criticality"],
        ["owner", "Owner"]
      ],
      monitor: [
        ["condition", "Condition"],
        ["severity", "Severity"],
        ["owner", "Owner"],
        ["action", "Action"],
        ["channel", "Channel"]
      ],
      area: [
        ["areaKind", "Area kind"],
        ["owner", "Owner"],
        ["freshness", "Freshness"],
        ["sla", "SLA"],
        ["status", "Status"]
      ]
    };
    const subtypeDetailFields = {
      "airflow.dag": [
        ["dagId", "DAG id"],
        ["schedule", "Schedule"],
        ["catchup", "Catchup"],
        ["maxActiveRuns", "Max active runs"],
        ["defaultRetries", "Default retries"],
        ["owner", "Owner"],
        ["sla", "SLA"]
      ],
      "airflow.task_group": [
        ["taskGroupId", "Task group id"],
        ["purpose", "Purpose"],
        ["triggerRule", "Trigger rule"],
        ["owner", "Owner"]
      ],
      "airflow.task": [
        ["taskId", "Task id"],
        ["operator", "Operator"],
        ["taskGroup", "Task group"],
        ["triggerRule", "Trigger rule"],
        ["retries", "Retries"],
        ["pool", "Pool"],
        ["sla", "SLA"],
        ["dependsOnPast", "Depends on past"]
      ],
      "airflow.sensor": [
        ["taskId", "Task id"],
        ["sensorType", "Sensor type"],
        ["pokeInterval", "Poke interval"],
        ["timeout", "Timeout"],
        ["mode", "Mode"],
        ["triggerRule", "Trigger rule"]
      ],
      "dbt.project": [
        ["projectName", "Project name"],
        ["targetSchema", "Target schema"],
        ["owner", "Owner"],
        ["freshness", "Freshness"],
        ["sla", "SLA"]
      ],
      "dbt.model": [
        ["modelName", "Model name"],
        ["materialization", "Materialization"],
        ["modelLayer", "Model layer"],
        ["uniqueKey", "Unique key"],
        ["incrementalStrategy", "Incremental strategy"],
        ["watermark", "Watermark"],
        ["tags", "Tags"],
        ["owner", "Owner"]
      ],
      "dbt.snapshot": [
        ["snapshotName", "Snapshot name"],
        ["strategy", "Strategy"],
        ["uniqueKey", "Unique key"],
        ["updatedAt", "Updated at"],
        ["checkCols", "Check cols"],
        ["targetSchema", "Target schema"],
        ["owner", "Owner"]
      ],
      "dbt.seed": [
        ["seedName", "Seed name"],
        ["owner", "Owner"],
        ["refreshCadence", "Refresh cadence"],
        ["tags", "Tags"]
      ],
      "dbt.source": [
        ["sourceName", "Source name"],
        ["freshness", "Freshness"],
        ["loadedAtField", "Loaded at field"],
        ["owner", "Owner"]
      ],
      "dbt.test": [
        ["testKind", "Test kind"],
        ["targetModel", "Target model"],
        ["targetColumn", "Target column"],
        ["severity", "Severity"],
        ["where", "Where"],
        ["storeFailures", "Store failures"],
        ["owner", "Owner"]
      ],
      "dbt.metric": [
        ["metricName", "Metric name"],
        ["measure", "Measure"],
        ["calculationMethod", "Calculation method"],
        ["timeGrain", "Time grain"],
        ["dimensions", "Dimensions"],
        ["filters", "Filters"],
        ["owner", "Owner"]
      ]
    };
    const commandActions = [
      { id: "add-node", label: "Add node", hint: "Generic store node", run: () => addNode("New node", "store", "", 180, 160) },
      { id: "add-source", label: "Add source card", hint: "Source metadata template", run: () => addTemplateNode("source") },
      { id: "add-contract", label: "Add data contract card", hint: "Schema/change policy and producer/consumer contract", run: () => addTemplateNode("contract") },
      { id: "add-ingest", label: "Add ingest card", hint: "Schedule, retry, replay", run: () => addTemplateNode("ingest") },
      { id: "add-orchestrate", label: "Add orchestration card", hint: "Schedule, dependencies, backfill, SLA", run: () => addTemplateNode("orchestrate") },
      { id: "add-table", label: "Add table card", hint: "Grain, keys, columns, tests", run: () => addTemplateNode("table") },
      { id: "add-quality", label: "Add quality gate card", hint: "Checks, gate policy, target scope", run: () => addTemplateNode("quality") },
      { id: "add-metric", label: "Add metric card", hint: "Definition, numerator, denominator", run: () => addTemplateNode("metric") },
      { id: "add-catalog", label: "Add catalog/governance card", hint: "Lineage, classification, access policy", run: () => addTemplateNode("catalog") },
      { id: "add-monitor", label: "Add monitor card", hint: "Condition, severity, action", run: () => addTemplateNode("monitor") },
      { id: "add-dbt-model", label: "Add dbt model", hint: "Model materialization, layer, unique key, watermark", run: () => addSpecialTemplateNode("dbt-model") },
      { id: "add-dbt-project", label: "Add dbt project area", hint: "Area container for dbt-owned models, tests, snapshots, metrics", run: () => addSpecialTemplateNode("dbt-project") },
      { id: "add-dbt-snapshot", label: "Add dbt snapshot", hint: "Snapshot strategy, unique key, updated_at/check cols", run: () => addSpecialTemplateNode("dbt-snapshot") },
      { id: "add-dbt-metric", label: "Add dbt metric", hint: "Metric definition, measure, grain, dimensions", run: () => addSpecialTemplateNode("dbt-metric") },
      { id: "add-metrics-area", label: "Add Metrics area", hint: "Area container for metric definitions and exposures", run: () => addSpecialTemplateNode("metrics-area") },
      { id: "add-dbt-tests", label: "Add dbt tests area", hint: "Reusable test suite area for model coverage", run: () => addSpecialTemplateNode("dbt-tests") },
      { id: "add-airflow-dag", label: "Add Airflow DAG", hint: "DAG area with schedule, retries, task groups", run: () => addSpecialTemplateNode("airflow-dag") },
      { id: "add-airflow-task-group", label: "Add Airflow task group", hint: "Container for related Airflow tasks", run: () => addSpecialTemplateNode("airflow-task-group") },
      { id: "add-airflow-task", label: "Add Airflow task", hint: "Operator, trigger rule, retries, pool, SLA", run: () => addSpecialTemplateNode("airflow-task") },
      { id: "add-airflow-sensor", label: "Add Airflow sensor", hint: "Sensor type, interval, timeout, mode", run: () => addSpecialTemplateNode("airflow-sensor") },
      { id: "pattern-overview-batch", label: "Pattern: Batch Warehouse Overview", hint: "Source -> ingest -> warehouse -> dashboard", run: () => addPattern("overview-batch-warehouse") },
      { id: "pattern-s3", label: "Pattern: S3 to Snowpipe", hint: "S3 -> SQS -> Snowpipe -> raw table", run: () => addPattern("s3-snowpipe") },
      { id: "pattern-postgres", label: "Pattern: Postgres Extract", hint: "Postgres -> Airflow -> raw table", run: () => addPattern("postgres-airflow") },
      { id: "pattern-api", label: "Pattern: API Connector", hint: "API -> Fivetran -> raw table", run: () => addPattern("api-fivetran") },
      { id: "pattern-kinesis", label: "Pattern: Kinesis Landing", hint: "Kinesis -> Firehose -> S3", run: () => addPattern("kinesis-firehose") },
      { id: "pattern-warehouse-detail", label: "Pattern: Warehouse Detail", hint: "raw -> stg -> int -> mart + monitor", run: () => addPattern("warehouse-detail") },
      { id: "pattern-source-detail", label: "Pattern: Source Detail", hint: "source tables -> access pattern -> contract", run: () => addPattern("source-detail") },
      { id: "pattern-observability-detail", label: "Pattern: Observability Detail", hint: "freshness, tests, volume, incident policy", run: () => addPattern("observability-detail") },
      { id: "pattern-contract", label: "Pattern: Data Contract Boundary", hint: "producer -> contract -> ingest -> raw", run: () => addPattern("data-contract-boundary") },
      { id: "pattern-orchestration", label: "Pattern: Orchestration Control Plane", hint: "DAG, sensors, run metadata, SLA monitor", run: () => addPattern("orchestration-control-plane") },
      { id: "pattern-quality", label: "Pattern: Quality Gate", hint: "checks before publish", run: () => addPattern("quality-gate") },
      { id: "pattern-semantic", label: "Pattern: Semantic Layer", hint: "mart -> metrics -> semantic layer -> dashboard", run: () => addPattern("semantic-layer") },
      { id: "pattern-catalog", label: "Pattern: Catalog + Governance", hint: "catalog, lineage, classification, access policy", run: () => addPattern("catalog-governance") },
      { id: "pattern-dbt", label: "Pattern: dbt Medallion", hint: "raw -> stg -> int -> mart", run: () => addPattern("dbt-medallion") },
      { id: "pattern-star", label: "Pattern: Star Model", hint: "Fact centered with dimensions around it", run: () => addPattern("star-model") },
      { id: "add-dim-to-fact", label: "Add dimension to selected fact", hint: "Create dim table, connect it, snap star", run: addDimensionToSelectedFact },
      { id: "layout-fit", label: "Fit by type", hint: "Basic left-to-right layout by node type", run: autoLayout },
      { id: "layout-clean", label: "Clean layout", hint: "Tighten cards into area-aware pipeline stages", run: layoutSwimlanes },
      { id: "view-fit-board", label: "View: Fit board", hint: "Zoom and scroll to all cards", run: fitBoard },
      { id: "view-fit-selected", label: "View: Fit selected", hint: "Zoom and scroll to selected card", run: fitSelected },
      { id: "view-focus-canvas", label: "View: Focus canvas", hint: "Toggle side panels", run: toggleFocusCanvas },
      { id: "undo", label: "Undo last action", hint: "Restore before the last layout, pattern, import, or edit", run: undoLastAction },
      { id: "quick-add-docs", label: "Quick Add docs", hint: "Show syntax examples and edge/node types", run: showQuickAddDocs },
      { id: "save-component-pattern", label: "Save selected component as pattern", hint: "Create a reusable pattern from connected cards", run: saveSelectedComponentPattern },
      { id: "duplicate-selected", label: "Duplicate selected", hint: "Duplicate selected node, area, or edge", run: duplicateSelected },
      { id: "copy-object-json", label: "Copy selected JSON", hint: "Copy selected object or edge JSON", run: copySelectedJson },
      { id: "copy-object-quick-add", label: "Copy selected Quick Add", hint: "Copy Quick Add syntax for selected object", run: copySelectedQuickAdd },
      { id: "coaching-quiet", label: "Coaching: Quiet", hint: "Show only a few high-signal nudges", run: () => setCoachingMode("quiet") },
      { id: "coaching-full", label: "Coaching: Full", hint: "Show all design nudges", run: () => setCoachingMode("full") },
      { id: "coaching-off", label: "Coaching: Off", hint: "Hide design nudges while sketching", run: () => setCoachingMode("off") },
      { id: "layout-star", label: "Snap star view", hint: "Center fact and arrange dimensions", run: layoutStarModel },
      { id: "go-overview", label: "Go to overview", hint: "Return from an area detail board", run: exitToOverview },
      { id: "mode-interview", label: "Switch to interview mode", hint: "Fast sketching display", run: () => setMode("interview") },
      { id: "mode-docs", label: "Switch to docs mode", hint: "Show richer metadata", run: () => setMode("docs") },
      { id: "export-docs", label: "Export docs markdown", hint: "Documentation-ready markdown", run: () => setExportMode("docs") }
    ];

    let drag = null;
    let resize = null;
    let connectDrag = null;
    let historyPaused = false;
    let saveTimer = null;
    let minimapFrame = null;
    let savedBoardsDirty = true;

    function activeBoardKey() {
      return state.activeAreaId || "__overview__";
    }

    function activeBoard() {
      const key = activeBoardKey();
      if (!state.boards[key]) {
        state.boards[key] = { title: "Detail Board", nodes: [], edges: [] };
      }
      return state.boards[key];
    }

    function boardSnapshot() {
      persistActiveBoard();
      return JSON.stringify({
        schemaVersion: state.schemaVersion,
        title: state.title,
        activeAreaId: state.activeAreaId,
        boards: state.boards,
        relationships: state.relationships,
        selectedNodeId: state.selectedNodeId,
        selectedEdgeId: state.selectedEdgeId,
        zoom: state.zoom
      });
    }

    function pushHistory(label) {
      if (historyPaused) return;
      state.history.push({ label, snapshot: boardSnapshot() });
      if (state.history.length > 30) state.history.shift();
      state.lastHistoryLabel = label;
      updateUndoUi();
    }

    function restoreSnapshot(snapshot) {
      const parsed = JSON.parse(snapshot);
      state.schemaVersion = Number.isFinite(parsed.schemaVersion) ? parsed.schemaVersion : 1;
      state.title = parsed.title || state.title;
      state.activeAreaId = parsed.activeAreaId || null;
      state.boards = parsed.boards || {
        __overview__: {
          title: "Pipeline Overview",
          nodes: [],
          edges: []
        }
      };
      state.relationships = Array.isArray(parsed.relationships) ? parsed.relationships : [];
      const active = activeBoard();
      state.nodes = active.nodes || [];
      state.edges = active.edges || [];
      state.selectedNodeId = parsed.selectedNodeId || null;
      state.selectedEdgeId = parsed.selectedEdgeId || null;
      state.pendingLinkFrom = null;
      state.zoom = Number.isFinite(parsed.zoom) ? parsed.zoom : state.zoom;
    }

    function undoLastAction() {
      const previous = state.history.pop();
      if (!previous) {
        setStatus("Nothing to undo.");
        updateUndoUi();
        return;
      }
      historyPaused = true;
      restoreSnapshot(previous.snapshot);
      historyPaused = false;
      render();
      save();
      setStatus(`Undid ${previous.label}.`);
    }

    function updateUndoUi() {
      const button = document.getElementById("undoAction");
      if (!button) return;
      const latest = state.history[state.history.length - 1];
      button.disabled = !latest;
      button.textContent = latest ? `Undo ${latest.label}` : "Undo";
    }

    function withHistory(label, action) {
      pushHistory(label);
      historyPaused = true;
      try {
        return action();
      } finally {
        historyPaused = false;
      }
    }

    function persistActiveBoard() {
      const boardData = activeBoard();
      boardData.nodes = state.nodes;
      boardData.edges = state.edges;
    }

    function overviewBoard() {
      if (!state.boards.__overview__) {
        state.boards.__overview__ = { title: "Pipeline Overview", nodes: [], edges: [] };
      }
      return state.boards.__overview__;
    }

    function overviewNode(areaId) {
      return overviewBoard().nodes.find(node => node.id === areaId);
    }

    function boardForArea(area) {
      if (!state.boards[area.id]) {
        state.boards[area.id] = {
          title: area.label,
          nodes: [],
          edges: []
        };
      }
      return state.boards[area.id];
    }

    function enterArea(areaId) {
      const area = state.nodes.find(node => node.id === areaId && node.type === "area") || overviewNode(areaId);
      if (!area) return;
      persistActiveBoard();
      const detail = boardForArea(area);
      detail.title = detail.title || area.label;
      scaffoldAreaDetail(area, detail);
      state.activeAreaId = area.id;
      state.nodes = detail.nodes;
      state.edges = detail.edges;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.pendingLinkFrom = null;
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
      render();
      save();
    }

    function scaffoldAreaDetail(area, detail) {
      if ((detail.nodes || []).length || (detail.edges || []).length) return;
      const kind = area.subtype === "airflow.dag" || area.details?.areaKind === "orchestration"
        ? "airflow"
        : area.subtype === "dbt.project"
          ? "warehouse"
          : area.subtype === "dbt.metric"
            ? "semantic"
            : area.details?.areaKind || "generic";
      const templates = areaDetailTemplate(area.id, kind);
      if (!templates) return;
      detail.nodes = templates.nodes;
      detail.edges = templates.edges;
    }

    function areaDetailTemplate(areaId, kind) {
      const node = (suffix, label, type, notes, x, y, extra = {}) => ({
        id: `${areaId}_${suffix}`,
        label,
        type,
        subtype: extra.subtype || "",
        parentId: extra.parentId || "",
        notes,
        x,
        y,
        width: extra.width,
        height: extra.height,
        columns: extra.columns || "",
        grain: extra.grain || "",
        primaryKey: extra.primaryKey || "",
        foreignKeys: extra.foreignKeys || "",
        timestamps: extra.timestamps || "",
        tests: extra.tests || "",
        details: normalizeDetails(type, {
          ...extra.details,
          subtype: extra.subtype || extra.details?.subtype || ""
        })
      });
      const edge = (suffix, from, to, label = "", kind = "flow") => ({ id: `${areaId}_edge_${suffix}`, from: `${areaId}_${from}`, to: `${areaId}_${to}`, label, kind });

      if (kind === "warehouse") {
        return {
          nodes: [
            node("area_raw", "Raw", "area", "Source records as loaded.", 60, 80, { width: 360, height: 680, details: { areaKind: "warehouse" } }),
            node("area_dbt", "dbt Project", "area", "dbt owns models, snapshots, tests, and metrics inside this boundary.", 430, 55, { width: 1760, height: 760, subtype: "dbt.project", details: { areaKind: "transformation", projectName: "analytics", targetSchema: "analytics", owner: "data-platform" } }),
            node("area_stg", "Staging", "area", "Rename, cast, dedup.", 470, 110, { width: 340, height: 620, details: { areaKind: "transformation" } }),
            node("area_int", "Intermediate", "area", "Reusable business logic.", 850, 110, { width: 340, height: 620, details: { areaKind: "transformation" } }),
            node("area_dim", "Dimensional Model", "area", "Facts, dimensions, and snapshots.", 1230, 110, { width: 430, height: 620, details: { areaKind: "warehouse" } }),
            node("area_marts", "Metrics + Marts", "area", "Business-facing outputs.", 1700, 110, { width: 430, height: 620, details: { areaKind: "semantic" } }),
            node("raw_orders", "raw_orders", "table", "append-only source records", 100, 180, { width: 300, height: 230, grain: "one row per source record loaded", primaryKey: "", timestamps: "_ingested_at", tests: "not_null: _ingested_at", columns: "order_id string\npayload variant\n_ingested_at timestamp", details: { layer: "raw", loadPattern: "append" } }),
            node("stg_orders", "stg_orders", "table", "clean latest order state", 500, 180, { width: 290, height: 240, subtype: "dbt.model", grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id", columns: "order_id string\ncustomer_id string\norder_total number\ncreated_at timestamp\nupdated_at timestamp", details: { layer: "staging", loadPattern: "incremental", materialization: "incremental", modelLayer: "staging", uniqueKey: "order_id", incrementalStrategy: "merge", watermark: "updated_at" } }),
            node("int_orders", "int_orders_enriched", "table", "reusable order business logic", 880, 250, { width: 290, height: 230, subtype: "dbt.model", grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id; relationships: customer_id", columns: "order_id string\ncustomer_id string\norder_total number\norder_status string", details: { layer: "intermediate", materialization: "table", modelLayer: "intermediate" } }),
            node("snapshot", "snapshot_customer", "table", "customer history without CDC", 1260, 140, { width: 360, height: 220, subtype: "dbt.snapshot", grain: "one row per customer version", primaryKey: "customer_id, dbt_valid_from", timestamps: "dbt_valid_from, dbt_valid_to", tests: "not_null: customer_id; not_null: dbt_valid_from", columns: "customer_id string\ncustomer_segment string\ndbt_valid_from timestamp\ndbt_valid_to timestamp", details: { layer: "snapshot", loadPattern: "snapshot", snapshotName: "snapshot_customer", strategy: "timestamp", uniqueKey: "customer_id", updatedAt: "updated_at", checkCols: "all" } }),
            node("fact", "fct_orders", "table", "order fact", 1260, 390, { width: 360, height: 260, subtype: "dbt.model", grain: "one row per order", primaryKey: "order_id", foreignKeys: "date_key, customer_key", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id", columns: "order_id string\ndate_key date\ncustomer_key string\norder_total number", details: { layer: "fact", loadPattern: "incremental", materialization: "incremental", modelLayer: "mart", uniqueKey: "order_id", incrementalStrategy: "merge" } }),
            node("mart", "mart_daily_sales", "table", "daily sales mart", 1730, 210, { width: 340, height: 230, subtype: "dbt.model", grain: "one row per day", primaryKey: "date_key", tests: "not_null: date_key; unique: date_key", columns: "date_key date\norder_count number\ngross_revenue number", details: { layer: "mart", materialization: "table", modelLayer: "mart" } }),
            node("metric", "Gross Revenue", "metric", "sum of order revenue", 1730, 500, { width: 320, height: 170, subtype: "dbt.metric", details: { definition: "Sum of order_total.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer", filters: "is_cancelled = false" } }),
            node("monitor", "dbt Tests + Freshness", "quality", "freshness, unique, relationships", 520, 540, { width: 290, height: 160, subtype: "dbt.test", details: { checks: "freshness, unique, relationships", testKind: "generic + source freshness", gate: "warn or fail by criticality", severity: "warn/fail", targetScope: "dbt Project", targetModel: "stg_orders, int_orders_enriched, fct_orders", action: "investigate load or model", storeFailures: "true" } })
          ],
          edges: [
            edge("raw_stg", "raw_orders", "stg_orders", "dedup/cast", "batch"),
            edge("stg_int", "stg_orders", "int_orders", "model", "batch"),
            edge("int_snapshot", "int_orders", "snapshot", "snapshot", "batch"),
            edge("int_fact", "int_orders", "fact", "model", "batch"),
            edge("snapshot_fact", "snapshot", "fact", "customer_key", "flow"),
            edge("fact_mart", "fact", "mart", "aggregate", "batch"),
            edge("mart_metric", "mart", "metric", "defines", "flow"),
            edge("tests_project", "monitor", "area_dbt", "", "tests")
          ]
        };
      }
      if (kind === "source") {
        return {
          nodes: [
            node("tables", "Source Tables", "area", "Operational entities.", 70, 90, { width: 520, height: 560, details: { areaKind: "source" } }),
            node("orders", "Orders", "table", "source order table", 110, 170, { width: 320, height: 220, grain: "one row per order", primaryKey: "order_id", columns: "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp", details: { layer: "source" } }),
            node("products", "Products", "table", "source product table", 110, 430, { width: 320, height: 210, grain: "one row per product", primaryKey: "product_id", columns: "product_id string\nproduct_name string\nupdated_at timestamp", details: { layer: "source" } }),
            node("access", "Access Pattern", "source", "read replica, CDC, file export, API, or queue", 670, 250, { details: { areaKind: "", access: "define source access", owner: "", volume: "", freshness: "", schemaDrift: "", sensitivity: "" } }),
            node("contract", "Extract Contract", "contract", "watermark, keys, schema drift, replay", 970, 250, { details: { schemaPolicy: "keys, watermarks, required fields", changePolicy: "breaking changes require review", producer: "source owner", consumer: "data platform", sla: "" } })
          ],
          edges: [edge("orders_access", "orders", "access", "", "flow"), edge("products_access", "products", "access", "", "flow"), edge("access_contract", "access", "contract", "", "flow")]
        };
      }
      if (kind === "serving") {
        return {
          nodes: [
            node("mart", "Gold Mart", "table", "analytics-ready table", 110, 240, { width: 330, height: 230, grain: "one row per reporting grain", primaryKey: "date_key", columns: "date_key date\nmetric_value number", details: { layer: "mart", freshness: "" } }),
            node("metric", "Metric Definition", "metric", "business metric", 520, 240, { details: { definition: "", numerator: "", denominator: "", dimensions: "", owner: "" } }),
            node("dashboard", "Dashboard", "serve", "BI consumer surface", 860, 220, { details: { audience: "", access: "BI", refreshSla: "", criticality: "", owner: "" } }),
            node("status", "Freshness Status", "monitor", "user-visible stale data policy", 860, 450, { details: { condition: "stale source or failed build", severity: "warn", action: "label dashboard freshness", channel: "dashboard status" } })
          ],
          edges: [edge("mart_metric", "mart", "metric", "defines", "flow"), edge("metric_dashboard", "metric", "dashboard", "exposes", "flow"), edge("status_dashboard", "status", "dashboard", "labels", "flow")]
        };
      }
      if (kind === "observability") {
        return {
          nodes: [
            node("freshness", "Freshness Checks", "monitor", "source and model freshness", 120, 180, { details: { condition: "stale data", severity: "warn/fail", action: "investigate upstream load", channel: "Slack" } }),
            node("quality", "dbt Tests", "quality", "not_null, unique, relationships", 470, 180, { details: { checks: "not_null, unique, relationships", gate: "block publish or notify owner", severity: "fail for critical models", targetScope: "selected models", action: "block publish or notify owner", channel: "Slack" } }),
            node("volume", "Volume Anomalies", "monitor", "unexpected row count changes", 820, 180, { details: { condition: "volume outside expected range", severity: "warn", action: "review source/load", channel: "Slack" } })
          ],
          edges: []
        };
      }
      if (kind === "quality") {
        return {
          nodes: [
            node("area_generic", "Generic Tests", "area", "schema and model tests", 80, 90, { width: 460, height: 520, subtype: "dbt.test", details: { areaKind: "quality", testKind: "generic" } }),
            node("area_singular", "Singular Tests", "area", "custom SQL assertions", 590, 90, { width: 460, height: 520, subtype: "dbt.test", details: { areaKind: "quality", testKind: "singular" } }),
            node("not_null", "not_null / unique", "quality", "primary-key and required-column tests", 120, 190, { width: 300, height: 170, subtype: "dbt.test", details: { checks: "not_null, unique", testKind: "generic", targetModel: "selected models", severity: "error", storeFailures: "true", gate: "block critical models" } }),
            node("relationships", "relationships", "quality", "foreign-key relationships", 120, 410, { width: 300, height: 170, subtype: "dbt.test", details: { checks: "relationships", testKind: "generic", targetModel: "facts and dimensions", targetColumn: "foreign keys", severity: "error", storeFailures: "true" } }),
            node("freshness", "source freshness", "quality", "source freshness checks", 630, 190, { width: 300, height: 170, subtype: "dbt.test", details: { checks: "source freshness", testKind: "source freshness", targetModel: "dbt sources", severity: "warn/fail", storeFailures: "false" } }),
            node("business_rule", "business rule SQL", "quality", "custom SQL assertion", 630, 410, { width: 300, height: 170, subtype: "dbt.test", details: { checks: "singular SQL test", testKind: "singular", targetModel: "mart/fact models", severity: "warn", storeFailures: "true" } })
          ],
          edges: []
        };
      }
      if (kind === "semantic") {
        return {
          nodes: [
            node("area_metrics", "Metrics", "area", "business-approved metric definitions", 70, 90, { width: 560, height: 560, subtype: "dbt.metric", details: { areaKind: "semantic" } }),
            node("area_consumers", "Exposures", "area", "BI, dashboards, notebooks, and downstream consumers", 700, 90, { width: 520, height: 560, details: { areaKind: "serving" } }),
            node("gross_revenue", "Gross Revenue", "metric", "sum of order revenue", 120, 190, { width: 320, height: 180, subtype: "dbt.metric", details: { definition: "Sum of order_total for included orders.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer, product" } }),
            node("order_count", "Order Count", "metric", "count of accepted orders", 120, 420, { width: 320, height: 170, subtype: "dbt.metric", details: { definition: "Count of accepted orders.", metricName: "order_count", measure: "order_id", calculationMethod: "count_distinct", timeGrain: "day", dimensions: "date, channel" } }),
            node("dashboard", "Executive Dashboard", "serve", "metric consumer", 760, 260, { width: 320, height: 170, details: { audience: "business stakeholders", access: "BI", refreshSla: "daily", criticality: "high" } })
          ],
          edges: [
            edge("gross_dash", "gross_revenue", "dashboard", "exposes", "flow"),
            edge("count_dash", "order_count", "dashboard", "exposes", "flow")
          ]
        };
      }
      if (kind === "ingestion" || kind === "airflow") {
        return {
          nodes: [
            node("dag", "Airflow DAG", "area", "DAG owns task groups and task dependency shape.", 240, 70, { width: 1260, height: 760, subtype: "airflow.dag", details: { areaKind: "orchestration", dagId: "daily_extract_load", schedule: "0 6 * * *", catchup: "false", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform" } }),
            node("group_extract", "Extract Task Group", "area", "source-specific extract tasks", 290, 160, { width: 520, height: 460, subtype: "airflow.task_group", details: { areaKind: "orchestration", taskGroupId: "extract", purpose: "read sources and stage records", triggerRule: "all_success" } }),
            node("group_load", "Load Task Group", "area", "load and publish raw tables", 880, 160, { width: 560, height: 460, subtype: "airflow.task_group", details: { areaKind: "orchestration", taskGroupId: "load", purpose: "copy staged records into warehouse raw tables", triggerRule: "all_success" } }),
            node("source", "Source Tables", "source", "tables, API, files, CDC, or replica", 70, 280, { width: 220, height: 120, details: { access: "", owner: "", volume: "", freshness: "" } }),
            node("sensor", "wait_for_source", "orchestrate", "source readiness sensor", 330, 250, { width: 220, height: 150, subtype: "airflow.sensor", details: { taskId: "wait_for_source", sensorType: "ExternalTaskSensor", pokeInterval: "300s", timeout: "2h", mode: "reschedule", triggerRule: "all_success" } }),
            node("extract", "extract_source", "orchestrate", "extract with watermark/lookback", 580, 250, { width: 220, height: 160, subtype: "airflow.task", details: { taskId: "extract_source", operator: "PythonOperator", taskGroup: "extract", triggerRule: "all_success", retries: "2", pool: "source_extracts", dependsOnPast: "false" } }),
            node("stage", "S3 Landing", "store", "durable staged files", 620, 470, { width: 180, height: 110, details: { layer: "raw landing", retention: "", loadPattern: "append files" } }),
            node("load", "load_raw_table", "orchestrate", "copy/merge into raw table", 930, 300, { width: 230, height: 160, subtype: "airflow.task", details: { taskId: "load_raw_table", operator: "SnowflakeOperator", taskGroup: "load", triggerRule: "all_success", retries: "2", pool: "warehouse_loads", dependsOnPast: "false" } }),
            node("success", "Task Success", "orchestrate", "gate for downstream dbt build", 1210, 320, { width: 190, height: 120, subtype: "airflow.task", details: { taskId: "all_extracts_loaded", operator: "EmptyOperator", taskGroup: "load", triggerRule: "all_success" } }),
            node("raw", "Raw Table", "table", "loaded records", 1580, 300, { width: 320, height: 220, grain: "one row per source record loaded", primaryKey: "", columns: "source_pk string\npayload variant\n_ingested_at timestamp", details: { layer: "raw", loadPattern: "append or merge" } })
          ],
          edges: [
            edge("source_sensor", "source", "sensor", "ready", "flow"),
            edge("sensor_extract", "sensor", "extract", "", "runs"),
            edge("extract_stage", "extract", "stage", "writes", "file"),
            edge("stage_load", "stage", "load", "", "batch"),
            edge("load_success", "load", "success", "", "runs"),
            edge("success_raw", "success", "raw", "publish", "batch")
          ]
        };
      }
      return null;
    }

    function exitToOverview() {
      persistActiveBoard();
      state.activeAreaId = null;
      const overview = overviewBoard();
      state.nodes = overview.nodes;
      state.edges = overview.edges;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.pendingLinkFrom = null;
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
      render();
      save();
    }

    function uid(prefix) {
      return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
    }

    function setStatus(message) {
      statusEl.textContent = message;
      if (message) {
        window.setTimeout(() => {
          if (statusEl.textContent === message) statusEl.textContent = "";
        }, 2400);
      }
    }

    function inferType(label, index) {
      const text = label.toLowerCase();
      if (/contract|schema policy|producer|consumer contract/.test(text)) return "contract";
      if (/airflow|dag|orchestrat|schedule|sensor|backfill/.test(text)) return "orchestrate";
      if (/catalog|governance|lineage|classification|data dictionary/.test(text)) return "catalog";
      if (/quality gate|test suite|dq|validation|accepted_values/.test(text)) return "quality";
      if (/postgres|api|csv|s3|source|database|processor/.test(text)) return "source";
      if (/airflow|snowpipe|fivetran|connector|extract|load|ingest/.test(text)) return "ingest";
      if (/schema|fact|dim_|dimension|columns/.test(text)) return "table";
      if (/metric|rate|revenue|conversion|retention|count/.test(text)) return "metric";
      if (/snowflake|warehouse|raw|silver|gold|bucket/.test(text)) return "store";
      if (/dbt|transform|model|dedup|test/.test(text)) return "transform";
      if (/dashboard|analyst|consumer|report|sql/.test(text)) return "serve";
      if (/freshness|alert|monitor|quality|observ/.test(text)) return "monitor";
      return typeOrder[Math.min(index, typeOrder.length - 1)] || "store";
    }

    function defaultColumns(label) {
      const lower = label.toLowerCase();
      if (lower.includes("event")) return "event_id string\nevent_type string\nuser_id string\nevent_ts timestamp\npayload variant";
      if (lower.includes("user")) return "user_id string\naccount_id string\nsubscription_tier string\ncreated_at timestamp";
      if (lower.includes("article")) return "article_id string\ntopic string\nauthor string\npublished_at timestamp";
      return "id string\ncreated_at timestamp\nupdated_at timestamp";
    }

    function defaultDetails(type) {
      if (type === "area") {
        return { areaKind: "generic", owner: "", freshness: "", sla: "", status: "" };
      }
      if (type === "source") {
        return { owner: "", access: "", volume: "", freshness: "", schemaDrift: "", sensitivity: "" };
      }
      if (type === "contract") {
        return { owner: "", schemaPolicy: "", changePolicy: "", producer: "", consumer: "", sensitivity: "", sla: "" };
      }
      if (type === "ingest") {
        return { schedule: "", retryPolicy: "", replay: "", idempotencyKey: "", failureMode: "" };
      }
      if (type === "orchestrate") {
        return { schedule: "", dependencies: "", retryPolicy: "", backfill: "", sla: "", owner: "", criticality: "" };
      }
      if (type === "store") {
        return { layer: "", loadPattern: "", partitioning: "", retention: "", freshness: "" };
      }
      if (type === "transform") {
        return { framework: "", buildMode: "", dependencies: "", freshness: "", owner: "" };
      }
      if (type === "quality") {
        return { checks: "", gate: "", severity: "", targetScope: "", owner: "", action: "", channel: "" };
      }
      if (type === "table") {
        return { owner: "", layer: "", loadPattern: "", freshness: "", partitioning: "", volume: "", sensitivity: "", sla: "" };
      }
      if (type === "metric") {
        return { definition: "", numerator: "", denominator: "", dimensions: "", owner: "" };
      }
      if (type === "catalog") {
        return { owner: "", system: "", coverage: "", lineage: "", classification: "", retention: "", accessPolicy: "" };
      }
      if (type === "serve") {
        return { audience: "", access: "", refreshSla: "", criticality: "", owner: "" };
      }
      if (type === "monitor") {
        return { condition: "", severity: "", owner: "", action: "", channel: "" };
      }
      return {};
    }

    function normalizeDetails(type, details = {}) {
      const normalized = { ...defaultDetails(type), ...(details && typeof details === "object" ? details : {}) };
      if (type !== "area" && typeof normalized.promotedToOverview !== "boolean") normalized.promotedToOverview = false;
      if (type === "area" && !normalized.areaKind) normalized.areaKind = "generic";
      return normalized;
    }

    function defaultTableMeta(label) {
      const lower = label.toLowerCase();
      if (lower.includes("event")) {
        return {
          grain: "one row per event",
          primaryKey: "event_id",
          foreignKeys: "user_id",
          timestamps: "event_ts, _ingested_at",
          tests: "not_null: event_id, event_ts; unique: event_id"
        };
      }
      if (lower.includes("dim") || lower.includes("dimension")) {
        return {
          grain: "one row per entity",
          primaryKey: "entity_id",
          foreignKeys: "",
          timestamps: "created_at, updated_at",
          tests: "not_null: entity_id; unique: entity_id"
        };
      }
      if (lower.includes("fact") || lower.includes("mart") || lower.includes("gold")) {
        return {
          grain: "one row per business event or aggregate grain",
          primaryKey: "",
          foreignKeys: "date_key, dimension keys",
          timestamps: "event_time or report_date",
          tests: "not_null: grain keys; accepted_values where relevant"
        };
      }
      return {
        grain: "one row per ...",
        primaryKey: "id",
        foreignKeys: "",
        timestamps: "created_at, updated_at",
        tests: "not_null, unique"
      };
    }

    function templateDefaults(type) {
      const templates = {
        source: {
          label: "New Source",
          notes: "access pattern, source owner, expected volume",
          details: { access: "API, CDC, file, replica, or queue", volume: "", freshness: "", owner: "" }
        },
        contract: {
          label: "Data Contract",
          notes: "schema, change policy, producer and consumers",
          width: 300,
          height: 190,
          details: { schemaPolicy: "versioned schema", changePolicy: "breaking changes require review", producer: "", consumer: "", owner: "", sla: "" }
        },
        ingest: {
          label: "Ingestion Job",
          notes: "extract/load boundary",
          details: { schedule: "", retryPolicy: "retry with backoff", replay: "", idempotencyKey: "", failureMode: "" }
        },
        orchestrate: {
          label: "Orchestration DAG",
          notes: "schedule, dependencies, backfill, SLA",
          width: 300,
          height: 190,
          details: { schedule: "daily/hourly/continuous", dependencies: "", retryPolicy: "retry with backoff", backfill: "", sla: "", owner: "", criticality: "" }
        },
        table: {
          label: "new_model",
          notes: "business purpose",
          width: 420,
          height: 320,
          details: { layer: "raw, stg, int, mart", loadPattern: "", freshness: "", owner: "" }
        },
        quality: {
          label: "Quality Gate",
          notes: "checks before publish",
          width: 300,
          height: 190,
          details: { checks: "not_null, unique, freshness, volume", gate: "warn or block", severity: "warn/fail", targetScope: "", owner: "", action: "" }
        },
        metric: {
          label: "Metric Definition",
          notes: "business metric",
          width: 280,
          height: 170,
          details: { definition: "", numerator: "", denominator: "", dimensions: "", owner: "" }
        },
        catalog: {
          label: "Catalog + Governance",
          notes: "lineage, classification, access policy",
          width: 300,
          height: 190,
          details: { system: "catalog / data dictionary", coverage: "", lineage: "", classification: "", accessPolicy: "", owner: "" }
        },
        monitor: {
          label: "Data Quality Monitor",
          notes: "freshness, volume, schema, or business rule",
          details: { condition: "", severity: "warn or fail", owner: "", action: "", channel: "" }
        },
        serve: {
          label: "Consumer Surface",
          notes: "BI, dashboard, notebook, app, or downstream team",
          details: { audience: "", access: "SQL, BI, API, notebook", refreshSla: "", criticality: "", owner: "" }
        }
      };
      return templates[type] || { label: "New node", notes: "", details: {} };
    }

    function addNode(label = "New node", type = "store", notes = "", x = 120, y = 120, extra = {}) {
      pushHistory("Add");
      persistActiveBoard();
      const tableMeta = type === "table" ? defaultTableMeta(label) : {};
      const node = {
        id: uid("node"),
        label,
        type,
        subtype: extra.subtype || "",
        parentId: extra.parentId || "",
        notes,
        x,
        y,
        width: extra.width,
        height: extra.height,
        columns: extra.columns || "",
        grain: extra.grain || tableMeta.grain || "",
        primaryKey: extra.primaryKey || tableMeta.primaryKey || "",
        foreignKeys: extra.foreignKeys || tableMeta.foreignKeys || "",
        timestamps: extra.timestamps || tableMeta.timestamps || "",
        tests: extra.tests || tableMeta.tests || "",
        details: normalizeDetails(type, extra.details)
      };
      if (type === "table" && !node.columns) node.columns = defaultColumns(label);
      if (type === "area") {
        node.width = extra.width || 320;
        node.height = extra.height || 260;
      }
      state.nodes.push(node);
      state.selectedNodeId = node.id;
      state.selectedEdgeId = null;
      render();
      save();
      return node;
    }

    function addTemplateNode(type) {
      const template = templateDefaults(type);
      const x = 160 + state.nodes.filter(node => node.type !== "area").length * 24;
      const y = 160 + state.nodes.filter(node => node.type !== "area").length * 18;
      return addNode(template.label, type, template.notes, x, y, {
        width: template.width,
        height: template.height,
        subtype: template.subtype,
        details: template.details
      });
    }

    function specialTemplateDefaults(kind) {
      const templates = {
        "dbt-project": {
          label: "dbt Project",
          type: "area",
          subtype: "dbt.project",
          notes: "dbt-owned models, tests, snapshots, and metrics",
          width: 880,
          height: 540,
          details: {
            areaKind: "transformation",
            projectName: "analytics",
            targetSchema: "analytics",
            owner: "data-platform"
          }
        },
        "dbt-model": {
          label: "stg_orders",
          type: "table",
          subtype: "dbt.model",
          notes: "dbt model with materialization and tests",
          width: 380,
          height: 300,
          grain: "one row per order",
          primaryKey: "order_id",
          timestamps: "created_at, updated_at",
          tests: "not_null: order_id; unique: order_id",
          columns: "order_id string\ncustomer_id string\nupdated_at timestamp",
          details: {
            layer: "staging",
            loadPattern: "incremental or full refresh",
            materialization: "incremental",
            modelLayer: "staging",
            uniqueKey: "order_id",
            incrementalStrategy: "merge",
            watermark: "updated_at",
            tags: "daily, core"
          }
        },
        "dbt-snapshot": {
          label: "snapshot_customer",
          type: "table",
          subtype: "dbt.snapshot",
          notes: "dbt snapshot for slowly changing source state",
          width: 380,
          height: 300,
          grain: "one row per source entity version",
          primaryKey: "customer_id, dbt_valid_from",
          timestamps: "dbt_valid_from, dbt_valid_to",
          tests: "not_null: customer_id; not_null: dbt_valid_from",
          columns: "customer_id string\nstatus string\ndbt_valid_from timestamp\ndbt_valid_to timestamp",
          details: {
            layer: "snapshot",
            loadPattern: "snapshot",
            snapshotName: "snapshot_customer",
            strategy: "timestamp",
            uniqueKey: "customer_id",
            updatedAt: "updated_at",
            checkCols: "all"
          }
        },
        "dbt-metric": {
          label: "Gross Revenue",
          type: "metric",
          subtype: "dbt.metric",
          notes: "business-approved dbt metric",
          width: 300,
          height: 190,
          details: {
            definition: "Sum of order revenue.",
            metricName: "gross_revenue",
            measure: "order_total",
            calculationMethod: "sum",
            timeGrain: "day",
            dimensions: "date, customer, product",
            filters: "is_cancelled = false"
          }
        },
        "metrics-area": {
          label: "Metrics",
          type: "area",
          subtype: "dbt.metric",
          notes: "metric definitions and downstream exposures",
          width: 460,
          height: 300,
          details: {
            areaKind: "semantic",
            owner: "",
            status: "definitions in detail board"
          }
        },
        "dbt-tests": {
          label: "dbt Tests",
          type: "area",
          subtype: "dbt.test",
          notes: "test groups and publish gates",
          width: 460,
          height: 300,
          details: {
            areaKind: "quality",
            owner: "",
            status: "warn/fail by criticality",
            testKind: "generic + singular",
            targetModel: "selected dbt models",
            severity: "warn/fail",
            storeFailures: "true"
          }
        },
        "airflow-dag": {
          label: "Airflow DAG",
          type: "area",
          subtype: "airflow.dag",
          notes: "DAG boundary for task groups and tasks",
          width: 760,
          height: 540,
          details: {
            areaKind: "orchestration",
            dagId: "daily_pipeline",
            schedule: "0 6 * * *",
            catchup: "false",
            maxActiveRuns: "1",
            defaultRetries: "2",
            owner: "data-platform"
          }
        },
        "airflow-task-group": {
          label: "Task Group",
          type: "area",
          subtype: "airflow.task_group",
          notes: "related Airflow tasks",
          width: 480,
          height: 300,
          details: {
            areaKind: "orchestration",
            taskGroupId: "extract_group",
            purpose: "group extract/load tasks",
            triggerRule: "all_success"
          }
        },
        "airflow-task": {
          label: "load_raw_orders",
          type: "orchestrate",
          subtype: "airflow.task",
          notes: "Airflow task/operator",
          width: 300,
          height: 190,
          details: {
            taskId: "load_raw_orders",
            operator: "PythonOperator",
            taskGroup: "extract_group",
            triggerRule: "all_success",
            retries: "2",
            pool: "warehouse_loads",
            sla: "",
            dependsOnPast: "false"
          }
        },
        "airflow-sensor": {
          label: "wait_for_source",
          type: "orchestrate",
          subtype: "airflow.sensor",
          notes: "Airflow sensor for upstream readiness",
          width: 300,
          height: 190,
          details: {
            taskId: "wait_for_source",
            sensorType: "ExternalTaskSensor",
            pokeInterval: "300s",
            timeout: "2h",
            mode: "reschedule",
            triggerRule: "all_success"
          }
        }
      };
      return templates[kind];
    }

    function addSpecialTemplateNode(kind) {
      const template = specialTemplateDefaults(kind);
      if (!template) return null;
      const count = state.nodes.filter(node => node.type !== "area").length;
      return addNode(template.label, template.type, template.notes, 180 + count * 24, 170 + count * 18, {
        width: template.width,
        height: template.height,
        subtype: template.subtype,
        columns: template.columns,
        grain: template.grain,
        primaryKey: template.primaryKey,
        foreignKeys: template.foreignKeys,
        timestamps: template.timestamps,
        tests: template.tests,
        details: template.details
      });
    }

    function nodeWidth(node) {
      if (Number.isFinite(node.width)) return node.width;
      if (node.type === "table") return 320;
      if (node.type === "metric") return 240;
      if (["contract", "quality", "catalog", "orchestrate"].includes(node.type)) return 260;
      return 184;
    }

    function nodeHeight(node) {
      if (Number.isFinite(node.height)) return node.height;
      if (node.type === "area") return 220;
      if (node.type === "table") return 220;
      if (node.type === "metric") return 110;
      if (["contract", "quality", "catalog", "orchestrate"].includes(node.type)) return 130;
      return 82;
    }

    function minNodeWidth(node) {
      if (node.type === "area") return 180;
      if (node.type === "table") return 260;
      if (node.type === "metric") return 220;
      if (["contract", "quality", "catalog", "orchestrate"].includes(node.type)) return 220;
      return 160;
    }

    function minNodeHeight(node) {
      if (node.type === "area") return 140;
      if (node.type === "table") return 180;
      if (node.type === "metric") return 100;
      if (["contract", "quality", "catalog", "orchestrate"].includes(node.type)) return 110;
      return 82;
    }

    function isResizableNode(node) {
      return ["area", "table", "metric", "contract", "quality", "catalog", "orchestrate"].includes(node.type);
    }

    function addEdge(from, to, label = "", kind = "flow") {
      pushHistory("Link");
      persistActiveBoard();
      if (!from || !to || from === to) return null;
      const exists = state.edges.some(edge => edge.from === from && edge.to === to);
      if (exists) return null;
      const inferred = inferSmartEdge(from, to, label, kind);
      const edge = { id: uid("edge"), from, to, label: inferred.label, kind: inferred.kind };
      state.edges.push(edge);
      render();
      save();
      return edge;
    }

    function inferSmartEdge(fromId, toId, label = "", kind = "flow") {
      const from = state.nodes.find(node => node.id === fromId);
      const to = state.nodes.find(node => node.id === toId);
      const explicitKind = kind && kind !== "flow";
      const explicitLabel = Boolean(label);
      const result = {
        kind: edgeKinds.includes(kind) ? kind : "flow",
        label: label || ""
      };
      if (!from || !to || explicitKind || explicitLabel) return result;

      const fromText = `${from.label} ${from.notes} ${from.details?.layer || ""}`.toLowerCase();
      const toText = `${to.label} ${to.notes} ${to.details?.layer || ""}`.toLowerCase();

      if (from.type === "area" && to.type === "area") return { kind: "owns", label: "" };
      if (from.type === "area") {
        if (/airflow|dag/.test(fromText) || from.subtype?.startsWith("airflow")) return { kind: "runs", label: "" };
        if (/dbt|transform/.test(fromText) || from.subtype?.startsWith("dbt")) return { kind: "builds", label: "" };
        if (/test|quality/.test(fromText)) return { kind: "tests", label: "" };
        return { kind: "owns", label: "" };
      }
      if (to.type === "area") {
        if (from.type === "quality") return { kind: "tests", label: "" };
        if (from.type === "monitor") return { kind: "monitors", label: "" };
        if (from.type === "catalog" || from.type === "contract") return { kind: "governs", label: "" };
        if (from.type === "orchestrate") return { kind: "runs", label: "" };
        return { kind: "belongs", label: "" };
      }
      if (from.type === "source" && to.type === "ingest") {
        if (/api|saas/.test(fromText)) return { kind: "api", label: "" };
        if (/s3|csv|file/.test(fromText)) return { kind: "file", label: "" };
        if (/cdc|change/.test(fromText)) return { kind: "cdc", label: "" };
        return { kind: "batch", label: "" };
      }
      if (from.type === "source" && to.type === "contract") return { kind: "flow", label: "publishes" };
      if (from.type === "contract" && (to.type === "ingest" || to.type === "quality")) return { kind: "flow", label: "enforces" };
      if (from.type === "quality" && (to.type === "table" || to.type === "serve")) return { kind: "tests", label: "" };
      if (from.type === "orchestrate" && (to.type === "ingest" || to.type === "transform" || to.type === "table" || to.type === "orchestrate")) return { kind: "runs", label: "" };
      if (from.type === "ingest" && (to.type === "table" || to.type === "store")) {
        return /stream|kinesis|kafka|firehose/.test(`${fromText} ${toText}`) ? { kind: "stream", label: "" } : { kind: "batch", label: "load" };
      }
      if (from.type === "table" && to.type === "table") {
        if (/raw/.test(fromText) && /stg|stag/.test(toText)) return { kind: "batch", label: "dedup/cast" };
        if (/stg|stag/.test(fromText) && /dim|fct|fact/.test(toText)) return { kind: "batch", label: "model" };
        if (isDimTable(from) && isFactTable(to)) return { kind: "flow", label: inferDimensionEdgeLabel(from) };
        if (isFactTable(from) && /mart|agg|summary/.test(toText)) return { kind: "batch", label: "aggregate" };
        return { kind: "batch", label: "model" };
      }
      if (from.type === "table" && to.type === "metric") return { kind: "flow", label: "defines" };
      if ((from.type === "table" || from.type === "metric") && to.type === "catalog") return { kind: "flow", label: "documents" };
      if (from.type === "catalog" && to.type === "serve") return { kind: "flow", label: "governs" };
      if (from.type === "metric" && to.type === "serve") return { kind: "flow", label: "exposes" };
      if (from.type === "monitor" && to.type === "table") return { kind: "monitors", label: "" };
      if (from.type === "transform" && to.type === "table") return { kind: "builds", label: "" };
      if (from.type === "table" && to.type === "serve") return { kind: "flow", label: "serves" };
      return result;
    }

    function selectNode(id) {
      if (state.linkMode) {
        if (!state.pendingLinkFrom) {
          state.pendingLinkFrom = id;
          state.selectedNodeId = id;
          setStatus("Select a target node.");
        } else {
          addEdge(state.pendingLinkFrom, id);
          state.pendingLinkFrom = null;
          setStatus("Link added.");
        }
      } else {
        state.selectedNodeId = id;
        state.selectedEdgeId = null;
      }
      render();
    }

    function deleteSelected() {
      if (!state.selectedNodeId && !state.selectedEdgeId) return;
      pushHistory("Delete");
      persistActiveBoard();
      if (state.selectedNodeId) {
        if (!state.activeAreaId) {
          delete state.boards[state.selectedNodeId];
        }
        state.nodes = state.nodes.filter(node => node.id !== state.selectedNodeId);
        state.edges = state.edges.filter(edge => edge.from !== state.selectedNodeId && edge.to !== state.selectedNodeId);
        state.selectedNodeId = null;
      } else if (state.selectedEdgeId) {
        state.edges = state.edges.filter(edge => edge.id !== state.selectedEdgeId);
        state.selectedEdgeId = null;
      }
      render();
      save();
    }

    function render() {
      persistActiveBoard();
      document.getElementById("boardTitle").value = state.title;
      board.style.width = `${boardSize.width}px`;
      board.style.height = `${boardSize.height}px`;
      board.style.transform = `scale(${state.zoom})`;
      edgesSvg.setAttribute("width", boardSize.width);
      edgesSvg.setAttribute("height", boardSize.height);
      edgesSvg.setAttribute("viewBox", `0 0 ${boardSize.width} ${boardSize.height}`);
      emptyState.style.display = state.nodes.length ? "none" : "grid";

      board.querySelectorAll(".node").forEach(el => el.remove());
      renderEdges();
      state.nodes.filter(node => node.type === "area").forEach(renderNode);
      state.nodes.filter(node => node.type !== "area").forEach(renderNode);
      renderEditor();
      if (savedBoardsDirty) renderSavedBoards();
      renderCustomPatterns();
      renderChecklist();
      renderNudges();
      updateModeUi();
      updateBreadcrumb();
      updateChromeUi();
      updateUndoUi();
      updateStarterStatus();
      scheduleMinimapRender();
      document.getElementById("linkMode").classList.toggle("primary", state.linkMode);
      document.getElementById("linkMode").textContent = state.linkMode ? "Linking" : "Link Mode";
      document.getElementById("resetView").textContent = `${Math.round(state.zoom * 100)}%`;
    }

    function updateChromeUi() {
      const app = document.getElementById("app");
      app.classList.toggle("left-collapsed", state.ui.leftCollapsed);
      app.classList.toggle("right-collapsed", state.ui.rightCollapsed);
      app.classList.toggle("focus-canvas", state.ui.focusCanvas);
      document.getElementById("toggleLeftPanel").textContent = state.ui.leftCollapsed || state.ui.focusCanvas ? "Tools" : "Hide Tools";
      document.getElementById("toggleRightPanel").textContent = state.ui.rightCollapsed || state.ui.focusCanvas ? "Inspector" : "Hide Inspector";
      document.getElementById("focusCanvas").classList.toggle("active", state.ui.focusCanvas);
      document.getElementById("focusCanvas").textContent = state.ui.focusCanvas ? "Exit Focus" : "Focus";
      if (!state.ui.rightCollapsed && !state.ui.focusCanvas) updateExports();
    }

    function updateStarterStatus() {
      const el = document.getElementById("starterStatus");
      if (!el) return;
      const bundle = window.WHITEBOARD_STARTERS || starterBoards || {};
      const count = Object.keys(bundle).length;
      el.textContent = count ? `${count} starter boards loaded.` : "Starter boards not loaded. Refresh this file if sample buttons do nothing.";
    }

    function updateBreadcrumb() {
      const area = state.activeAreaId ? overviewNode(state.activeAreaId) : null;
      document.getElementById("activeScopeLabel").textContent = area ? `Pipeline Overview / ${area.label}` : "Pipeline Overview";
      document.getElementById("goOverview").disabled = !state.activeAreaId;
    }

    function updateModeUi() {
      document.body.classList.toggle("docs-mode", state.mode === "docs");
      document.getElementById("modeInterview").classList.toggle("active", state.mode === "interview");
      document.getElementById("modeDocs").classList.toggle("active", state.mode === "docs");
    }

    function renderChecklist() {
      const container = document.getElementById("interviewChecklist");
      if (!container) return;
      container.innerHTML = checklistItems.map(([key, label]) => `
        <label>
          <input type="checkbox" data-checklist-key="${key}" ${state.checklist[key] ? "checked" : ""}>
          <span>${escapeHtml(label)}</span>
        </label>
      `).join("");
      container.querySelectorAll("[data-checklist-key]").forEach(input => {
        input.addEventListener("change", event => {
          state.checklist[event.target.dataset.checklistKey] = event.target.checked;
          saveUiState();
          updateExports();
        });
      });
    }

    function renderNudges() {
      const container = document.getElementById("designNudges");
      if (!container) return;
      const selector = document.getElementById("coachingMode");
      if (selector) selector.value = state.ui.coachingMode || "quiet";
      const nudges = designNudges();
      if (state.ui.coachingMode === "off") {
        container.innerHTML = '<div class="nudge muted">Coaching is off. Use the selector when you want design prompts again.</div>';
        return;
      }
      if (!nudges.length) {
        container.innerHTML = '<div class="nudge ok">No high-priority nudges right now.</div>';
        return;
      }
      container.innerHTML = nudges.map(text => `<div class="nudge">${escapeHtml(text)}</div>`).join("");
    }

    function activeArea() {
      return state.activeAreaId ? overviewNode(state.activeAreaId) : null;
    }

    function activeAreaKind() {
      return activeArea()?.details?.areaKind || "generic";
    }

    function designNudges() {
      if (state.ui.coachingMode === "off") return [];
      const nudges = rawDesignNudges();
      return state.ui.coachingMode === "full" ? nudges : nudges.slice(0, 3);
    }

    function rawDesignNudges() {
      if (!state.nodes.length) return ["Start with at least one source, one movement step, and one serving or table destination."];
      if (state.activeAreaId) return detailBoardNudges(activeAreaKind());
      const nudges = [];
      const types = new Set(state.nodes.map(node => node.type));
      const hasServe = types.has("serve");
      const hasSource = types.has("source");
      const hasTable = types.has("table");
      const hasMonitor = types.has("monitor") || types.has("quality");
      const hasStreamEdge = state.edges.some(edge => edge.kind === "stream" || edge.kind === "cdc");

      if (!hasSource) nudges.push("No source node yet. Add where the data originates and how it is accessed.");
      if (!types.has("ingest")) nudges.push("No ingestion step yet. Add how data moves from source to storage.");
      if (!hasTable && !types.has("store")) nudges.push("No storage/table layer yet. Add raw, bronze, warehouse, or table destination.");
      if (!hasServe) nudges.push("No serving/consumer layer yet. Add BI, analysts, application, or downstream consumers.");
      if (hasStreamEdge && !hasMonitor) nudges.push("Streaming/CDC edge present but no monitoring node. Consider lag, DLQ/error handling, and replay.");
      if ((types.has("quality") || types.has("catalog") || types.has("contract")) && state.mode !== "docs") nudges.push("Governance cards are present. Switch to Docs mode when you want the richer fields to carry the documentation story.");
      state.nodes
        .filter(node => node.type === "table" && !node.grain)
        .slice(0, 3)
        .forEach(node => nudges.push(`Table ${node.label} has no grain. Add one row per ... before finalizing.`));
      state.nodes
        .filter(node => node.type === "source" && !node.notes)
        .slice(0, 2)
        .forEach(node => nudges.push(`Source ${node.label} has no access notes. Add API, CDC, file export, read replica, or queue.`));
      state.nodes
        .filter(node => node.type === "area" && (!node.details?.areaKind || node.details.areaKind === "generic"))
        .slice(0, 2)
        .forEach(node => nudges.push(`Area ${node.label} has generic area kind. Set source, ingestion, warehouse, serving, or observability for better drilldown nudges.`));
      return nudges;
    }

    function detailBoardNudges(kind) {
      const nodes = state.nodes;
      const tables = nodes.filter(node => node.type === "table");
      const labels = nodes.map(node => `${node.label} ${node.notes} ${node.details?.layer || ""}`.toLowerCase()).join(" ");
      const nudges = [];

      if (kind === "warehouse") {
        if (!/raw/.test(labels)) nudges.push("Warehouse detail has no raw layer yet. Add raw source records or a raw area.");
        if (!/stg|stag/.test(labels)) nudges.push("Warehouse detail has no staging layer yet. Add stg models for rename/cast/dedup.");
        if (!/int|intermediate/.test(labels)) nudges.push("Warehouse detail has no intermediate layer. Add reusable business logic if needed.");
        if (!/mart|gold/.test(labels)) nudges.push("Warehouse detail has no mart/gold layer yet. Add business-facing models.");
        if (!nodes.some(isFactTable)) nudges.push("Warehouse detail has no fact table. Add or mark a fact table.");
        if (!nodes.some(isDimTable)) nudges.push("Warehouse detail has no dimension table. Add dimensions for slicing facts.");
        if (!nodes.some(node => node.type === "metric")) nudges.push("Warehouse detail has no metric card. Add business metric definitions.");
        if (!nodes.some(node => node.type === "monitor" || node.type === "quality")) nudges.push("Warehouse detail has no quality/check card. Add tests, freshness, or publish gates.");
        tables.filter(table => !table.grain || table.grain === "one row per ...").slice(0, 3).forEach(table => nudges.push(`${table.label} needs a clear grain.`));
        tables.filter(table => !table.primaryKey).slice(0, 3).forEach(table => nudges.push(`${table.label} has no primary key.`));
        tables.filter(table => !table.tests).slice(0, 3).forEach(table => nudges.push(`${table.label} has no tests listed.`));
      } else if (kind === "source") {
        if (!tables.length && !nodes.some(node => node.type === "source")) nudges.push("Source detail has no source/table cards. Add source tables, files, APIs, or event streams.");
        nodes.filter(node => node.type === "source" && !node.details?.owner).slice(0, 3).forEach(node => nudges.push(`${node.label} needs a source owner.`));
        nodes.filter(node => node.type === "source" && !node.details?.access).slice(0, 3).forEach(node => nudges.push(`${node.label} needs an access method.`));
        nodes.filter(node => node.type === "source" && !node.details?.volume).slice(0, 3).forEach(node => nudges.push(`${node.label} needs expected volume.`));
        nodes.filter(node => node.type === "source" && !node.details?.freshness).slice(0, 3).forEach(node => nudges.push(`${node.label} needs freshness/latency expectations.`));
        nodes.filter(node => node.type === "source" && !node.details?.schemaDrift).slice(0, 3).forEach(node => nudges.push(`${node.label} needs schema drift notes.`));
        nodes.filter(node => node.type === "source" && !node.details?.sensitivity).slice(0, 3).forEach(node => nudges.push(`${node.label} needs sensitivity/PII classification.`));
        if (!nodes.some(node => node.type === "contract")) nudges.push("Source detail has no data contract. Add one when schema, SLA, or breaking-change policy matters.");
      } else if (kind === "ingestion") {
        if (!nodes.some(node => node.type === "ingest")) nudges.push("Ingestion detail has no ingest step. Add jobs, connectors, streams, or queues.");
        if (!nodes.some(node => node.type === "orchestrate")) nudges.push("Ingestion detail has no orchestration card. Add schedule, sensors, retries, and backfill when the flow is batch-controlled.");
        nodes.filter(node => node.type === "ingest" && !node.details?.schedule).slice(0, 3).forEach(node => nudges.push(`${node.label} needs a schedule or trigger.`));
        nodes.filter(node => node.type === "ingest" && !node.details?.retryPolicy).slice(0, 3).forEach(node => nudges.push(`${node.label} needs retry policy.`));
        nodes.filter(node => node.type === "ingest" && !node.details?.replay).slice(0, 3).forEach(node => nudges.push(`${node.label} needs replay/backfill strategy.`));
        nodes.filter(node => node.type === "ingest" && !node.details?.idempotencyKey).slice(0, 3).forEach(node => nudges.push(`${node.label} needs idempotency key or dedup contract.`));
      } else if (kind === "serving") {
        if (!nodes.some(node => node.type === "serve")) nudges.push("Serving detail has no consumer/dashboard card.");
        if (!nodes.some(node => node.type === "metric")) nudges.push("Serving detail has no metric definitions.");
        nodes.filter(node => node.type === "serve" && !node.details?.audience).slice(0, 3).forEach(node => nudges.push(`${node.label} needs audience/consumer notes.`));
        nodes.filter(node => node.type === "serve" && !node.details?.refreshSla).slice(0, 3).forEach(node => nudges.push(`${node.label} needs refresh SLA.`));
        nodes.filter(node => node.type === "serve" && !node.details?.owner).slice(0, 3).forEach(node => nudges.push(`${node.label} needs dashboard/report owner.`));
        if (!/stale|freshness|sla/.test(labels)) nudges.push("Serving detail should capture stale-data policy or freshness status.");
      } else if (kind === "observability") {
        if (!nodes.some(node => node.type === "monitor" || node.type === "quality")) nudges.push("Observability detail has no monitor or quality-gate cards.");
        nodes.filter(node => node.type === "monitor" && !node.details?.condition).slice(0, 3).forEach(node => nudges.push(`${node.label} needs alert condition.`));
        nodes.filter(node => node.type === "monitor" && !node.details?.severity).slice(0, 3).forEach(node => nudges.push(`${node.label} needs severity.`));
        nodes.filter(node => node.type === "monitor" && !node.details?.action).slice(0, 3).forEach(node => nudges.push(`${node.label} needs response action.`));
        nodes.filter(node => node.type === "monitor" && !node.details?.channel).slice(0, 3).forEach(node => nudges.push(`${node.label} needs notification channel.`));
        nodes.filter(node => node.type === "quality" && !node.details?.gate).slice(0, 3).forEach(node => nudges.push(`${node.label} needs a gate policy, such as warn, block, or publish with label.`));
      } else {
        if (!nodes.some(node => node.type === "table" || node.type === "source" || node.type === "serve")) nudges.push("Detail board is sparse. Add the internal entities this area owns.");
      }

      return nudges;
    }

    function renderNode(node) {
      const el = document.createElement("div");
      el.className = `node ${node.type || "store"}${node.id === state.selectedNodeId ? " selected" : ""}`;
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.style.width = `${nodeWidth(node)}px`;
      if (isResizableNode(node)) el.style.height = `${nodeHeight(node)}px`;
      el.dataset.id = node.id;
      const body = node.type === "table" ? renderSchemaBody(node) : renderNodeBody(node);
      el.innerHTML = `
        <div class="node-head">
          <div class="node-title">${escapeHtml(node.label)}</div>
          <div class="node-type">${escapeHtml(nodeKindLabel(node))}</div>
        </div>
        <div class="node-body">${body}</div>
        <div class="connect-handle" title="Drag to connect"></div>
        ${isResizableNode(node) ? '<div class="resize-handle" title="Resize"></div>' : ""}
      `;
      const connectHandle = el.querySelector(".connect-handle");
      if (connectHandle) {
        connectHandle.addEventListener("mousedown", event => {
          event.preventDefault();
          event.stopPropagation();
          state.selectedNodeId = node.id;
          state.selectedEdgeId = null;
          connectDrag = { from: node.id };
          render();
        });
      }
      const handle = el.querySelector(".resize-handle");
      if (handle) {
        handle.addEventListener("mousedown", event => {
          event.preventDefault();
          event.stopPropagation();
          state.selectedNodeId = node.id;
          state.selectedEdgeId = null;
          resize = {
            id: node.id,
            startX: event.clientX,
            startY: event.clientY,
            width: nodeWidth(node),
            height: nodeHeight(node)
          };
          render();
        });
      }
      el.addEventListener("mousedown", event => {
        if (event.button !== 0) return;
        if (event.target.closest(".resize-handle")) return;
        if (event.target.closest(".connect-handle")) return;
        selectNode(node.id);
        drag = {
          id: node.id,
          startX: event.clientX,
          startY: event.clientY,
          nodeX: node.x,
          nodeY: node.y,
          contained: node.type === "area" ? containedNodes(node).map(item => ({ id: item.id, x: item.x, y: item.y })) : []
        };
      });
      if (node.type === "area" && !state.activeAreaId) {
        el.addEventListener("dblclick", event => {
          event.preventDefault();
          event.stopPropagation();
          enterArea(node.id);
        });
      }
      board.appendChild(el);
    }

    function nodeKindLabel(node) {
      const type = node.type || "store";
      if (!node.subtype) return type;
      return `${type}:${node.subtype.split(".").pop()}`;
    }

    function renderNodeBody(node) {
      const summary = node.notes ? `<div class="node-summary">${escapeHtml(node.notes)}</div>` : "";
      if (node.type === "area" && !state.activeAreaId) {
        return `${summary}${renderAreaRollup(node)}`;
      }
      return `${summary}${renderBadges(node)}${renderDetails(node)}${renderSpecialBody(node)}`;
    }

    function areaStats(areaId) {
      const detail = state.boards[areaId] || { nodes: [], edges: [] };
      const nodes = detail.nodes || [];
      return {
        nodes: nodes.filter(node => node.type !== "area").length,
        tables: nodes.filter(node => node.type === "table").length,
        metrics: nodes.filter(node => node.type === "metric").length,
        contracts: nodes.filter(node => node.type === "contract").length,
        orchestration: nodes.filter(node => node.type === "orchestrate").length,
        catalogs: nodes.filter(node => node.type === "catalog").length,
        monitors: nodes.filter(node => node.type === "monitor" || node.type === "quality").length,
        edges: (detail.edges || []).length
      };
    }

    function renderAreaRollup(area) {
      const stats = areaStats(area.id);
      if (!stats.nodes && !stats.edges) {
        return '<div class="area-rollup"><span>empty detail</span><span>dbl-click to open</span></div>';
      }
      return `
        <div class="area-rollup">
          <span>${stats.nodes} nodes</span>
          <span>${stats.edges} links</span>
          <span>${stats.tables} tables</span>
          <span>${stats.metrics} metrics</span>
          ${stats.contracts ? `<span>${stats.contracts} contracts</span>` : ""}
          ${stats.orchestration ? `<span>${stats.orchestration} DAGs</span>` : ""}
          ${stats.catalogs ? `<span>${stats.catalogs} catalog</span>` : ""}
          <span>${stats.monitors} checks</span>
          <span>dbl-click open</span>
        </div>
      `;
    }

    function syncAllPromotedOverviewNodes() {
      persistActiveBoard();
      Object.keys(state.boards)
        .filter(key => key !== "__overview__")
        .forEach(syncPromotedOverviewNodesForArea);
    }

    function syncPromotedOverviewNodes() {
      if (!state.activeAreaId) return;
      persistActiveBoard();
      syncPromotedOverviewNodesForArea(state.activeAreaId);
    }

    function syncPromotedOverviewNodesForArea(areaId) {
      const overview = overviewBoard();
      const area = overview.nodes.find(node => node.id === areaId && node.type === "area");
      const detail = state.boards[areaId];
      if (!area || !detail) return;

      const promoted = (detail.nodes || []).filter(node => node.details?.promotedToOverview);
      const promotedIds = new Set(promoted.map(node => node.id));
      overview.nodes = overview.nodes.filter(node => node.details?.promotedFromArea !== areaId || promotedIds.has(node.details?.promotedFromNode));

      promoted.forEach((detailNode, index) => {
        const existing = overview.nodes.find(node => node.details?.promotedFromArea === areaId && node.details?.promotedFromNode === detailNode.id);
        const summaryNode = existing || {
          id: `promo_${areaId}_${detailNode.id}`,
          x: area.x + 35 + (index % 2) * 210,
          y: area.y + 95 + Math.floor(index / 2) * 120,
          width: detailNode.type === "metric" ? 220 : 190,
          height: detailNode.type === "table" ? 120 : undefined
        };
        summaryNode.label = detailNode.label;
        summaryNode.type = detailNode.type;
        summaryNode.notes = detailNode.notes || rollupNote(detailNode);
        summaryNode.columns = detailNode.type === "table" ? "" : detailNode.columns || "";
        summaryNode.grain = detailNode.grain || "";
        summaryNode.primaryKey = detailNode.primaryKey || "";
        summaryNode.foreignKeys = detailNode.foreignKeys || "";
        summaryNode.timestamps = detailNode.timestamps || "";
        summaryNode.tests = detailNode.tests || "";
        summaryNode.details = {
          ...normalizeDetails(detailNode.type, detailNode.details),
          promotedToOverview: true,
          promotedFromArea: areaId,
          promotedFromNode: detailNode.id
        };
        if (!existing) overview.nodes.push(summaryNode);
      });

      if (!state.activeAreaId) {
        state.nodes = overview.nodes;
        state.edges = overview.edges;
      }
    }

    function rollupNote(node) {
      if (node.type === "table") return node.grain || "promoted table";
      if (node.type === "metric") return node.details?.definition || "promoted metric";
      return "promoted from detail board";
    }

    function containedNodes(area) {
      return state.nodes.filter(node => {
        if (node.id === area.id) return false;
        const centerX = node.x + nodeWidth(node) / 2;
        const centerY = node.y + nodeHeight(node) / 2;
        return centerX >= area.x && centerX <= area.x + nodeWidth(area) && centerY >= area.y && centerY <= area.y + nodeHeight(area);
      });
    }

    function renderSchemaBody(node) {
      const notes = node.notes ? `<div class="node-summary">${escapeHtml(node.notes)}</div>` : "";
      const meta = [
        ["grain", node.grain],
        ["pk", node.primaryKey],
        ["fk", node.foreignKeys],
        ["time", node.timestamps],
        ["tests", node.tests]
      ]
        .filter(([, value]) => value)
        .map(([label, value]) => `<li><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></li>`)
        .join("");
      const columns = parseColumns(node.columns || "")
        .map(column => `<li><span>${escapeHtml(column.name)}</span><span>${escapeHtml(column.type)}</span></li>`)
        .join("");
      const metaList = meta ? `<ul class="schema-list">${meta}</ul>` : "";
      const columnList = columns ? `<ul class="schema-list">${columns}</ul>` : "";
      return `${notes}${renderBadges(node)}${metaList}${renderDetails(node)}${columnList}`;
    }

    function renderBadges(node) {
      const details = normalizeDetails(node.type, node.details);
      const candidates = [
        ["kind", details.subtype || node.subtype],
        ["layer", details.layer || details.areaKind],
        ["mat", details.materialization],
        ["trig", details.triggerRule],
        ["fresh", details.freshness || details.sla || details.refreshSla],
        ["owner", details.owner],
        ["vol", details.volume],
        ["sens", details.sensitivity || details.classification],
        ["sev", details.severity],
        ["gate", details.gate],
        ["sched", details.schedule],
        ["policy", details.schemaPolicy || details.accessPolicy]
      ]
        .filter(([, value]) => value)
        .slice(0, state.mode === "docs" ? 6 : 3);
      if (!candidates.length) return "";
      return `<div class="node-badges">${candidates.map(([label, value]) => `<span class="badge ${badgeClass(label, value)}"><strong>${escapeHtml(label)}</strong>${escapeHtml(value)}</span>`).join("")}</div>`;
    }

    function badgeClass(label, value) {
      const text = `${label} ${value}`.toLowerCase();
      if (/fail|block|critical|pii|sensitive|breaking/.test(text)) return "badge-risk";
      if (/warn|stale|medium|review/.test(text)) return "badge-warn";
      if (/gold|mart|semantic|serve/.test(text)) return "badge-serve";
      if (/raw|bronze|landing/.test(text)) return "badge-raw";
      if (/stg|silver|clean/.test(text)) return "badge-clean";
      return "badge-neutral";
    }

    function renderSpecialBody(node) {
      const details = normalizeDetails(node.type, node.details);
      if (node.subtype === "dbt.model" && (details.materialization || details.uniqueKey || details.watermark)) {
        return `<div class="mini-fact"><strong>mat</strong><span>${escapeHtml(details.materialization || "model")}</span><strong>key</strong><span>${escapeHtml(details.uniqueKey || node.primaryKey || "define")}</span></div>`;
      }
      if (node.subtype === "dbt.snapshot" && (details.strategy || details.updatedAt || details.checkCols)) {
        return `<div class="mini-fact"><strong>strategy</strong><span>${escapeHtml(details.strategy || "snapshot")}</span><strong>key</strong><span>${escapeHtml(details.uniqueKey || node.primaryKey || "define")}</span></div>`;
      }
      if (node.subtype === "dbt.test" && (details.testKind || details.targetModel || details.severity)) {
        return `<div class="mini-fact"><strong>tests</strong><span>${escapeHtml(details.testKind || details.checks || "dbt tests")}</span><strong>target</strong><span>${escapeHtml(details.targetModel || details.targetScope || "selected models")}</span></div>`;
      }
      if (node.subtype === "dbt.metric" && (details.metricName || details.measure || details.timeGrain)) {
        return `<div class="mini-fact"><strong>measure</strong><span>${escapeHtml(details.measure || details.numerator || "define")}</span><strong>grain</strong><span>${escapeHtml(details.timeGrain || "define")}</span></div>`;
      }
      if (node.subtype === "airflow.dag" && (details.dagId || details.schedule || details.maxActiveRuns)) {
        return `<div class="mini-fact"><strong>dag</strong><span>${escapeHtml(details.dagId || node.label)}</span><strong>schedule</strong><span>${escapeHtml(details.schedule || "define")}</span></div>`;
      }
      if ((node.subtype === "airflow.task" || node.subtype === "airflow.sensor") && (details.taskId || details.operator || details.sensorType)) {
        return `<div class="mini-fact"><strong>task</strong><span>${escapeHtml(details.taskId || node.label)}</span><strong>operator</strong><span>${escapeHtml(details.operator || details.sensorType || "define")}</span></div>`;
      }
      if (node.type === "quality" && (details.checks || details.targetScope)) {
        return `<div class="mini-fact"><strong>checks</strong><span>${escapeHtml(details.checks || "quality checks")}</span><strong>scope</strong><span>${escapeHtml(details.targetScope || "selected models")}</span></div>`;
      }
      if (node.type === "contract" && (details.producer || details.consumer || details.changePolicy)) {
        return `<div class="mini-fact"><strong>producer</strong><span>${escapeHtml(details.producer || "source owner")}</span><strong>consumer</strong><span>${escapeHtml(details.consumer || "data platform")}</span></div>`;
      }
      if (node.type === "orchestrate" && (details.schedule || details.dependencies || details.backfill)) {
        return `<div class="mini-fact"><strong>schedule</strong><span>${escapeHtml(details.schedule || "triggered")}</span><strong>backfill</strong><span>${escapeHtml(details.backfill || "defined per source")}</span></div>`;
      }
      if (node.type === "catalog" && (details.coverage || details.lineage || details.accessPolicy)) {
        return `<div class="mini-fact"><strong>coverage</strong><span>${escapeHtml(details.coverage || "documented assets")}</span><strong>lineage</strong><span>${escapeHtml(details.lineage || "captured")}</span></div>`;
      }
      return "";
    }

    function renderDetails(node) {
      const details = normalizeDetails(node.type, node.details);
      const fields = detailFieldsForNode(node);
      const rows = fields
        .filter(([key]) => details[key])
        .slice(0, state.mode === "docs" ? 8 : 5)
        .map(([key, label]) => `<div class="meta-row"><span>${escapeHtml(shortLabel(label))}</span><span>${escapeHtml(details[key])}</span></div>`)
        .join("");
      return rows ? `<div class="doc-meta">${rows}</div>` : "";
    }

    function detailFieldsForNode(node) {
      const seen = new Set();
      return [...(detailFields[node.type] || []), ...(subtypeDetailFields[node.subtype] || [])]
        .filter(([key]) => {
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
    }

    function shortLabel(label) {
      return label
        .replace("Access method", "access")
        .replace("Schema drift", "drift")
        .replace("Retry policy", "retry")
        .replace("Replay strategy", "replay")
        .replace("Idempotency key", "id key")
        .replace("Load pattern", "load")
        .replace("Refresh SLA", "sla")
        .toLowerCase();
    }

    function parseColumns(text) {
      return String(text || "")
        .split(/\n+/)
        .map(line => line.trim())
        .filter(Boolean)
        .map(line => {
          const parts = line.split(/\s+/);
          return {
            name: parts.shift() || "",
            type: parts.join(" ") || ""
          };
        });
    }

    function renderEdges() {
      const defs = edgesSvg.querySelector("defs");
      edgesSvg.innerHTML = "";
      edgesSvg.appendChild(defs);

      state.edges.forEach(edge => {
        const from = state.nodes.find(node => node.id === edge.from);
        const to = state.nodes.find(node => node.id === edge.to);
        if (!from || !to) return;

        const fromX = from.x + nodeWidth(from);
        const fromY = from.y + nodeHeight(from) / 2;
        const toX = to.x;
        const toY = to.y + nodeHeight(to) / 2;
        const curve = Math.max(70, Math.abs(toX - fromX) / 2);
        const d = `M ${fromX} ${fromY} C ${fromX + curve} ${fromY}, ${toX - curve} ${toY}, ${toX} ${toY}`;

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", d);
        const kind = edgeKinds.includes(edge.kind) ? edge.kind : "flow";
        path.setAttribute("class", `edge-path ${kind}${edge.id === state.selectedEdgeId ? " selected" : ""}`);
        path.style.pointerEvents = "stroke";
        path.addEventListener("click", () => {
          state.selectedEdgeId = edge.id;
          state.selectedNodeId = null;
          render();
        });
        edgesSvg.appendChild(path);

        const displayLabel = edge.label || (kind !== "flow" ? kind : "");
        if (displayLabel) {
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("x", (fromX + toX) / 2);
          text.setAttribute("y", (fromY + toY) / 2 - 8);
          text.setAttribute("class", "edge-label");
          text.textContent = displayLabel;
          edgesSvg.appendChild(text);
        }
      });
    }

    function renderMinimap() {
      minimapFrame = null;
      const svg = document.getElementById("minimapSvg");
      const stats = document.getElementById("minimapStats");
      if (!svg || !stats) return;
      svg.setAttribute("viewBox", `0 0 ${boardSize.width} ${boardSize.height}`);
      const areaRects = state.nodes
        .filter(node => node.type === "area")
        .map(node => `<rect class="minimap-area" x="${node.x}" y="${node.y}" width="${nodeWidth(node)}" height="${nodeHeight(node)}"></rect>`)
        .join("");
      const nodeRects = state.nodes
        .filter(node => node.type !== "area")
        .map(node => `<rect class="minimap-node" x="${node.x}" y="${node.y}" width="${nodeWidth(node)}" height="${nodeHeight(node)}" rx="18"></rect>`)
        .join("");
      const viewport = {
        x: canvas.scrollLeft / state.zoom,
        y: canvas.scrollTop / state.zoom,
        width: canvas.clientWidth / state.zoom,
        height: canvas.clientHeight / state.zoom
      };
      const viewportRect = `<rect class="minimap-viewport" x="${viewport.x}" y="${viewport.y}" width="${viewport.width}" height="${viewport.height}" rx="18"></rect>`;
      svg.innerHTML = `${areaRects}${nodeRects}${viewportRect}`;
      const cards = state.nodes.filter(node => node.type !== "area").length;
      const areas = state.nodes.filter(node => node.type === "area").length;
      stats.textContent = `${cards} cards / ${areas} areas`;
    }

    function scheduleMinimapRender() {
      if (minimapFrame) return;
      minimapFrame = window.requestAnimationFrame(renderMinimap);
    }

    function centerCanvasOn(boardX, boardY) {
      canvas.scrollLeft = Math.max(0, boardX * state.zoom - canvas.clientWidth / 2);
      canvas.scrollTop = Math.max(0, boardY * state.zoom - canvas.clientHeight / 2);
      scheduleMinimapRender();
    }

    function boardBounds(nodes = state.nodes) {
      const visible = nodes.filter(Boolean);
      if (!visible.length) {
        return { x: 0, y: 0, width: boardSize.width, height: boardSize.height };
      }
      const left = Math.min(...visible.map(node => node.x));
      const top = Math.min(...visible.map(node => node.y));
      const right = Math.max(...visible.map(node => node.x + nodeWidth(node)));
      const bottom = Math.max(...visible.map(node => node.y + nodeHeight(node)));
      return {
        x: Math.max(0, left - 80),
        y: Math.max(0, top - 80),
        width: Math.min(boardSize.width, right - left + 160),
        height: Math.min(boardSize.height, bottom - top + 160)
      };
    }

    function fitBounds(bounds) {
      const zoomX = (canvas.clientWidth - 80) / Math.max(bounds.width, 1);
      const zoomY = (canvas.clientHeight - 80) / Math.max(bounds.height, 1);
      state.zoom = Math.min(1.4, Math.max(0.22, Math.min(zoomX, zoomY)));
      render();
      canvas.scrollLeft = Math.max(0, bounds.x * state.zoom - 40);
      canvas.scrollTop = Math.max(0, bounds.y * state.zoom - 40);
      scheduleMinimapRender();
    }

    function fitBoard() {
      fitBounds(boardBounds(state.nodes));
      setStatus("Fit board to visible canvas.");
    }

    function fitSelected() {
      const selected = state.nodes.find(node => node.id === state.selectedNodeId);
      if (!selected) {
        fitBoard();
        return;
      }
      fitBounds(boardBounds([selected]));
      setStatus("Fit selected card.");
    }

    function renderEditor() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);

      if (node) {
        nodeEditor.innerHTML = `
          <label class="stack">Label<input id="editLabel" value="${escapeAttr(node.label)}"></label>
          <label class="stack">Type
            <select id="editType">
              ${nodeTypes.map(type => `<option value="${type}" ${node.type === type ? "selected" : ""}>${type}</option>`).join("")}
            </select>
          </label>
          <label class="stack">Subtype
            <select id="editSubtype">
              ${subtypeOptions.map(subtype => `<option value="${subtype}" ${node.subtype === subtype ? "selected" : ""}>${subtype || "none"}</option>`).join("")}
            </select>
          </label>
          <label class="stack">Notes<textarea id="editNotes">${escapeHtml(node.notes || "")}</textarea></label>
          <div class="object-actions">
            <button data-object-action="duplicate">Duplicate</button>
            <button data-object-action="copy-json">Copy JSON</button>
            <button data-object-action="copy-quick-add">Copy Quick Add</button>
            <button data-object-action="copy-component-json">Copy Component</button>
          </div>
          ${node.type === "table" ? `<label class="stack">Grain<input id="editGrain" value="${escapeAttr(node.grain || "")}"></label>` : ""}
          ${node.type === "table" ? `<label class="stack">Primary key<input id="editPrimaryKey" value="${escapeAttr(node.primaryKey || "")}"></label>` : ""}
          ${node.type === "table" ? `<label class="stack">Foreign keys<input id="editForeignKeys" value="${escapeAttr(node.foreignKeys || "")}"></label>` : ""}
          ${node.type === "table" ? `<label class="stack">Timestamps<input id="editTimestamps" value="${escapeAttr(node.timestamps || "")}"></label>` : ""}
          ${node.type === "table" ? `<label class="stack">dbt tests<textarea id="editTests">${escapeHtml(node.tests || "")}</textarea></label>` : ""}
          ${node.type === "table" ? `<label class="stack">Columns<textarea id="editColumns" placeholder="event_id string&#10;user_id string&#10;event_ts timestamp">${escapeHtml(node.columns || "")}</textarea></label>` : ""}
          ${node.type === "table" ? `<div class="preset-row"><button data-size-preset="compact">Compact</button><button data-size-preset="wide">Wide</button><button data-size-preset="tall">Tall</button></div>` : ""}
          ${node.type === "table" ? `<div class="preset-row"><button data-table-action="add-dim">Add Dim</button><button data-table-action="snap-star">Snap Star</button><button data-table-action="mark-fact">Mark Fact</button></div>` : ""}
          ${node.type === "area" && !state.activeAreaId ? renderAreaSummaryEditor(node) : ""}
          ${renderDetailsEditor(node)}
          ${isResizableNode(node) ? `<div class="row"><label class="stack grow">Width<input id="editWidth" type="number" min="${minNodeWidth(node)}" value="${nodeWidth(node)}"></label><label class="stack grow">Height<input id="editHeight" type="number" min="${minNodeHeight(node)}" value="${nodeHeight(node)}"></label></div>` : ""}
          <p class="hint">Selected node id: <span class="kbd">${node.id}</span></p>
        `;
        document.getElementById("editLabel").addEventListener("input", event => {
          node.label = event.target.value;
          updateNodeDom(node);
          updateExports();
          save();
        });
        document.getElementById("editType").addEventListener("change", event => {
          node.type = event.target.value;
          node.details = normalizeDetails(node.type, node.details);
          if (node.type === "table") {
            const tableMeta = defaultTableMeta(node.label);
            if (!node.columns) node.columns = defaultColumns(node.label);
            if (!node.grain) node.grain = tableMeta.grain;
            if (!node.primaryKey) node.primaryKey = tableMeta.primaryKey;
            if (!node.foreignKeys) node.foreignKeys = tableMeta.foreignKeys;
            if (!node.timestamps) node.timestamps = tableMeta.timestamps;
            if (!node.tests) node.tests = tableMeta.tests;
          }
          if (node.type === "area") {
            node.width = node.width || 320;
            node.height = node.height || 260;
          }
          if (node.type === "metric") {
            node.width = node.width || 280;
            node.height = node.height || 170;
          }
          if (["contract", "quality", "catalog", "orchestrate"].includes(node.type)) {
            node.width = node.width || 300;
            node.height = node.height || 190;
          }
          render();
          save();
        });
        document.getElementById("editSubtype").addEventListener("change", event => {
          node.subtype = event.target.value;
          node.details = normalizeDetails(node.type, {
            ...node.details,
            subtype: node.subtype
          });
          applySubtypeDefaults(node);
          render();
          save();
        });
        document.getElementById("editNotes").addEventListener("input", event => {
          node.notes = event.target.value;
          updateNodeDom(node);
          updateExports();
          save();
        });
        const columnsInput = document.getElementById("editColumns");
        if (columnsInput) {
          columnsInput.addEventListener("input", event => {
            node.columns = event.target.value;
            updateNodeDom(node);
            updateExports();
            save();
          });
        }
        [
          ["editGrain", "grain"],
          ["editPrimaryKey", "primaryKey"],
          ["editForeignKeys", "foreignKeys"],
          ["editTimestamps", "timestamps"],
          ["editTests", "tests"]
        ].forEach(([inputId, field]) => {
          const input = document.getElementById(inputId);
          if (!input) return;
          input.addEventListener("input", event => {
            node[field] = event.target.value;
            updateNodeDom(node);
            updateExports();
            save();
          });
        });
        const widthInput = document.getElementById("editWidth");
        if (widthInput) {
          widthInput.addEventListener("input", event => {
            node.width = Math.max(minNodeWidth(node), Number(event.target.value) || minNodeWidth(node));
            updateNodeDom(node);
            renderEdges();
            updateExports();
            save();
          });
        }
        const heightInput = document.getElementById("editHeight");
        if (heightInput) {
          heightInput.addEventListener("input", event => {
            node.height = Math.max(minNodeHeight(node), Number(event.target.value) || minNodeHeight(node));
            updateNodeDom(node);
            renderEdges();
            updateExports();
            save();
          });
        }
        nodeEditor.querySelectorAll("[data-size-preset]").forEach(button => {
          button.addEventListener("click", () => {
            const preset = button.dataset.sizePreset;
            if (preset === "compact") {
              node.width = 320;
              node.height = 220;
            } else if (preset === "wide") {
              node.width = 460;
              node.height = 260;
            } else if (preset === "tall") {
              node.width = 380;
              node.height = 420;
            }
            render();
            save();
          });
        });
        nodeEditor.querySelectorAll("[data-detail-key]").forEach(input => {
          input.addEventListener("input", event => {
            node.details = normalizeDetails(node.type, node.details);
            node.details[event.target.dataset.detailKey] = event.target.value;
            updateNodeDom(node);
            updateExports();
            save();
          });
          input.addEventListener("change", event => {
            node.details = normalizeDetails(node.type, node.details);
            node.details[event.target.dataset.detailKey] = event.target.value;
            updateNodeDom(node);
            updateExports();
            save();
          });
        });
        const promotedInput = document.getElementById("editPromotedToOverview");
        if (promotedInput) {
          promotedInput.addEventListener("change", event => {
            node.details = normalizeDetails(node.type, node.details);
            node.details.promotedToOverview = event.target.checked;
            syncPromotedOverviewNodes();
            render();
            save();
          });
        }
        nodeEditor.querySelectorAll("[data-table-action]").forEach(button => {
          button.addEventListener("click", () => {
            if (button.dataset.tableAction === "add-dim") addDimensionToSelectedFact();
            if (button.dataset.tableAction === "snap-star") layoutStarModel();
            if (button.dataset.tableAction === "mark-fact") markSelectedTableAsFact();
          });
        });
        nodeEditor.querySelectorAll("[data-object-action]").forEach(button => {
          button.addEventListener("click", () => {
            if (button.dataset.objectAction === "duplicate") duplicateSelected();
            if (button.dataset.objectAction === "copy-json") copySelectedJson();
            if (button.dataset.objectAction === "copy-quick-add") copySelectedQuickAdd();
            if (button.dataset.objectAction === "copy-component-json") copySelectedComponentJson();
          });
        });
        const openAreaButton = document.getElementById("openAreaBoard");
        if (openAreaButton) {
          openAreaButton.addEventListener("click", () => enterArea(node.id));
        }
        return;
      }

      if (edge) {
        nodeEditor.innerHTML = `
          <label class="stack">Edge type
            <select id="editEdgeKind">
              ${edgeKinds.map(kind => `<option value="${kind}" ${edge.kind === kind ? "selected" : ""}>${kind}</option>`).join("")}
            </select>
          </label>
          <label class="stack">Edge label<input id="editEdgeLabel" value="${escapeAttr(edge.label || "")}"></label>
          <div class="object-actions">
            <button data-edge-action="duplicate">Duplicate</button>
            <button data-edge-action="copy-json">Copy JSON</button>
            <button data-edge-action="copy-quick-add">Copy Quick Add</button>
          </div>
          <p class="hint">Selected edge id: <span class="kbd">${edge.id}</span></p>
        `;
        document.getElementById("editEdgeKind").addEventListener("change", event => {
          edge.kind = event.target.value;
          renderEdges();
          updateExports();
          save();
        });
        document.getElementById("editEdgeLabel").addEventListener("input", event => {
          edge.label = event.target.value;
          renderEdges();
          updateExports();
          save();
        });
        nodeEditor.querySelectorAll("[data-edge-action]").forEach(button => {
          button.addEventListener("click", () => {
            if (button.dataset.edgeAction === "duplicate") duplicateSelected();
            if (button.dataset.edgeAction === "copy-json") copySelectedJson();
            if (button.dataset.edgeAction === "copy-quick-add") copySelectedQuickAdd();
          });
        });
        return;
      }

      nodeEditor.innerHTML = '<p class="hint">Select a node to edit its label, type, and notes.</p>';
    }

    function renderAreaSummaryEditor(area) {
      const stats = areaStats(area.id);
      return `
        <div class="summary-panel">
          <div class="summary-row"><span>Detail nodes</span><strong>${stats.nodes}</strong></div>
          <div class="summary-row"><span>Tables</span><strong>${stats.tables}</strong></div>
          <div class="summary-row"><span>Metrics</span><strong>${stats.metrics}</strong></div>
          <div class="summary-row"><span>Contracts</span><strong>${stats.contracts}</strong></div>
          <div class="summary-row"><span>DAGs</span><strong>${stats.orchestration}</strong></div>
          <div class="summary-row"><span>Catalog</span><strong>${stats.catalogs}</strong></div>
          <div class="summary-row"><span>Checks</span><strong>${stats.monitors}</strong></div>
          <div class="summary-row"><span>Links</span><strong>${stats.edges}</strong></div>
          <button id="openAreaBoard">Open Detail Board</button>
        </div>
      `;
    }

    function renderDetailsEditor(node) {
      const fields = detailFieldsForNode(node);
      const promotion = state.activeAreaId && node.type !== "area" ? `
        <label class="checklist">
          <span>
            <input type="checkbox" id="editPromotedToOverview" ${node.details?.promotedToOverview ? "checked" : ""}>
            Promote to overview
          </span>
        </label>
      ` : "";
      if (!fields.length && !promotion) return "";
      const details = normalizeDetails(node.type, node.details);
      return `
        <div class="stack">
          <p class="panel-title">Documentation Fields</p>
          ${fields.map(([key, label]) => renderDetailInput(key, label, details[key] || "")).join("")}
          ${promotion}
        </div>
      `;
    }

    function renderDetailInput(key, label, value) {
      if (key === "areaKind") {
        const options = areaKinds;
        return `
          <label class="stack">${escapeHtml(label)}
            <select data-detail-key="${key}">
              ${options.map(option => `<option value="${option}" ${value === option ? "selected" : ""}>${option}</option>`).join("")}
            </select>
          </label>
        `;
      }
      return `<label class="stack">${escapeHtml(label)}<input data-detail-key="${key}" value="${escapeAttr(value)}"></label>`;
    }

    function applySubtypeDefaults(node) {
      const templateBySubtype = {
        "dbt.project": "dbt-project",
        "dbt.model": "dbt-model",
        "dbt.snapshot": "dbt-snapshot",
        "dbt.metric": "dbt-metric",
        "dbt.test": "dbt-tests",
        "airflow.dag": "airflow-dag",
        "airflow.task_group": "airflow-task-group",
        "airflow.task": "airflow-task",
        "airflow.sensor": "airflow-sensor"
      };
      const template = specialTemplateDefaults(templateBySubtype[node.subtype]);
      if (!template) return;
      node.details = normalizeDetails(node.type, { ...template.details, ...node.details, subtype: node.subtype });
      if (template.type === node.type) {
        if (!node.notes) node.notes = template.notes || "";
        if (!node.width && template.width) node.width = template.width;
        if (!node.height && template.height) node.height = template.height;
        if (node.type === "table") {
          if (!node.grain && template.grain) node.grain = template.grain;
          if (!node.primaryKey && template.primaryKey) node.primaryKey = template.primaryKey;
          if (!node.timestamps && template.timestamps) node.timestamps = template.timestamps;
          if (!node.tests && template.tests) node.tests = template.tests;
          if (!node.columns && template.columns) node.columns = template.columns;
        }
      }
    }

    function updateNodeDom(node) {
      const el = board.querySelector(`[data-id="${node.id}"]`);
      if (!el) return;
      el.className = `node ${node.type || "store"}${node.id === state.selectedNodeId ? " selected" : ""}`;
      el.style.width = `${nodeWidth(node)}px`;
      if (isResizableNode(node)) {
        el.style.height = `${nodeHeight(node)}px`;
      } else {
        el.style.height = "";
      }
      const title = el.querySelector(".node-title");
      const type = el.querySelector(".node-type");
      const body = el.querySelector(".node-body");
      if (title) title.textContent = node.label;
      if (type) type.textContent = nodeKindLabel(node);
      if (body) {
        if (node.type === "table") {
          body.innerHTML = renderSchemaBody(node);
        } else {
          body.innerHTML = renderNodeBody(node);
        }
      }
    }

    function updateExports() {
      if (state.exportMode === "json") {
        exportText.value = toBoardJson();
      } else if (state.exportMode === "debrief") {
        exportText.value = toDebriefMarkdown();
      } else if (state.exportMode === "docs") {
        exportText.value = toDocumentationMarkdown();
      } else {
        exportText.value = toMermaid();
      }
    }

    function toDebriefMarkdown() {
      const nodes = state.nodes.filter(node => node.type !== "area");
      const areas = state.nodes.filter(node => node.type === "area");
      const tables = state.nodes.filter(node => node.type === "table");
      const lines = [
        `# ${state.title || "System Design Whiteboard"}`,
        "",
        "## Diagram",
        "",
        "```mermaid",
        toMermaid(),
        "```",
        "",
        "## Board Areas",
        "",
        areas.length ? "| Area | Notes |" : "_No area boxes captured._",
        areas.length ? "|---|---|" : "",
        ...areas.map(node => `| ${mdCell(node.label)} | ${mdCell(node.notes)} |`),
        "",
        "## Design Nodes",
        "",
        nodes.length ? "| Node | Type | Notes |" : "_No nodes captured._",
        nodes.length ? "|---|---|---|" : "",
        ...nodes.map(node => `| ${mdCell(node.label)} | ${mdCell(node.type)} | ${mdCell(node.notes)} |`),
        "",
        "## Edges",
        "",
        state.edges.length ? "| From | Type | To | Label |" : "_No edges captured._",
        state.edges.length ? "|---|---|---|---|" : "",
        ...state.edges.map(edge => {
          const from = state.nodes.find(node => node.id === edge.from);
          const to = state.nodes.find(node => node.id === edge.to);
          return `| ${mdCell(from?.label || edge.from)} | ${mdCell(edge.kind || "flow")} | ${mdCell(to?.label || edge.to)} | ${mdCell(edge.label || "")} |`;
        }),
        "",
        "## Table Schemas",
        ""
      ];

      if (!tables.length) {
        lines.push("_No table cards captured._", "");
      } else {
        tables.forEach(table => {
          lines.push(`### ${table.label}`, "");
          lines.push(`- Grain: ${table.grain || ""}`);
          lines.push(`- Primary key: ${table.primaryKey || ""}`);
          lines.push(`- Foreign keys: ${table.foreignKeys || ""}`);
          lines.push(`- Timestamps: ${table.timestamps || ""}`);
          lines.push(`- Tests: ${table.tests || ""}`);
          lines.push("");
          lines.push("| Column | Type |");
          lines.push("|---|---|");
          parseColumns(table.columns || "").forEach(column => {
            lines.push(`| ${mdCell(column.name)} | ${mdCell(column.type)} |`);
          });
          lines.push("");
        });
      }

      lines.push("## Board JSON", "", "```json", toBoardJson(), "```");
      return lines.filter((line, index, arr) => !(line === "" && arr[index - 1] === "" && arr[index - 2] === "")).join("\n");
    }

    function toDocumentationMarkdown() {
      persistActiveBoard();
      const sources = state.nodes.filter(node => node.type === "source");
      const tables = state.nodes.filter(node => node.type === "table");
      const monitors = state.nodes.filter(node => node.type === "monitor");
      const contracts = state.nodes.filter(node => node.type === "contract");
      const orchestrators = state.nodes.filter(node => node.type === "orchestrate");
      const qualityGates = state.nodes.filter(node => node.type === "quality");
      const catalogs = state.nodes.filter(node => node.type === "catalog");
      const consumers = state.nodes.filter(node => node.type === "serve");
      const ingests = state.nodes.filter(node => node.type === "ingest");
      const metrics = state.nodes.filter(node => node.type === "metric");
      const areas = state.nodes.filter(node => node.type === "area");
      const edgeRows = state.edges.map(edge => {
        const from = state.nodes.find(node => node.id === edge.from);
        const to = state.nodes.find(node => node.id === edge.to);
        return { from: from?.label || edge.from, to: to?.label || edge.to, kind: edge.kind || "flow", label: edge.label || "" };
      });

      const lines = [
        `# ${state.title || "Data Pipeline Design"}`,
        "",
        "## Overview",
        "",
        `This design captures ${sources.length} source${sources.length === 1 ? "" : "s"}, ${ingests.length + orchestrators.length} movement/control card${ingests.length + orchestrators.length === 1 ? "" : "s"}, ${tables.length} table/model card${tables.length === 1 ? "" : "s"}, ${qualityGates.length + monitors.length} quality/monitoring card${qualityGates.length + monitors.length === 1 ? "" : "s"}, and ${consumers.length} serving surface${consumers.length === 1 ? "" : "s"}.`,
        "",
        "## Architecture Diagram",
        "",
        "```mermaid",
        toMermaid(),
        "```",
        "",
        "## Zones",
        "",
        areas.length ? "| Zone | Notes | Detail Nodes | Tables | Metrics | Contracts | Checks | Links |" : "_No zones captured._",
        areas.length ? "|---|---|---|---|---|---|---|---|" : "",
        ...areas.map(area => {
          const stats = areaStats(area.id);
          return `| ${mdCell(area.label)} | ${mdCell(area.notes)} | ${stats.nodes} | ${stats.tables} | ${stats.metrics} | ${stats.contracts} | ${stats.monitors} | ${stats.edges} |`;
        }),
        "",
        "## Source Inventory",
        "",
        sources.length ? "| Source | Notes | Owner | Access | Volume | Freshness | Sensitivity |" : "_No sources captured._",
        sources.length ? "|---|---|---|---|---|---|---|" : "",
        ...sources.map(source => {
          const details = normalizeDetails(source.type, source.details);
          return `| ${mdCell(source.label)} | ${mdCell(source.notes)} | ${mdCell(details.owner)} | ${mdCell(details.access)} | ${mdCell(details.volume)} | ${mdCell(details.freshness)} | ${mdCell(details.sensitivity)} |`;
        }),
        "",
        "## Ingestion",
        "",
        ingests.length ? "| Step | Notes | Schedule | Retry | Replay | Idempotency | Failure Mode |" : "_No ingestion cards captured._",
        ingests.length ? "|---|---|---|---|---|---|---|" : "",
        ...ingests.map(ingest => {
          const details = normalizeDetails(ingest.type, ingest.details);
          return `| ${mdCell(ingest.label)} | ${mdCell(ingest.notes)} | ${mdCell(details.schedule)} | ${mdCell(details.retryPolicy)} | ${mdCell(details.replay)} | ${mdCell(details.idempotencyKey)} | ${mdCell(details.failureMode)} |`;
        }),
        "",
        "## Orchestration Control Plane",
        "",
        orchestrators.length ? "| DAG / Control | Notes | Schedule | Dependencies | Retry | Backfill | SLA | Criticality | Owner |" : "_No orchestration cards captured._",
        orchestrators.length ? "|---|---|---|---|---|---|---|---|---|" : "",
        ...orchestrators.map(orchestrator => {
          const details = normalizeDetails(orchestrator.type, orchestrator.details);
          return `| ${mdCell(orchestrator.label)} | ${mdCell(orchestrator.notes)} | ${mdCell(details.schedule)} | ${mdCell(details.dependencies)} | ${mdCell(details.retryPolicy)} | ${mdCell(details.backfill)} | ${mdCell(details.sla)} | ${mdCell(details.criticality)} | ${mdCell(details.owner)} |`;
        }),
        "",
        "## Data Contracts",
        "",
        contracts.length ? "| Contract | Notes | Producer | Consumer | Schema Policy | Change Policy | Sensitivity | SLA | Owner |" : "_No data contract cards captured._",
        contracts.length ? "|---|---|---|---|---|---|---|---|---|" : "",
        ...contracts.map(contract => {
          const details = normalizeDetails(contract.type, contract.details);
          return `| ${mdCell(contract.label)} | ${mdCell(contract.notes)} | ${mdCell(details.producer)} | ${mdCell(details.consumer)} | ${mdCell(details.schemaPolicy)} | ${mdCell(details.changePolicy)} | ${mdCell(details.sensitivity)} | ${mdCell(details.sla)} | ${mdCell(details.owner)} |`;
        }),
        "",
        "## Data Movement",
        "",
        edgeRows.length ? "| From | Movement | To | Notes |" : "_No data movement captured._",
        edgeRows.length ? "|---|---|---|---|" : "",
        ...edgeRows.map(edge => `| ${mdCell(edge.from)} | ${mdCell(edge.kind)} | ${mdCell(edge.to)} | ${mdCell(edge.label)} |`),
        "",
        "## Models and Tables",
        ""
      ];

      if (!tables.length) {
        lines.push("_No table cards captured._", "");
      } else {
        tables.forEach(table => {
          lines.push(`### ${table.label}`, "");
          lines.push("| Property | Value |");
          lines.push("|---|---|");
          lines.push(`| Grain | ${mdCell(table.grain)} |`);
          lines.push(`| Primary key | ${mdCell(table.primaryKey)} |`);
          lines.push(`| Foreign keys | ${mdCell(table.foreignKeys)} |`);
          lines.push(`| Timestamps | ${mdCell(table.timestamps)} |`);
          lines.push(`| Tests | ${mdCell(table.tests)} |`);
          detailRows(table).forEach(([label, value]) => {
            lines.push(`| ${mdCell(label)} | ${mdCell(value)} |`);
          });
          lines.push("", "| Column | Type |", "|---|---|");
          parseColumns(table.columns || "").forEach(column => {
            lines.push(`| ${mdCell(column.name)} | ${mdCell(column.type)} |`);
          });
          lines.push("");
        });
      }

      lines.push("## Metrics", "");
      if (metrics.length) {
        metrics.forEach(metric => {
          const details = normalizeDetails(metric.type, metric.details);
          lines.push(`### ${metric.label}`, "");
          lines.push("| Property | Value |", "|---|---|");
          lines.push(`| Notes | ${mdCell(metric.notes)} |`);
          lines.push(`| Definition | ${mdCell(details.definition)} |`);
          lines.push(`| Numerator | ${mdCell(details.numerator)} |`);
          lines.push(`| Denominator | ${mdCell(details.denominator)} |`);
          lines.push(`| Dimensions | ${mdCell(details.dimensions)} |`);
          lines.push(`| Owner | ${mdCell(details.owner)} |`, "");
        });
      } else {
        lines.push("_No metric cards captured._", "");
      }

      lines.push("## Consumers", "");
      if (consumers.length) {
        lines.push("| Consumer | Notes | Audience | Access | Refresh SLA | Criticality | Owner |", "|---|---|---|---|---|---|---|");
        consumers.forEach(consumer => {
          const details = normalizeDetails(consumer.type, consumer.details);
          lines.push(`| ${mdCell(consumer.label)} | ${mdCell(consumer.notes)} | ${mdCell(details.audience)} | ${mdCell(details.access)} | ${mdCell(details.refreshSla)} | ${mdCell(details.criticality)} | ${mdCell(details.owner)} |`);
        });
      } else {
        lines.push("_No consumers captured._");
      }

      lines.push("", "## Quality Gates", "");
      if (qualityGates.length) {
        lines.push("| Gate | Notes | Checks | Policy | Severity | Target Scope | Owner | Action | Channel |", "|---|---|---|---|---|---|---|---|---|");
        qualityGates.forEach(gate => {
          const details = normalizeDetails(gate.type, gate.details);
          lines.push(`| ${mdCell(gate.label)} | ${mdCell(gate.notes)} | ${mdCell(details.checks)} | ${mdCell(details.gate)} | ${mdCell(details.severity)} | ${mdCell(details.targetScope)} | ${mdCell(details.owner)} | ${mdCell(details.action)} | ${mdCell(details.channel)} |`);
        });
      } else {
        lines.push("_No quality gates captured._");
      }

      lines.push("", "## Monitoring and Operations", "");
      if (monitors.length) {
        lines.push("| Monitor | Notes | Condition | Severity | Owner | Action | Channel |", "|---|---|---|---|---|---|---|");
        monitors.forEach(monitor => {
          const details = normalizeDetails(monitor.type, monitor.details);
          lines.push(`| ${mdCell(monitor.label)} | ${mdCell(monitor.notes)} | ${mdCell(details.condition)} | ${mdCell(details.severity)} | ${mdCell(details.owner)} | ${mdCell(details.action)} | ${mdCell(details.channel)} |`);
        });
      } else {
        lines.push("_No monitoring cards captured._");
      }

      lines.push("", "## Catalog and Governance", "");
      if (catalogs.length) {
        lines.push("| Catalog / Governance | Notes | System | Coverage | Lineage | Classification | Retention | Access Policy | Owner |", "|---|---|---|---|---|---|---|---|---|");
        catalogs.forEach(catalog => {
          const details = normalizeDetails(catalog.type, catalog.details);
          lines.push(`| ${mdCell(catalog.label)} | ${mdCell(catalog.notes)} | ${mdCell(details.system)} | ${mdCell(details.coverage)} | ${mdCell(details.lineage)} | ${mdCell(details.classification)} | ${mdCell(details.retention)} | ${mdCell(details.accessPolicy)} | ${mdCell(details.owner)} |`);
        });
      } else {
        lines.push("_No catalog or governance cards captured._");
      }

      const openNudges = designNudges();
      lines.push("", "## Open Questions / Follow-Ups", "");
      if (openNudges.length) {
        openNudges.forEach(nudge => lines.push(`- ${nudge}`));
      } else {
        lines.push("- No automatic nudges at export time.");
      }

      appendAreaDetailDocs(lines);

      lines.push("", "## Board JSON", "", "```json", toBoardJson(), "```");
      return lines.filter((line, index, arr) => !(line === "" && arr[index - 1] === "" && arr[index - 2] === "")).join("\n");
    }

    function appendAreaDetailDocs(lines) {
      const overview = overviewBoard();
      const areas = overview.nodes.filter(node => node.type === "area");
      const areasWithDetails = areas.filter(area => {
        const detail = state.boards[area.id];
        return detail && ((detail.nodes || []).length || (detail.edges || []).length);
      });
      if (!areasWithDetails.length) return;

      lines.push("", "## Area Detail Boards", "");
      areasWithDetails.forEach(area => {
        const detail = state.boards[area.id];
        const stats = areaStats(area.id);
        lines.push(`### ${area.label}`, "");
        lines.push(`Detail board rollup: ${stats.nodes} nodes, ${stats.edges} links, ${stats.tables} tables, ${stats.metrics} metrics, ${stats.contracts} contracts, ${stats.orchestration} orchestration cards, ${stats.catalogs} catalog/governance cards, ${stats.monitors} checks.`, "");
        lines.push("```mermaid", toMermaidForBoard(detail.nodes || [], detail.edges || []), "```", "");
        const tableNodes = (detail.nodes || []).filter(node => node.type === "table");
        const metricNodes = (detail.nodes || []).filter(node => node.type === "metric");
        const contractNodes = (detail.nodes || []).filter(node => node.type === "contract");
        const orchestrationNodes = (detail.nodes || []).filter(node => node.type === "orchestrate");
        const qualityNodes = (detail.nodes || []).filter(node => node.type === "quality");
        const catalogNodes = (detail.nodes || []).filter(node => node.type === "catalog");
        if (tableNodes.length) {
          lines.push("| Table | Grain | Primary Key | Freshness | Tests |", "|---|---|---|---|---|");
          tableNodes.forEach(table => {
            const details = normalizeDetails(table.type, table.details);
            lines.push(`| ${mdCell(table.label)} | ${mdCell(table.grain)} | ${mdCell(table.primaryKey)} | ${mdCell(details.freshness)} | ${mdCell(table.tests)} |`);
          });
          lines.push("");
        }
        if (metricNodes.length) {
          lines.push("| Metric | Definition | Dimensions | Owner |", "|---|---|---|---|");
          metricNodes.forEach(metric => {
            const details = normalizeDetails(metric.type, metric.details);
            lines.push(`| ${mdCell(metric.label)} | ${mdCell(details.definition || metric.notes)} | ${mdCell(details.dimensions)} | ${mdCell(details.owner)} |`);
          });
          lines.push("");
        }
        if (contractNodes.length) {
          lines.push("| Contract | Producer | Consumer | Schema Policy | Change Policy | SLA |", "|---|---|---|---|---|---|");
          contractNodes.forEach(contract => {
            const details = normalizeDetails(contract.type, contract.details);
            lines.push(`| ${mdCell(contract.label)} | ${mdCell(details.producer)} | ${mdCell(details.consumer)} | ${mdCell(details.schemaPolicy)} | ${mdCell(details.changePolicy)} | ${mdCell(details.sla)} |`);
          });
          lines.push("");
        }
        if (orchestrationNodes.length) {
          lines.push("| Orchestration | Schedule | Dependencies | Backfill | SLA |", "|---|---|---|---|---|");
          orchestrationNodes.forEach(orchestrator => {
            const details = normalizeDetails(orchestrator.type, orchestrator.details);
            lines.push(`| ${mdCell(orchestrator.label)} | ${mdCell(details.schedule)} | ${mdCell(details.dependencies)} | ${mdCell(details.backfill)} | ${mdCell(details.sla)} |`);
          });
          lines.push("");
        }
        if (qualityNodes.length) {
          lines.push("| Quality Gate | Checks | Policy | Severity | Scope |", "|---|---|---|---|---|");
          qualityNodes.forEach(gate => {
            const details = normalizeDetails(gate.type, gate.details);
            lines.push(`| ${mdCell(gate.label)} | ${mdCell(details.checks)} | ${mdCell(details.gate)} | ${mdCell(details.severity)} | ${mdCell(details.targetScope)} |`);
          });
          lines.push("");
        }
        if (catalogNodes.length) {
          lines.push("| Catalog / Governance | System | Coverage | Classification | Access Policy |", "|---|---|---|---|---|");
          catalogNodes.forEach(catalog => {
            const details = normalizeDetails(catalog.type, catalog.details);
            lines.push(`| ${mdCell(catalog.label)} | ${mdCell(details.system)} | ${mdCell(details.coverage)} | ${mdCell(details.classification)} | ${mdCell(details.accessPolicy)} |`);
          });
          lines.push("");
        }
      });
    }

    function mdCell(value) {
      return String(value || "").replace(/\|/g, "\\|").replace(/\n/g, "<br>");
    }

    function detailRows(node) {
      const details = normalizeDetails(node.type, node.details);
      return detailFieldsForNode(node)
        .filter(([key]) => details[key])
        .map(([key, label]) => [label, details[key]]);
    }

    function autoLayout() {
      pushHistory("Layout");
      const groups = new Map();
      state.nodes.filter(node => node.type !== "area").forEach(node => {
        const type = node.type || "store";
        if (!groups.has(type)) groups.set(type, []);
        groups.get(type).push(node);
      });

      const positioned = new Set();
      const layoutOrder = ["source", "contract", "ingest", "store", "orchestrate", "transform", "quality", "table", "metric", "catalog", "serve", "monitor"];
      layoutOrder.forEach((type, column) => {
        const nodes = groups.get(type) || [];
        nodes.sort((a, b) => a.label.localeCompare(b.label));
        nodes.forEach((node, row) => {
          node.x = 90 + column * 360;
          node.y = 120 + row * 220;
          positioned.add(node.id);
        });
      });

      const areas = state.nodes.filter(node => node.type === "area");
      areas.forEach((node, index) => {
        if (!Number.isFinite(node.width)) node.width = 320;
        if (!Number.isFinite(node.height)) node.height = 520;
        if (!Number.isFinite(node.x) || node.x < 20) node.x = 50 + index * 340;
        if (!Number.isFinite(node.y) || node.y < 20) node.y = 80;
        positioned.add(node.id);
      });

      state.nodes.filter(node => !positioned.has(node.id)).forEach((node, index) => {
        node.x = 90 + (index % 5) * 260;
        node.y = 120 + Math.floor(index / 5) * 140;
      });

      render();
      save();
    }

    function isFactTable(node) {
      if (!node || node.type !== "table") return false;
      const text = `${node.label} ${node.notes} ${node.grain} ${node.details?.layer || ""}`.toLowerCase();
      return /^fct[_-]/.test(node.label.toLowerCase()) || /\bfact\b|fact table|one row per order|one row per event/.test(text);
    }

    function isDimTable(node) {
      if (!node || node.type !== "table") return false;
      const text = `${node.label} ${node.notes} ${node.grain} ${node.details?.layer || ""}`.toLowerCase();
      return /^dim[_-]/.test(node.label.toLowerCase()) || /\bdim\b|dimension|one row per .*version|one row per calendar date/.test(text);
    }

    function selectedFactCandidate() {
      const selected = state.nodes.find(node => node.id === state.selectedNodeId && node.type === "table");
      if (selected) return selected;
      return state.nodes.find(isFactTable) || state.nodes.find(node => node.type === "table");
    }

    function markSelectedTableAsFact() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId && item.type === "table");
      if (!node) {
        setStatus("Select a table first.");
        return;
      }
      pushHistory("Mark Fact");
      node.details = normalizeDetails(node.type, node.details);
      node.details.layer = "fact";
      if (!/^fct[_-]/.test(node.label.toLowerCase()) && !node.label.toLowerCase().includes("fact")) {
        node.label = `fct_${slugify(node.label).replace(/-/g, "_")}`;
      }
      if (!node.grain || node.grain === "one row per ...") node.grain = "one row per business event";
      render();
      save();
      setStatus("Marked selected table as fact.");
    }

    function addDimensionToSelectedFact() {
      const fact = selectedFactCandidate();
      if (!fact) {
        setStatus("Add or select a fact table first.");
        return;
      }
      const name = window.prompt("Dimension table name", "dim_new");
      if (!name) return;
      const previousHistoryPaused = historyPaused;
      pushHistory("Add Dim");
      historyPaused = true;
      const cleanName = name.trim().startsWith("dim_") ? name.trim() : `dim_${slugify(name).replace(/-/g, "_")}`;
      const base = cleanName.replace(/^dim_/, "") || "entity";
      const dim = addNode(cleanName, "table", "dimension for slicing fact metrics", fact.x - 380, fact.y, {
        width: 340,
        height: 250,
        columns: `${base}_key string\n${base}_id string\n${base}_name string\ncreated_at timestamp\nupdated_at timestamp`,
        grain: `one row per ${base}`,
        primaryKey: `${base}_key`,
        foreignKeys: "",
        timestamps: "created_at, updated_at",
        tests: `not_null: ${base}_key; unique: ${base}_key`,
        details: {
          layer: "dimension",
          loadPattern: "full refresh or snapshot",
          freshness: "",
          partitioning: ""
        }
      });
      addEdge(dim.id, fact.id, `${base}_key`, "flow");
      state.selectedNodeId = fact.id;
      layoutStarModel(fact.id);
      historyPaused = previousHistoryPaused;
      setStatus("Dimension added and star snapped.");
    }

    function layoutStarModel(factId = null) {
      const fact = state.nodes.find(node => node.id === factId) || selectedFactCandidate();
      if (!fact) {
        setStatus("No fact table found. Select a table and choose Mark Fact first.");
        return;
      }
      const previousHistoryPaused = historyPaused;
      pushHistory("Snap Star");
      historyPaused = true;

      const connectedDimIds = new Set(state.edges
        .filter(edge => edge.to === fact.id || edge.from === fact.id)
        .map(edge => edge.from === fact.id ? edge.to : edge.from));
      const dims = state.nodes
        .filter(node => node.id !== fact.id && node.type === "table" && (isDimTable(node) || connectedDimIds.has(node.id)))
        .sort((a, b) => a.label.localeCompare(b.label));
      const facts = state.nodes.filter(node => node.type === "table" && node.id !== fact.id && isFactTable(node));
      const marts = state.nodes.filter(node => node.type === "table" && node.id !== fact.id && /mart|agg|summary/.test(`${node.label} ${node.details?.layer || ""}`.toLowerCase()));
      const metrics = state.nodes.filter(node => node.type === "metric");
      const monitors = state.nodes.filter(node => node.type === "monitor");

      const centerX = 950;
      const centerY = 410;
      fact.x = centerX;
      fact.y = centerY;
      fact.width = Math.max(nodeWidth(fact), 390);
      fact.height = Math.max(nodeHeight(fact), 280);
      fact.details = normalizeDetails(fact.type, fact.details);
      if (!fact.details.layer) fact.details.layer = "fact";

      const dimPositions = [
        [centerX - 420, centerY - 245],
        [centerX + 450, centerY - 245],
        [centerX - 420, centerY + 255],
        [centerX + 450, centerY + 255],
        [centerX, centerY - 330],
        [centerX, centerY + 360],
        [centerX - 760, centerY],
        [centerX + 790, centerY]
      ];
      dims.forEach((dim, index) => {
        const [x, y] = dimPositions[index] || [centerX - 760 + (index % 4) * 410, centerY + 560 + Math.floor(index / 4) * 250];
        dim.x = x;
        dim.y = y;
        dim.width = Math.max(nodeWidth(dim), 330);
        dim.height = Math.max(nodeHeight(dim), 230);
        dim.details = normalizeDetails(dim.type, dim.details);
        if (!dim.details.layer) dim.details.layer = "dimension";
        const connected = state.edges.some(edge => (edge.from === dim.id && edge.to === fact.id) || (edge.from === fact.id && edge.to === dim.id));
        if (!connected) addEdge(dim.id, fact.id, inferDimensionEdgeLabel(dim), "flow");
      });

      facts.forEach((node, index) => {
        node.x = centerX;
        node.y = centerY + 360 + index * 310;
      });
      marts.forEach((node, index) => {
        node.x = centerX + 900;
        node.y = centerY - 100 + index * 280;
      });
      metrics.forEach((node, index) => {
        node.x = centerX + 1320;
        node.y = centerY - 130 + index * 210;
      });
      monitors.forEach((node, index) => {
        node.x = centerX - 780;
        node.y = centerY + 560 + index * 170;
      });

      const area = state.nodes.find(node => node.type === "area" && /dimensional|star|model/i.test(node.label));
      if (area) {
        area.x = 170;
        area.y = 80;
        area.width = 2200;
        area.height = 1080;
      }

      state.selectedNodeId = fact.id;
      state.selectedEdgeId = null;
      render();
      save();
      historyPaused = previousHistoryPaused;
      setStatus("Star view snapped.");
    }

    function inferDimensionEdgeLabel(dim) {
      const pk = (dim.primaryKey || "").split(",")[0].trim();
      if (pk) return pk;
      return `${slugify(dim.label.replace(/^dim[_-]/i, "")).replace(/-/g, "_")}_key`;
    }

    function layoutSwimlanes() {
      const movable = state.nodes.filter(node => node.type !== "area").length;
      const previousHistoryPaused = historyPaused;
      pushHistory("Clean Layout");
      historyPaused = true;
      const customAreas = state.nodes.filter(node => node.type === "area" && !node.details?.layoutManaged && !containingAreas(node).length);
      const placed = new Set();
      let laneCount = 0;

      if (customAreas.length) {
        const sortedAreas = [...customAreas].sort((a, b) => stageRank(a) - stageRank(b) || a.x - b.x || a.label.localeCompare(b.label));
        let cursorX = 70;
        sortedAreas.forEach(area => {
          const inside = containedNodes(area);
          const required = layoutNodesInsideArea(area, inside, cursorX, 110);
          area.x = cursorX;
          area.y = 90;
          area.width = Math.max(nodeWidth(area), required.width);
          area.height = Math.max(nodeHeight(area), required.height);
          inside.forEach(node => placed.add(node.id));
          cursorX += area.width + 70;
        });
        laneCount = sortedAreas.length;
        const looseNodes = state.nodes.filter(node => node.type !== "area" && !placed.has(node.id));
        if (looseNodes.length) {
          layoutManagedStageLanes(looseNodes, cursorX, 90);
          laneCount += new Set(looseNodes.map(node => cleanLaneForNode(node).label)).size;
        }
      } else {
        layoutManagedStageLanes(state.nodes.filter(node => node.type !== "area"), 70, 90);
        laneCount = new Set(state.nodes.filter(node => node.type !== "area").map(node => cleanLaneForNode(node).label)).size;
      }

      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      render();
      historyPaused = previousHistoryPaused;
      save();
      fitBoard();
      setStatus(`Cleaned ${movable} card${movable === 1 ? "" : "s"} into ${laneCount || 0} area-aware stage${laneCount === 1 ? "" : "s"}. Undo is available.`);
    }

    function cleanLayoutLanes() {
      return [
        { label: "Sources", types: ["source", "contract"], width: 360, areaKind: "source" },
        { label: "Extract & Load", types: ["ingest", "orchestrate"], width: 420, areaKind: "ingestion" },
        { label: "Storage", types: ["store"], width: 360, areaKind: "warehouse" },
        { label: "Transform", types: ["transform", "table"], width: 520, areaKind: "transformation" },
        { label: "Quality", types: ["quality", "monitor"], width: 380, areaKind: "quality" },
        { label: "Metrics", types: ["metric", "catalog"], width: 380, areaKind: "semantic" },
        { label: "Serve", types: ["serve"], width: 360, areaKind: "serving" }
      ];
    }

    function cleanLaneForNode(node) {
      const lanes = cleanLayoutLanes();
      if (node.subtype?.startsWith("airflow")) return lanes[1];
      if (node.subtype?.startsWith("dbt") && node.type !== "metric" && node.type !== "quality") return lanes[3];
      if (node.subtype === "dbt.test") return lanes[4];
      if (node.subtype === "dbt.metric") return lanes[5];
      return lanes.find(lane => lane.types.includes(node.type)) || lanes[3];
    }

    function stageRank(node) {
      const label = `${node.label} ${node.details?.areaKind || ""} ${node.subtype || ""}`.toLowerCase();
      if (/source|producer/.test(label)) return 0;
      if (/ingest|extract|load|airflow|dag|orchestrat/.test(label)) return 1;
      if (/store|storage|raw|snowflake|warehouse/.test(label)) return 2;
      if (/dbt|transform|model/.test(label)) return 3;
      if (/quality|test|monitor|observe/.test(label)) return 4;
      if (/metric|semantic|catalog|govern/.test(label)) return 5;
      if (/serve|consumer|dashboard|bi/.test(label)) return 6;
      return 9;
    }

    function layoutNodesInsideArea(area, nodes, x, y) {
      const columns = Math.max(1, Math.min(3, Math.ceil(Math.sqrt(Math.max(nodes.length, 1)))));
      const cardWidth = Math.max(190, Math.min(360, Math.floor((nodeWidth(area) - 80) / columns)));
      nodes
        .sort((a, b) => stageRank(a) - stageRank(b) || a.label.localeCompare(b.label))
        .forEach((node, index) => {
          const col = index % columns;
          const row = Math.floor(index / columns);
          node.x = x + 36 + col * (cardWidth + 28);
          node.y = y + 88 + row * (node.type === "table" ? 260 : 160);
          if (node.type === "table") {
            node.width = Math.max(Math.min(cardWidth, 380), 260);
            node.height = Math.max(nodeHeight(node), 220);
          }
        });
      const rows = Math.max(1, Math.ceil(nodes.length / columns));
      return {
        width: Math.max(320, columns * (cardWidth + 28) + 64),
        height: Math.max(280, rows * 240 + 130)
      };
    }

    function layoutManagedStageLanes(nodes, startX, startY) {
      const lanes = cleanLayoutLanes();
      const grouped = new Map(lanes.map(lane => [lane.label, []]));
      nodes.forEach(node => grouped.get(cleanLaneForNode(node).label)?.push(node));
      const activeLaneLabels = new Set(nodes.map(node => cleanLaneForNode(node).label));
      const staleLaneIds = new Set(state.nodes
        .filter(node => node.type === "area" && node.details?.layoutManaged === "stage-lane" && !activeLaneLabels.has(node.label))
        .map(node => node.id));
      if (staleLaneIds.size) {
        state.nodes = state.nodes.filter(node => !staleLaneIds.has(node.id));
        state.edges = state.edges.filter(edge => !staleLaneIds.has(edge.from) && !staleLaneIds.has(edge.to));
      }
      let cursorX = startX;
      lanes.forEach(lane => {
        const laneNodes = grouped.get(lane.label) || [];
        if (!laneNodes.length) return;
        let area = state.nodes.find(node => node.type === "area" && node.details?.layoutManaged === "stage-lane" && node.label === lane.label);
        if (!area) {
          area = {
            id: uid("node"),
            label: lane.label,
            type: "area",
            subtype: "",
            parentId: "",
            notes: "managed layout lane",
            x: cursorX,
            y: startY,
            width: lane.width,
            height: 520,
            columns: "",
            grain: "",
            primaryKey: "",
            foreignKeys: "",
            timestamps: "",
            tests: "",
            details: normalizeDetails("area", { areaKind: lane.areaKind, layoutManaged: "stage-lane" })
          };
          state.nodes.push(area);
        }
        area.x = cursorX;
        area.y = startY;
        area.width = lane.width;
        area.details = normalizeDetails("area", { ...area.details, areaKind: lane.areaKind, layoutManaged: "stage-lane" });
        laneNodes.sort((a, b) => a.label.localeCompare(b.label)).forEach((node, index) => {
          node.x = cursorX + 36;
          node.y = startY + 82 + index * (node.type === "table" ? 250 : 150);
          if (node.type === "table") {
            node.width = Math.max(260, lane.width - 72);
            node.height = Math.max(nodeHeight(node), 220);
          }
        });
        area.height = Math.max(320, 120 + laneNodes.reduce((height, node) => height + (node.type === "table" ? 250 : 150), 0));
        cursorX += lane.width + 50;
      });
    }

    function quickAdd() {
      const text = document.getElementById("quickAddText").value.trim();
      if (!text) return;

      withHistory("Quick Add", () => {
        const byName = new Map(state.nodes.map(node => [node.label.toLowerCase(), node]));
        const lines = text.split(/\n+/).map(line => line.trim()).filter(Boolean);

        lines.forEach((line, lineIndex) => {
          const parsed = parseFlowLine(line);
          const parts = parsed.nodes;
          let previous = null;
          parts.forEach((part, partIndex) => {
            const key = part.label.toLowerCase();
            let node = byName.get(key);
            if (!node) {
              node = addNode(part.label, part.type || inferType(part.label, partIndex), "", 120 + partIndex * 260, 160 + lineIndex * 180, {
                subtype: part.subtype || ""
              });
              byName.set(key, node);
            } else if (part.subtype && !node.subtype) {
              node.subtype = part.subtype;
              node.details = normalizeDetails(node.type, { ...node.details, subtype: part.subtype });
            }
            if (previous) addEdge(previous.id, node.id, "", parsed.edges[partIndex - 1] || "flow");
            previous = node;
          });
        });

        document.getElementById("quickAddText").value = "";
        autoLayout();
      });
      setStatus("Quick Add applied. Undo is available.");
    }

    function parseFlowLine(line) {
      const edgeRegex = /\s*(?:-\s*(batch|stream|cdc|api|file|event|flow|owns|runs|builds|tests|monitors|governs|belongs)\s*->|->)\s*/gi;
      const nodes = [];
      const edges = [];
      let lastIndex = 0;
      let match;
      while ((match = edgeRegex.exec(line)) !== null) {
        const token = line.slice(lastIndex, match.index).trim();
        if (token) nodes.push(parseNodeToken(token));
        edges.push((match[1] || "flow").toLowerCase());
        lastIndex = edgeRegex.lastIndex;
      }
      const finalToken = line.slice(lastIndex).trim();
      if (finalToken) nodes.push(parseNodeToken(finalToken));

      if (!nodes.length) {
        return { nodes: [parseNodeToken(line)], edges: [] };
      }
      return { nodes, edges };
    }

    function parseNodeToken(token) {
      const match = token.match(/^(.*?)\s*\[(source|ingest|store|orchestrate|transform|quality|serve|monitor|metric|catalog|contract|table|area)(?::([a-z0-9_.-]+))?\]\s*$/i);
      if (!match) return { label: token.trim(), type: null, subtype: "" };
      return { label: match[1].trim(), type: match[2].toLowerCase(), subtype: (match[3] || "").toLowerCase() };
    }

    function addPattern(pattern) {
      withHistory("Pattern", () => {
        if (pattern === "star-model") {
          addStarPattern();
          return;
        }
        if (pattern === "dbt-medallion") {
          addDbtMedallionPattern();
          return;
        }
        if (pattern === "orchestration-control-plane") {
          addAirflowDagPattern();
          return;
        }
        const offset = Math.min(8, state.nodes.filter(node => node.type !== "area").length);
        const startX = 120 + offset * 18;
        const startY = 140 + offset * 18;
        const patterns = {
          "overview-batch-warehouse": [
            ["Source Systems", "source", "operational data or files", { access: "replica, API, file, CDC, or event source" }],
            ["Extract / Load", "ingest", "move data into raw storage", { schedule: "batch or event-triggered", replay: "", retryPolicy: "" }],
            ["Warehouse Raw", "store", "source-shaped landing layer", { layer: "raw", loadPattern: "append, merge, or reload" }],
            ["Transform Models", "transform", "business logic and tests", { framework: "dbt, SQL, Spark, or warehouse tasks", buildMode: "" }],
            ["Serving Mart", "table", "analytics-ready output", { layer: "mart", freshness: "" }],
            ["BI / Consumers", "serve", "SQL-first analytics surface", { audience: "", refreshSla: "" }]
          ],
          "s3-snowpipe": [
            ["S3 Bucket", "source", "file landing zone", { access: "S3 event notification", freshness: "" }],
            ["SQS Queue", "ingest", "event buffer", { replay: "retain messages for retry" }],
            ["Snowpipe", "ingest", "auto-ingest load", { retryPolicy: "Snowflake managed retries" }],
            ["raw_files", "table", "loaded file records", { layer: "raw", loadPattern: "append or reload" }]
          ],
          "postgres-airflow": [
            ["PostgreSQL", "source", "OLTP source", { access: "read replica or SQL extract", volume: "", freshness: "" }],
            ["Airflow Extract", "ingest", "watermark plus look-back window", { schedule: "daily or hourly", replay: "rerun by watermark window", idempotencyKey: "business key + updated_at" }],
            ["raw_postgres", "table", "append-only raw records", { layer: "raw", loadPattern: "append" }]
          ],
          "api-fivetran": [
            ["SaaS API", "source", "third-party API source", { access: "managed connector candidate", schemaDrift: "vendor-controlled" }],
            ["Fivetran Connector", "ingest", "pagination, retries, schema drift", { retryPolicy: "managed", replay: "connector resync" }],
            ["raw_api", "table", "connector-loaded records", { layer: "raw", loadPattern: "append/update by connector" }]
          ],
          "kinesis-firehose": [
            ["Application Events", "source", "JSON event stream", { access: "HTTP/event producer", volume: "" }],
            ["Kinesis Data Streams", "ingest", "managed event stream", { replay: "stream retention window", idempotencyKey: "event_id" }],
            ["Firehose", "ingest", "delivery stream", { retryPolicy: "delivery retries" }],
            ["S3 Raw Events", "store", "durable raw landing zone", { layer: "raw", retention: "" }]
          ],
          "warehouse-detail": [
            ["raw_*", "table", "source records as loaded", { layer: "raw", loadPattern: "append or full reload" }],
            ["stg_*", "table", "rename, cast, dedup latest", { layer: "staging", loadPattern: "full refresh until scale requires incremental" }],
            ["int_*", "table", "reusable business logic", { layer: "intermediate" }],
            ["mart_*", "table", "analytics-ready model", { layer: "mart", freshness: "" }],
            ["Metric Definition", "metric", "business-approved metric", { definition: "", numerator: "", denominator: "", dimensions: "" }],
            ["dbt Tests + Freshness", "quality", "quality and freshness checks", { checks: "dbt tests and source freshness", gate: "warn/fail by criticality", severity: "warn/fail", targetScope: "warehouse models", action: "notify owner" }]
          ],
          "source-detail": [
            ["Source Tables / Files", "source", "entities available from source", { owner: "", access: "", volume: "", freshness: "", schemaDrift: "", sensitivity: "" }],
            ["Access Pattern", "source", "replica, API, export, CDC, or queue", { access: "", owner: "" }],
            ["Extract Contract", "contract", "keys, watermarks, replay, schema drift", { schemaPolicy: "keys, watermarks, required fields", changePolicy: "breaking changes require review", producer: "source owner", consumer: "data platform", sla: "" }]
          ],
          "observability-detail": [
            ["Source Freshness", "monitor", "source arrived within SLA", { condition: "source stale", severity: "warn/fail", action: "label or block downstream" }],
            ["Volume Anomaly", "monitor", "row count outside expected range", { condition: "volume anomaly", severity: "warn", action: "review source/load" }],
            ["Model Tests", "monitor", "not_null, unique, relationships", { condition: "dbt test failure", severity: "fail", action: "stop publish or notify" }],
            ["Status Surface", "serve", "visible data health for users", { audience: "analysts and owners", refreshSla: "", criticality: "" }]
          ],
          "data-contract-boundary": [
            ["Producer System", "source", "system publishing data", { owner: "", access: "API, file, stream, or database", schemaDrift: "contract-managed" }],
            ["Data Contract", "contract", "schema, SLA, change policy", { schemaPolicy: "versioned schema", changePolicy: "breaking changes require review", producer: "source owner", consumer: "data platform", sla: "" }],
            ["Contract Check", "quality", "validate schema before load", { checks: "schema, required fields, accepted values", gate: "block invalid payloads", severity: "fail", targetScope: "incoming data" }],
            ["Raw Landing", "table", "contract-compliant raw records", { layer: "raw", loadPattern: "append", sensitivity: "" }]
          ],
          "orchestration-control-plane": [
            ["Orchestration DAG", "orchestrate", "schedule, dependencies, retries", { schedule: "daily/hourly", dependencies: "source freshness and upstream jobs", retryPolicy: "retry with backoff", backfill: "date/window replay", sla: "", criticality: "" }],
            ["Source Sensors", "monitor", "wait for source readiness", { condition: "source ready or stale", severity: "warn/fail", action: "wait, warn, or stop" }],
            ["Run Metadata", "table", "pipeline state and audit history", { layer: "metadata", loadPattern: "append", freshness: "per run" }],
            ["SLA Monitor", "monitor", "publish by SLA", { condition: "SLA miss or stale model", severity: "warn/fail", action: "notify owner", channel: "Slack" }]
          ],
          "quality-gate": [
            ["Input Model", "table", "model before publish", { layer: "staging/intermediate", freshness: "" }],
            ["Quality Gate", "quality", "tests before publish", { checks: "not_null, unique, relationships, volume, freshness", gate: "block publish on critical failures", severity: "fail", targetScope: "selected model set" }],
            ["Published Mart", "table", "consumer-facing output", { layer: "mart", freshness: "", sla: "" }],
            ["Quality Status", "serve", "visible pass/fail state", { audience: "analysts and owners", access: "dashboard/status page", refreshSla: "" }]
          ],
          "semantic-layer": [
            ["Gold Mart", "table", "business-ready fact/dim model", { layer: "mart", freshness: "", sla: "" }],
            ["Metric Definitions", "metric", "approved business metrics", { definition: "business-approved definitions", numerator: "", denominator: "", dimensions: "" }],
            ["Semantic Layer", "catalog", "metric catalog and governed access", { system: "semantic layer/catalog", coverage: "metrics and dimensions", lineage: "mart to metric", accessPolicy: "approved consumers" }],
            ["BI Dashboard", "serve", "consumer-facing analytics", { audience: "business analysts", access: "BI/SQL", refreshSla: "" }]
          ],
          "catalog-governance": [
            ["Warehouse Models", "table", "documented assets", { layer: "raw/stg/mart", sensitivity: "", owner: "" }],
            ["Catalog + Governance", "catalog", "lineage, classification, access policy", { system: "catalog/data dictionary", coverage: "tables, metrics, owners", lineage: "automated or curated", classification: "PII/internal/public", accessPolicy: "role-based" }],
            ["Ownership Review", "contract", "owners and change approvals", { owner: "data/product owner", changePolicy: "review for critical assets", producer: "data platform", consumer: "analytics users" }],
            ["Access Surface", "serve", "discover and request data", { audience: "analysts and engineers", access: "catalog/wiki", owner: "" }]
          ],
          "dbt-medallion": [
            ["raw_*", "table", "source records as loaded", { layer: "raw", loadPattern: "append or full reload" }],
            ["stg_*", "table", "rename, cast, dedup", { layer: "staging", loadPattern: "full refresh until scale requires incremental" }],
            ["int_*", "table", "reusable business logic", { layer: "intermediate" }],
            ["mart_*", "table", "analytics-ready model", { layer: "mart", freshness: "" }]
          ]
        };
        const spec = patterns[pattern];
        if (!spec) return;
        const created = spec.map(([label, type, notes, details], index) => addNode(label, type, notes, startX + index * 260, startY, { details }));
        created.forEach((node, index) => {
          if (index > 0) addEdge(created[index - 1].id, node.id, "", inferPatternEdge(pattern));
        });
        state.selectedNodeId = created[created.length - 1]?.id || null;
        autoLayout();
      });
      setStatus("Pattern added. Undo is available.");
    }

    function addStarPattern() {
      const area = addNode("Dimensional Model", "area", "Facts and dimensions for analysis.", 170, 80, { width: 2200, height: 1080 });
      const fact = addNode("fct_orders", "table", "order fact for order-level analysis", 950, 410, {
        width: 390,
        height: 290,
        columns: "order_id string\ncustomer_id string\norder_date_key date\nproduct_key string\norder_status string\norder_total number\ncreated_at timestamp\nupdated_at timestamp",
        grain: "one row per order",
        primaryKey: "order_id",
        foreignKeys: "customer_id, order_date_key, product_key",
        timestamps: "created_at, updated_at",
        tests: "not_null: order_id; unique: order_id; relationships: order_date_key, product_key",
        details: {
          layer: "fact",
          loadPattern: "full refresh from staging",
          freshness: "",
          partitioning: "order_date_key"
        }
      });
      const dimDate = addNode("dim_date", "table", "calendar dimension", 950, 80, {
        width: 340,
        height: 230,
        columns: "date_key date\nday_of_week string\nweek_start_date date\nmonth_start_date date\nquarter string\nyear number",
        grain: "one row per calendar date",
        primaryKey: "date_key",
        timestamps: "",
        tests: "not_null: date_key; unique: date_key",
        details: { layer: "dimension", loadPattern: "static seed or generated model" }
      });
      const dimCustomer = addNode("dim_customer", "table", "customer dimension", 530, 165, {
        width: 340,
        height: 245,
        columns: "customer_key string\ncustomer_id string\ncustomer_name string\ncustomer_segment string\ncreated_at timestamp\nupdated_at timestamp",
        grain: "one row per customer",
        primaryKey: "customer_key",
        timestamps: "created_at, updated_at",
        tests: "not_null: customer_key; unique: customer_key",
        details: { layer: "dimension", loadPattern: "full refresh or snapshot" }
      });
      const dimProduct = addNode("dim_product", "table", "product dimension", 1370, 165, {
        width: 340,
        height: 245,
        columns: "product_key string\nproduct_id string\nproduct_name string\ncategory string\nprice number\ncreated_at timestamp\nupdated_at timestamp",
        grain: "one row per product",
        primaryKey: "product_key",
        timestamps: "created_at, updated_at",
        tests: "not_null: product_key; unique: product_key",
        details: { layer: "dimension", loadPattern: "full refresh or snapshot" }
      });
      const dimChannel = addNode("dim_channel", "table", "sales channel dimension", 950, 750, {
        width: 340,
        height: 220,
        columns: "channel_key string\nchannel_name string\nchannel_group string",
        grain: "one row per sales channel",
        primaryKey: "channel_key",
        tests: "not_null: channel_key; unique: channel_key",
        details: { layer: "dimension", loadPattern: "static seed" }
      });
      const metric = addNode("Gross Revenue", "metric", "sum of order revenue", 1850, 410, {
        width: 285,
        height: 170,
        details: {
          definition: "Sum of order_total for included orders.",
          numerator: "sum(order_total)",
          denominator: "",
          dimensions: "date, customer, product, channel",
          owner: ""
        }
      });

      [
        [dimDate, fact, "order_date_key"],
        [dimCustomer, fact, "customer_key"],
        [dimProduct, fact, "product_key"],
        [dimChannel, fact, "channel_key"],
        [fact, metric, "defines"]
      ].forEach(([from, to, label]) => addEdge(from.id, to.id, label, "flow"));

      state.selectedNodeId = fact.id;
      layoutStarModel(fact.id);
      setStatus("Star model added.");
    }

    function addDbtMedallionPattern() {
      const area = addNode("dbt Project", "area", "dbt owns staging, intermediate, mart, tests, snapshots, and metrics.", 120, 80, {
        width: 1540,
        height: 700,
        subtype: "dbt.project",
        details: { areaKind: "transformation", projectName: "analytics", targetSchema: "analytics", owner: "data-platform" }
      });
      const raw = addNode("raw_orders", "table", "source records as loaded", 170, 210, {
        width: 280,
        height: 210,
        grain: "one row per source record loaded",
        timestamps: "_ingested_at",
        tests: "not_null: _ingested_at",
        details: { layer: "raw", loadPattern: "append" }
      });
      const stg = addNode("stg_orders", "table", "rename, cast, dedup", 520, 190, {
        width: 300,
        height: 230,
        subtype: "dbt.model",
        grain: "one row per order",
        primaryKey: "order_id",
        timestamps: "updated_at",
        tests: "not_null: order_id; unique: order_id",
        details: { layer: "staging", materialization: "view", modelLayer: "staging", uniqueKey: "order_id" }
      });
      const snapshot = addNode("snapshot_customer", "table", "customer history", 860, 130, {
        width: 310,
        height: 220,
        subtype: "dbt.snapshot",
        grain: "one row per customer version",
        primaryKey: "customer_id, dbt_valid_from",
        details: { layer: "snapshot", strategy: "timestamp", uniqueKey: "customer_id", updatedAt: "updated_at" }
      });
      const intModel = addNode("int_orders_enriched", "table", "reusable business logic", 860, 420, {
        width: 310,
        height: 230,
        subtype: "dbt.model",
        grain: "one row per order",
        primaryKey: "order_id",
        details: { layer: "intermediate", materialization: "table", modelLayer: "intermediate" }
      });
      const mart = addNode("mart_daily_sales", "table", "analytics-ready model", 1230, 250, {
        width: 320,
        height: 230,
        subtype: "dbt.model",
        grain: "one row per day",
        primaryKey: "date_key",
        tests: "not_null: date_key; unique: date_key",
        details: { layer: "mart", materialization: "table", modelLayer: "mart" }
      });
      const tests = addNode("dbt Tests", "area", "test groups for critical models", 520, 510, {
        width: 300,
        height: 170,
        subtype: "dbt.test",
        details: { areaKind: "quality", testKind: "generic + source freshness", targetModel: "dbt Project", severity: "warn/fail", storeFailures: "true" }
      });
      const metric = addNode("Gross Revenue", "metric", "business metric", 1230, 535, {
        width: 300,
        height: 170,
        subtype: "dbt.metric",
        details: { definition: "Sum of order_total.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer" }
      });
      [
        [raw, stg, "dedup/cast", "batch"],
        [stg, snapshot, "snapshot", "batch"],
        [stg, intModel, "model", "batch"],
        [snapshot, intModel, "history", "flow"],
        [intModel, mart, "aggregate", "batch"],
        [mart, metric, "defines", "flow"],
        [tests, area, "", "tests"]
      ].forEach(([from, to, label, kind]) => addEdge(from.id, to.id, label, kind));
      state.selectedNodeId = area.id;
      setStatus("dbt medallion pattern added.");
    }

    function addAirflowDagPattern() {
      const dag = addNode("Airflow DAG", "area", "DAG boundary for source readiness, extract, load, and downstream gate.", 120, 90, {
        width: 1420,
        height: 720,
        subtype: "airflow.dag",
        details: { areaKind: "orchestration", dagId: "daily_extract_load", schedule: "0 6 * * *", catchup: "false", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform" }
      });
      const extractGroup = addNode("Extract Task Group", "area", "source-specific extraction", 180, 190, {
        width: 520,
        height: 420,
        subtype: "airflow.task_group",
        details: { areaKind: "orchestration", taskGroupId: "extract", triggerRule: "all_success" }
      });
      const loadGroup = addNode("Load Task Group", "area", "warehouse raw loading", 770, 190, {
        width: 520,
        height: 420,
        subtype: "airflow.task_group",
        details: { areaKind: "orchestration", taskGroupId: "load", triggerRule: "all_success" }
      });
      const sensor = addNode("wait_for_source", "orchestrate", "source readiness sensor", 230, 300, {
        width: 220,
        height: 150,
        subtype: "airflow.sensor",
        details: { taskId: "wait_for_source", sensorType: "ExternalTaskSensor", pokeInterval: "300s", timeout: "2h", mode: "reschedule" }
      });
      const extract = addNode("extract_source", "orchestrate", "watermark plus lookback extract", 500, 300, {
        width: 220,
        height: 160,
        subtype: "airflow.task",
        details: { taskId: "extract_source", operator: "PythonOperator", taskGroup: "extract", retries: "2", pool: "source_extracts", triggerRule: "all_success" }
      });
      const load = addNode("load_raw_table", "orchestrate", "load staged records", 830, 300, {
        width: 230,
        height: 160,
        subtype: "airflow.task",
        details: { taskId: "load_raw_table", operator: "SnowflakeOperator", taskGroup: "load", retries: "2", pool: "warehouse_loads", triggerRule: "all_success" }
      });
      const gate = addNode("all_extracts_loaded", "orchestrate", "gate downstream dbt build", 1110, 320, {
        width: 220,
        height: 130,
        subtype: "airflow.task",
        details: { taskId: "all_extracts_loaded", operator: "EmptyOperator", taskGroup: "load", triggerRule: "all_success" }
      });
      const raw = addNode("raw_orders", "table", "loaded raw table", 1600, 320, {
        width: 300,
        height: 210,
        grain: "one row per source record loaded",
        details: { layer: "raw", loadPattern: "append or merge" }
      });
      [
        [sensor, extract, "", "runs"],
        [extract, load, "", "runs"],
        [load, gate, "", "runs"],
        [gate, raw, "publish", "batch"],
        [dag, extractGroup, "", "owns"],
        [dag, loadGroup, "", "owns"]
      ].forEach(([from, to, label, kind]) => addEdge(from.id, to.id, label, kind));
      state.selectedNodeId = dag.id;
      setStatus("Airflow DAG pattern added.");
    }

    function inferPatternEdge(pattern) {
      if (pattern === "kinesis-firehose") return "stream";
      if (pattern === "s3-snowpipe") return "event";
      if (pattern === "api-fivetran") return "api";
      if (pattern === "observability-detail") return "flow";
      if (["data-contract-boundary", "orchestration-control-plane", "quality-gate", "semantic-layer", "catalog-governance"].includes(pattern)) return "flow";
      if (pattern === "source-detail") return "batch";
      return "batch";
    }

    function customPatterns() {
      try {
        return JSON.parse(localStorage.getItem("pipeflowCustomPatterns") || "[]");
      } catch {
        localStorage.removeItem("pipeflowCustomPatterns");
        return [];
      }
    }

    function writeCustomPatterns(patterns) {
      localStorage.setItem("pipeflowCustomPatterns", JSON.stringify(patterns.slice(0, 24)));
      renderCustomPatterns();
    }

    function connectedComponentFrom(nodeId) {
      const seen = new Set([nodeId]);
      const queue = [nodeId];
      const enqueue = id => {
        if (!id || seen.has(id)) return;
        seen.add(id);
        queue.push(id);
      };
      while (queue.length) {
        const current = queue.shift();
        state.edges.forEach(edge => {
          if (edge.from !== current && edge.to !== current) return;
          const next = edge.from === current ? edge.to : edge.from;
          enqueue(next);
        });
        const currentNode = state.nodes.find(node => node.id === current);
        if (currentNode?.type === "area") {
          containedNodes(currentNode).forEach(node => enqueue(node.id));
        } else if (currentNode) {
          containingAreas(currentNode).forEach(area => enqueue(area.id));
        }
      }
      const nodes = state.nodes.filter(node => seen.has(node.id));
      const ids = new Set(nodes.map(node => node.id));
      const edges = state.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to));
      const boards = {};
      nodes.filter(node => node.type === "area" && state.boards[node.id]).forEach(area => {
        boards[area.id] = JSON.parse(JSON.stringify(state.boards[area.id]));
      });
      return { nodes, edges, boards };
    }

    function containingAreas(node) {
      return state.nodes.filter(area => {
        if (area.type !== "area" || area.id === node.id) return false;
        const centerX = node.x + nodeWidth(node) / 2;
        const centerY = node.y + nodeHeight(node) / 2;
        return centerX >= area.x && centerX <= area.x + nodeWidth(area) && centerY >= area.y && centerY <= area.y + nodeHeight(area);
      });
    }

    function saveSelectedComponentPattern() {
      if (!state.selectedNodeId) {
        setStatus("Select a card first, then save its connected component.");
        return;
      }
      const component = connectedComponentFrom(state.selectedNodeId);
      if (!component.nodes.length) {
        setStatus("No connected cards found.");
        return;
      }
      const name = window.prompt("Save connected component as pattern", component.nodes[0]?.label || "Custom Pattern");
      if (!name) return;
      const minX = Math.min(...component.nodes.map(node => node.x));
      const minY = Math.min(...component.nodes.map(node => node.y));
      const pattern = {
        id: uid("pattern"),
        name: name.trim(),
        savedAt: new Date().toISOString(),
        nodes: component.nodes.map(node => ({
          ...JSON.parse(JSON.stringify(node)),
          x: node.x - minX,
          y: node.y - minY
        })),
        edges: component.edges.map(edge => ({ ...edge })),
        boards: component.boards || {},
        relationships: state.relationships.filter(relationship => component.nodes.some(node => node.id === relationship.from))
      };
      writeCustomPatterns([pattern, ...customPatterns()]);
      setStatus(`Saved pattern "${pattern.name}".`);
    }

    function addCustomPattern(patternId) {
      const pattern = customPatterns().find(item => item.id === patternId);
      if (!pattern) return;
      withHistory("Pattern", () => {
        const idMap = new Map();
        const bounds = boardBounds(state.nodes);
        const startX = Math.min(boardSize.width - 800, Math.max(160, bounds.x + bounds.width + 120));
        const startY = Math.min(boardSize.height - 700, Math.max(180, bounds.y + 80));
        (pattern.nodes || []).forEach(patternNode => {
          const cloned = JSON.parse(JSON.stringify(patternNode));
          const oldId = cloned.id;
          cloned.id = uid("node");
          cloned.x = startX + (Number.isFinite(cloned.x) ? cloned.x : 0);
          cloned.y = startY + (Number.isFinite(cloned.y) ? cloned.y : 0);
          cloned.details = normalizeDetails(cloned.type, cloned.details);
          idMap.set(oldId, cloned.id);
          state.nodes.push(cloned);
        });
        (pattern.edges || []).forEach(patternEdge => {
          if (!idMap.has(patternEdge.from) || !idMap.has(patternEdge.to)) return;
          state.edges.push({
            ...patternEdge,
            id: uid("edge"),
            from: idMap.get(patternEdge.from),
            to: idMap.get(patternEdge.to)
          });
        });
        Object.entries(pattern.boards || {}).forEach(([oldAreaId, boardData]) => {
          if (!idMap.has(oldAreaId)) return;
          state.boards[idMap.get(oldAreaId)] = cloneBoardWithNewIds(boardData);
        });
        (pattern.relationships || []).forEach(relationship => {
          const cloned = JSON.parse(JSON.stringify(relationship));
          cloned.id = uid("rel");
          cloned.from = idMap.get(cloned.from) || cloned.from;
          state.relationships.push(cloned);
        });
        state.selectedNodeId = idMap.values().next().value || null;
        render();
        save();
      });
      setStatus(`Added pattern "${pattern.name}".`);
    }

    function deleteCustomPattern(patternId) {
      writeCustomPatterns(customPatterns().filter(pattern => pattern.id !== patternId));
      setStatus("Deleted custom pattern.");
    }

    function renderCustomPatterns() {
      const group = document.getElementById("customPatternsGroup");
      const container = document.getElementById("customPatterns");
      if (!group || !container) return;
      const patterns = customPatterns();
      group.style.display = patterns.length ? "grid" : "none";
      container.innerHTML = patterns.map(pattern => `
        <div class="saved-item">
          <button class="starter-card" data-custom-pattern="${pattern.id}">
            <strong>${escapeHtml(pattern.name)}</strong>
            <span>${(pattern.nodes || []).length} objects, ${(pattern.edges || []).length} links</span>
          </button>
          <button data-delete-pattern="${pattern.id}" class="danger" title="Delete pattern" aria-label="Delete ${escapeAttr(pattern.name)}">Del</button>
        </div>
      `).join("");
      container.querySelectorAll("[data-custom-pattern]").forEach(button => {
        button.addEventListener("click", () => addCustomPattern(button.dataset.customPattern));
      });
      container.querySelectorAll("[data-delete-pattern]").forEach(button => {
        button.addEventListener("click", () => deleteCustomPattern(button.dataset.deletePattern));
      });
    }

    function cloneBoardWithNewIds(boardData) {
      const idMap = new Map();
      const nodes = (boardData.nodes || []).map(node => {
        const cloned = JSON.parse(JSON.stringify(node));
        idMap.set(cloned.id, uid("node"));
        cloned.id = idMap.get(node.id);
        cloned.details = normalizeDetails(cloned.type, cloned.details);
        return cloned;
      });
      const edges = (boardData.edges || [])
        .filter(edge => idMap.has(edge.from) && idMap.has(edge.to))
        .map(edge => ({
          ...JSON.parse(JSON.stringify(edge)),
          id: uid("edge"),
          from: idMap.get(edge.from),
          to: idMap.get(edge.to)
        }));
      return {
        title: boardData.title || "Detail Board",
        nodes,
        edges
      };
    }

    function duplicateSelected() {
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      if (edge) {
        pushHistory("Duplicate");
        state.edges.push({ ...edge, id: uid("edge") });
        render();
        save();
        setStatus("Duplicated edge.");
        return;
      }
      const selected = state.nodes.find(item => item.id === state.selectedNodeId);
      if (!selected) {
        setStatus("Select an object first.");
        return;
      }
      pushHistory("Duplicate");
      const component = selected.type === "area" ? connectedComponentFrom(selected.id) : {
        nodes: [selected],
        edges: [],
        boards: selected.type === "area" && state.boards[selected.id] ? { [selected.id]: state.boards[selected.id] } : {}
      };
      const idMap = new Map();
      component.nodes.forEach(node => {
        const cloned = JSON.parse(JSON.stringify(node));
        idMap.set(node.id, uid("node"));
        cloned.id = idMap.get(node.id);
        cloned.x += 46;
        cloned.y += 46;
        cloned.details = normalizeDetails(cloned.type, cloned.details);
        state.nodes.push(cloned);
      });
      component.edges.forEach(edgeItem => {
        if (!idMap.has(edgeItem.from) || !idMap.has(edgeItem.to)) return;
        state.edges.push({
          ...JSON.parse(JSON.stringify(edgeItem)),
          id: uid("edge"),
          from: idMap.get(edgeItem.from),
          to: idMap.get(edgeItem.to)
        });
      });
      Object.entries(component.boards || {}).forEach(([oldAreaId, boardData]) => {
        if (!idMap.has(oldAreaId)) return;
        state.boards[idMap.get(oldAreaId)] = cloneBoardWithNewIds(boardData);
      });
      state.selectedNodeId = idMap.get(selected.id) || null;
      state.selectedEdgeId = null;
      render();
      save();
      setStatus(selected.type === "area" ? "Duplicated area with contained context." : "Duplicated object.");
    }

    function selectedObjectPayload() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      if (node) {
        const payload = { node: JSON.parse(JSON.stringify(node)) };
        if (node.type === "area" && state.boards[node.id]) payload.board = state.boards[node.id];
        return payload;
      }
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      return edge ? { edge: JSON.parse(JSON.stringify(edge)) } : null;
    }

    function copySelectedJson() {
      const payload = selectedObjectPayload();
      if (!payload) {
        setStatus("Select an object first.");
        return;
      }
      copyText(JSON.stringify(payload, null, 2));
    }

    function copySelectedComponentJson() {
      if (!state.selectedNodeId) {
        setStatus("Select a node or area first.");
        return;
      }
      copyText(JSON.stringify(connectedComponentFrom(state.selectedNodeId), null, 2));
    }

    function quickAddToken(node) {
      return `${node.label}[${node.type || "store"}${node.subtype ? `:${node.subtype}` : ""}]`;
    }

    function copySelectedQuickAdd() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      if (node) {
        copyText(quickAddToken(node));
        return;
      }
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      if (!edge) {
        setStatus("Select an object first.");
        return;
      }
      const from = state.nodes.find(item => item.id === edge.from);
      const to = state.nodes.find(item => item.id === edge.to);
      if (!from || !to) return;
      const arrow = edge.kind && edge.kind !== "flow" ? ` -${edge.kind}-> ` : " -> ";
      copyText(`${quickAddToken(from)}${arrow}${quickAddToken(to)}`);
    }

    function toBoardJson() {
      syncAllPromotedOverviewNodes();
      const overview = overviewBoard();
      const detailBoards = {};
      Object.entries(state.boards).forEach(([key, boardData]) => {
        if (key === "__overview__") return;
        detailBoards[key] = boardData;
      });
      return JSON.stringify({
        schemaVersion: 2,
        title: state.title,
        nodes: overview.nodes,
        edges: overview.edges,
        relationships: state.relationships,
        boards: detailBoards
      }, null, 2);
    }

    function importBoardJson(text, options = {}) {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error("JSON must include nodes and edges arrays.");
      }
      if (!options.skipHistory) pushHistory("Import");
      state.schemaVersion = Number.isFinite(parsed.schemaVersion) ? parsed.schemaVersion : 1;
      state.title = parsed.title || "Mock system design board";
      state.activeAreaId = null;
      state.relationships = normalizeRelationships(parsed.relationships);
      const importedOverview = normalizeBoard(parsed);
      state.boards = {
        __overview__: {
          title: "Pipeline Overview",
          nodes: importedOverview.nodes,
          edges: importedOverview.edges
        }
      };
      if (parsed.boards && typeof parsed.boards === "object") {
        Object.entries(parsed.boards).forEach(([key, boardData]) => {
          const normalized = normalizeBoard(boardData || {});
          state.boards[key] = {
            title: String(boardData?.title || overviewNode(key)?.label || "Detail Board"),
            nodes: normalized.nodes,
            edges: normalized.edges
          };
        });
      }
      state.nodes = state.boards.__overview__.nodes;
      state.edges = state.boards.__overview__.edges;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.pendingLinkFrom = null;
      render();
      save();
    }

    function normalizeBoard(boardData) {
      const rawNodes = Array.isArray(boardData.nodes) ? boardData.nodes : [];
      const rawEdges = Array.isArray(boardData.edges) ? boardData.edges : [];
      const nodes = rawNodes.map((node, index) => ({
        id: node.id || uid("node"),
        label: String(node.label || `Node ${index + 1}`),
        type: nodeTypes.includes(node.type) ? node.type : inferType(node.label || "", index),
        subtype: typeof node.subtype === "string" ? node.subtype : (typeof node.details?.subtype === "string" ? node.details.subtype : ""),
        parentId: typeof node.parentId === "string" ? node.parentId : "",
        notes: String(node.notes || ""),
        x: Number.isFinite(node.x) ? node.x : 120 + index * 220,
        y: Number.isFinite(node.y) ? node.y : 140,
        width: Number.isFinite(node.width) ? node.width : undefined,
        height: Number.isFinite(node.height) ? node.height : undefined,
        columns: String(node.columns || ""),
        grain: String(node.grain || ""),
        primaryKey: String(node.primaryKey || ""),
        foreignKeys: String(node.foreignKeys || ""),
        timestamps: String(node.timestamps || ""),
        tests: String(node.tests || ""),
        details: normalizeDetails(nodeTypes.includes(node.type) ? node.type : inferType(node.label || "", index), {
          ...node.details,
          subtype: typeof node.subtype === "string" ? node.subtype : (typeof node.details?.subtype === "string" ? node.details.subtype : "")
        })
      }));
      nodes.forEach(node => {
        node.details = normalizeDetails(node.type, node.details);
        if (node.type !== "table") return;
        const tableMeta = defaultTableMeta(node.label);
        if (!node.columns) node.columns = defaultColumns(node.label);
        if (!node.grain) node.grain = tableMeta.grain;
        if (!node.primaryKey) node.primaryKey = tableMeta.primaryKey;
        if (!node.foreignKeys) node.foreignKeys = tableMeta.foreignKeys;
        if (!node.timestamps) node.timestamps = tableMeta.timestamps;
        if (!node.tests) node.tests = tableMeta.tests;
      });
      const nodeIds = new Set(nodes.map(node => node.id));
      const edges = rawEdges
        .filter(edge => nodeIds.has(edge.from) && nodeIds.has(edge.to))
        .map(edge => ({
          id: edge.id || uid("edge"),
          from: edge.from,
          to: edge.to,
          label: String(edge.label || ""),
          kind: edgeKinds.includes(edge.kind) ? edge.kind : "flow"
        }));
      return { nodes, edges };
    }

    function normalizeRelationships(relationships = []) {
      if (!Array.isArray(relationships)) return [];
      return relationships
        .filter(item => item && typeof item === "object")
        .map((item, index) => ({
          id: String(item.id || uid("rel")),
          type: String(item.type || "relates"),
          from: String(item.from || ""),
          targets: Array.isArray(item.targets) ? item.targets : [],
          display: item.display && typeof item.display === "object" ? item.display : { mode: "rollup", label: "" },
          notes: String(item.notes || "")
        }))
        .filter(item => item.from || item.targets.length || item.id || index >= 0);
    }

    function toMermaid() {
      return toMermaidForBoard(state.nodes, state.edges);
    }

    function toMermaidForBoard(nodes, edges) {
      const idMap = new Map();
      nodes.forEach((node, index) => {
        idMap.set(node.id, `n${index + 1}`);
      });

      const lines = ["flowchart LR"];
      nodes.forEach(node => {
        const id = idMap.get(node.id);
        lines.push(`    ${id}["${escapeMermaid(node.label)}"]`);
      });
      edges.forEach(edge => {
        const from = idMap.get(edge.from);
        const to = idMap.get(edge.to);
        if (!from || !to) return;
        const kind = edgeKinds.includes(edge.kind) ? edge.kind : "flow";
        const label = [kind !== "flow" ? kind : "", edge.label || ""].filter(Boolean).join(": ");
        if (label) {
          lines.push(`    ${from} -->|"${escapeMermaid(label)}"| ${to}`);
        } else {
          lines.push(`    ${from} --> ${to}`);
        }
      });
      return lines.join("\n");
    }

    function buildHandoffPrompt() {
      const instruction = document.getElementById("aiInstruction").value.trim() || "Clean up this diagram into a clearer mock system design whiteboard. Preserve my design intent. Add only nodes or edges that I explicitly ask for. Return updated board JSON first, then a short explanation.";
      return `${instruction}

Rules:
- Preserve node labels unless a cleanup is obvious.
- Keep the board JSON schema exactly: schemaVersion, title, nodes, edges, relationships, boards.
- Valid node types: source, contract, ingest, store, orchestrate, transform, quality, table, metric, catalog, serve, monitor, area.
- Nodes may include subtype and parentId. Preferred subtypes include dbt.project, dbt.model, dbt.snapshot, dbt.seed, dbt.source, dbt.test, dbt.metric, airflow.dag, airflow.task_group, airflow.task, and airflow.sensor.
- Table nodes may include a columns string with one column per line, such as "order_id string".
- Table nodes may include grain, primaryKey, foreignKeys, timestamps, and tests.
- Nodes may include optional details for documentation fields. Preserve existing details unless asked to clean them up.
- Area nodes may include width, height, subtype, and details.areaKind. Valid areaKind values: ${areaKinds.join(", ")}.
- Area nodes can own nested detail boards in the top-level boards object, keyed by area node id.
- Detail-board nodes may include details.promotedToOverview. Promoted nodes can roll up as compact overview summary cards with promotedFromArea and promotedFromNode.
- Edges may include kind. Valid edge kinds: ${edgeKinds.join(", ")}.
- Use visual edges for flow, lineage, and execution. Use semantic edge kinds or relationships for ownership, tests, monitors, and governance instead of drawing misleading data-flow arrows.
- Use x/y coordinates for a left-to-right layout.
- Do not add design assumptions that are not in my instruction or current board.

Current board JSON:

${toBoardJson()}`;
    }

    function loadTrailshop() {
      withHistory("TrailShop", () => {
        state.title = "TrailShop daily sales pipeline";
        state.activeAreaId = null;
        state.boards = {
          __overview__: {
            title: "Pipeline Overview",
            nodes: [],
            edges: []
          }
        };
        state.nodes = [];
        state.edges = [];
        const pg = addNode("PostgreSQL read replica", "source", "orders, order_items, products", 90, 120);
        const s3 = addNode("S3 marketing CSV", "source", "daily campaign_metrics.csv", 90, 280);
        const api = addNode("Payment processor API", "source", "payments and refunds", 90, 440);
        const airflow = addNode("Airflow extract", "ingest", "timestamp watermark plus buffer", 350, 120);
        const snowpipe = addNode("Snowpipe", "ingest", "S3 event/SQS load", 350, 280);
        const fivetran = addNode("Fivetran", "ingest", "managed connector", 350, 440);
        const raw = addNode("Snowflake raw", "store", "append-only or reloaded raw tables", 610, 280);
        const dbt = addNode("dbt", "transform", "tests, dedup, full-refresh models", 870, 280);
        const gold = addNode("Gold reporting models", "store", "daily sales, category, refunds", 1130, 280);
        const dashboard = addNode("Dashboard", "serve", "morning business reporting", 1390, 280);
        const freshness = addNode("Freshness status", "monitor", "warn/block policy by dataset", 1130, 450);

        [
          [pg, airflow], [s3, snowpipe], [api, fivetran],
          [airflow, raw], [snowpipe, raw], [fivetran, raw],
          [raw, dbt], [dbt, gold], [gold, dashboard], [dbt, freshness]
        ].forEach(([from, to]) => addEdge(from.id, to.id));
        state.selectedNodeId = null;
        render();
        save();
      });
      setStatus("Loaded TrailShop. Undo is available.");
    }

    function loadStarter(key) {
      const starter = starterByKey(key);
      if (!starter) {
        setStatus("Starter bundle not loaded. Refresh the page, then try again.");
        return;
      }
      try {
        importBoardJson(JSON.stringify(starter.board));
        placeOverviewInCanvasCenter();
        fitBoard();
        setStatus(`Loaded ${starter.label}.`);
      } catch (error) {
        setStatus(`Starter failed to load: ${error.message}`);
      }
    }

    function placeOverviewInCanvasCenter() {
      if (state.activeAreaId) return;
      const bounds = boardBounds(state.nodes);
      const currentCenterX = bounds.x + bounds.width / 2;
      const currentCenterY = bounds.y + bounds.height / 2;
      const targetCenterX = boardSize.width / 2;
      const targetCenterY = boardSize.height / 2 + 120;
      let dx = targetCenterX - currentCenterX;
      let dy = targetCenterY - currentCenterY;
      const minX = Math.min(...state.nodes.map(node => node.x));
      const minY = Math.min(...state.nodes.map(node => node.y));
      if (minX + dx < 120) dx = 120 - minX;
      if (minY + dy < 220) dy = 220 - minY;
      state.nodes.forEach(node => {
        node.x += dx;
        node.y += dy;
      });
      persistActiveBoard();
      render();
      save();
    }

    function starterByKey(key) {
      const bundle = window.WHITEBOARD_STARTERS || starterBoards || {};
      if (bundle[key]) return bundle[key];
      const seeded = savedBoards().find(item => item.id === `starter_${key}`);
      if (seeded?.board) {
        return {
          label: seeded.name || starterLabels[key] || key,
          board: seeded.board
        };
      }
      return null;
    }

    function save() {
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveNow, 180);
    }

    function saveNow() {
      if (saveTimer) {
        window.clearTimeout(saveTimer);
        saveTimer = null;
      }
      localStorage.setItem("mockSystemDesignWhiteboard", toBoardJson());
      saveUiState();
    }

    function saveUiState() {
      localStorage.setItem("mockSystemDesignWhiteboardUi", JSON.stringify({
        mode: state.mode,
        checklist: state.checklist,
        ui: state.ui
      }));
    }

    function loadUiState() {
      try {
        const saved = JSON.parse(localStorage.getItem("mockSystemDesignWhiteboardUi") || "{}");
        if (saved.mode === "interview" || saved.mode === "docs") state.mode = saved.mode;
        if (saved.checklist && typeof saved.checklist === "object") state.checklist = saved.checklist;
        if (saved.ui && typeof saved.ui === "object") {
          state.ui = {
            ...state.ui,
            leftCollapsed: Boolean(saved.ui.leftCollapsed),
            rightCollapsed: Boolean(saved.ui.rightCollapsed),
            focusCanvas: Boolean(saved.ui.focusCanvas),
            coachingMode: ["quiet", "full", "off"].includes(saved.ui.coachingMode) ? saved.ui.coachingMode : state.ui.coachingMode
          };
        }
      } catch {
        localStorage.removeItem("mockSystemDesignWhiteboardUi");
      }
    }

    function savedBoards() {
      try {
        return JSON.parse(localStorage.getItem("mockSystemDesignWhiteboardSnapshots") || "[]");
      } catch {
        return [];
      }
    }

    function writeSavedBoards(items) {
      localStorage.setItem("mockSystemDesignWhiteboardSnapshots", JSON.stringify(items));
      savedBoardsDirty = true;
      renderSavedBoards();
    }

    function seedStarterSnapshots() {
      const bundle = window.WHITEBOARD_STARTERS || starterBoards || {};
      if (!Object.keys(bundle).length) {
        setStatus("Starter bundle not loaded. Refresh the page if sample starters are missing.");
      }
    }

    function saveBoardSnapshot() {
      const fallback = state.title || "Untitled board";
      const name = window.prompt("Save board as", fallback);
      if (!name) return;
      const items = savedBoards();
      const snapshot = {
        id: uid("saved"),
        name,
        savedAt: new Date().toISOString(),
        board: JSON.parse(toBoardJson())
      };
      items.unshift(snapshot);
      writeSavedBoards(items.slice(0, 12));
      setStatus("Board saved.");
    }

    function renderSavedBoards() {
      const container = document.getElementById("savedBoards");
      if (!container) return;
      const items = savedBoards().filter(item => !item.id.startsWith("starter_"));
      if (!items.length) {
        container.innerHTML = '<p class="hint">No saved boards yet.</p>';
        savedBoardsDirty = false;
        return;
      }
      const renderItems = list => list.map(item => `
        <div class="saved-item">
          <div class="saved-name" title="${escapeAttr(item.name)}">${escapeHtml(item.name)}</div>
          <button data-load-saved="${item.id}" title="Load saved board" aria-label="Load ${escapeAttr(item.name)}">Load</button>
          <button data-delete-saved="${item.id}" class="danger" title="Delete saved board" aria-label="Delete ${escapeAttr(item.name)}">Del</button>
        </div>
      `).join("");
      container.innerHTML = [
        '<p class="saved-subtitle">Your snapshots</p>',
        renderItems(items)
      ].join("");
      container.querySelectorAll("[data-load-saved]").forEach(button => {
        button.addEventListener("click", () => {
          const selected = savedBoards().find(item => item.id === button.dataset.loadSaved);
          if (!selected) return;
          importBoardJson(JSON.stringify(selected.board));
          setStatus("Loaded saved board.");
        });
      });
      container.querySelectorAll("[data-delete-saved]").forEach(button => {
        button.addEventListener("click", () => {
          writeSavedBoards(savedBoards().filter(item => item.id !== button.dataset.deleteSaved));
          setStatus("Deleted saved board.");
        });
      });
      savedBoardsDirty = false;
    }

    function load() {
      const saved = localStorage.getItem("mockSystemDesignWhiteboard");
      if (!saved) return;
      try {
        importBoardJson(saved, { skipHistory: true });
      } catch {
        localStorage.removeItem("mockSystemDesignWhiteboard");
      }
    }

    async function copyText(text) {
      await navigator.clipboard.writeText(text);
      setStatus("Copied.");
    }

    function downloadJson() {
      const isMarkdown = state.exportMode === "debrief" || state.exportMode === "docs";
      const content = state.exportMode === "debrief" ? toDebriefMarkdown() : state.exportMode === "docs" ? toDocumentationMarkdown() : toBoardJson();
      const blob = new Blob([content], { type: isMarkdown ? "text/markdown" : "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slugify(state.title || "whiteboard")}.${isMarkdown ? "md" : "json"}`;
      link.click();
      URL.revokeObjectURL(url);
    }

    function slugify(text) {
      return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "whiteboard";
    }

    function escapeHtml(text) {
      return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);
    }

    function escapeAttr(text) {
      return escapeHtml(text).replace(/\n/g, " ");
    }

    function escapeMermaid(text) {
      return String(text).replace(/"/g, "'").replace(/\n/g, "<br/>");
    }

    function setMode(mode) {
      state.mode = mode;
      render();
      saveUiState();
    }

    function setExportMode(mode) {
      state.exportMode = mode;
      updateExports();
    }

    function setCoachingMode(mode) {
      state.ui.coachingMode = ["quiet", "full", "off"].includes(mode) ? mode : "quiet";
      renderNudges();
      saveUiState();
      setStatus(`Coaching ${state.ui.coachingMode}.`);
    }

    function toggleLeftPanel() {
      state.ui.focusCanvas = false;
      state.ui.leftCollapsed = !state.ui.leftCollapsed;
      updateChromeUi();
      saveUiState();
      scheduleMinimapRender();
    }

    function toggleRightPanel() {
      state.ui.focusCanvas = false;
      state.ui.rightCollapsed = !state.ui.rightCollapsed;
      updateChromeUi();
      saveUiState();
      scheduleMinimapRender();
    }

    function toggleFocusCanvas() {
      state.ui.focusCanvas = !state.ui.focusCanvas;
      updateChromeUi();
      saveUiState();
      scheduleMinimapRender();
    }

    function quickAddDocs() {
      return `# Quick Add Syntax

Use Quick Add for fast interview sketching.

## Basic Flow

Postgres[source] -batch-> Airflow[ingest] -batch-> raw_orders[table] -> dbt[transform] -> Dashboard[serve]

## Subtypes

dbt Project[area:dbt.project] -builds-> stg_orders[table:dbt.model] -batch-> fct_orders[table:dbt.model]

Airflow DAG[area:airflow.dag] -runs-> extract_source[orchestrate:airflow.task] -runs-> load_raw[orchestrate:airflow.task]

## Rich Data Engineering Flow

Producer API[source] -> Data Contract[contract] -> Contract Check[quality] -> Raw Landing[table] -> Catalog[catalog] -> BI Dashboard[serve]

## Orchestration Flow

Airflow DAG[orchestrate] -> Extract Job[ingest] -batch-> raw_orders[table] -> dbt Tests[quality] -> mart_orders[table]

## Node Types

- source
- contract
- ingest
- store
- orchestrate
- transform
- table
- quality
- metric
- catalog
- serve
- monitor
- area

## Edge Types

- -> creates a default flow edge
- -batch-> scheduled or batch movement
- -stream-> streaming movement
- -cdc-> change-data-capture movement
- -api-> API movement
- -file-> file delivery
- -event-> event notification
- -owns-> ownership or containment
- -runs-> orchestration execution
- -builds-> build responsibility, often dbt
- -tests-> test coverage or gating
- -monitors-> operational monitoring
- -governs-> governance/catalog/control
- -belongs-> membership without implying flow

## Tips

- Put one flow per line.
- Reuse the same node label to connect more edges to an existing card.
- Use table cards for schemas and grain once the design moves into modeling.
- Use areas for dbt projects, Airflow DAGs, task groups, platforms, domains, and ownership boundaries.
- For richer imports, use Copy AI Handoff and ask Codex to return board JSON.`;
    }

    function showQuickAddDocs() {
      state.ui.focusCanvas = false;
      state.ui.rightCollapsed = false;
      updateChromeUi();
      exportText.value = quickAddDocs();
      setStatus("Showing Quick Add docs.");
    }

    function openPalette() {
      const backdrop = document.getElementById("paletteBackdrop");
      backdrop.classList.add("open");
      backdrop.setAttribute("aria-hidden", "false");
      document.getElementById("paletteInput").value = "";
      renderPalette("");
      document.getElementById("paletteInput").focus();
    }

    function closePalette() {
      const backdrop = document.getElementById("paletteBackdrop");
      backdrop.classList.remove("open");
      backdrop.setAttribute("aria-hidden", "true");
    }

    function renderPalette(query) {
      const normalized = query.trim().toLowerCase();
      const matches = commandActions
        .filter(action => !normalized || `${action.label} ${action.hint}`.toLowerCase().includes(normalized))
        .slice(0, 12);
      const container = document.getElementById("paletteResults");
      container.innerHTML = matches.map(action => `
        <button class="palette-item" data-command="${action.id}">
          <strong>${escapeHtml(action.label)}</strong>
          <span>${escapeHtml(action.hint)}</span>
        </button>
      `).join("");
      container.querySelectorAll("[data-command]").forEach(button => {
        button.addEventListener("click", () => {
          const action = commandActions.find(item => item.id === button.dataset.command);
          if (!action) return;
          closePalette();
          action.run();
        });
      });
    }

    function togglePresentation() {
      const app = document.getElementById("app");
      app.classList.toggle("presentation");
      document.getElementById("presentationMode").textContent = app.classList.contains("presentation") ? "Exit" : "Present";
    }

    function nodeAtPoint(clientX, clientY, excludedId) {
      const elements = document.elementsFromPoint(clientX, clientY);
      const nodeEl = elements.find(element => element.classList?.contains("node") && element.dataset.id && element.dataset.id !== excludedId);
      if (!nodeEl) return null;
      return state.nodes.find(item => item.id === nodeEl.dataset.id) || null;
    }

    document.getElementById("boardTitle").addEventListener("input", event => {
      state.title = event.target.value;
      updateExports();
      save();
    });
    document.getElementById("addNode").addEventListener("click", () => addNode("New node", "store", "", 160 + state.nodes.length * 20, 160 + state.nodes.length * 20));
    document.getElementById("addTable").addEventListener("click", () => addNode("new_table", "table", "grain: one row per ...", 180 + state.nodes.length * 20, 180 + state.nodes.length * 20));
    document.getElementById("addArea").addEventListener("click", () => addNode("Area", "area", "", 70, 100, { width: 340, height: 280, details: { areaKind: "generic" } }));
    document.getElementById("addSourceArea").addEventListener("click", () => addNode("Source", "area", "", 50, 90, { width: 240, height: 520, details: { areaKind: "source" } }));
    document.getElementById("addCloudArea").addEventListener("click", () => addNode("Cloud", "area", "", 310, 90, { width: 620, height: 520, details: { areaKind: "ingestion" } }));
    document.getElementById("addWarehouseArea").addEventListener("click", () => addNode("Data Warehouse", "area", "", 950, 90, { width: 560, height: 520, details: { areaKind: "warehouse" } }));
    document.getElementById("autoLayout").addEventListener("click", autoLayout);
    document.getElementById("layoutSwimlanes").addEventListener("click", layoutSwimlanes);
    document.getElementById("layoutStar").addEventListener("click", layoutStarModel);
    document.getElementById("saveComponentPattern").addEventListener("click", saveSelectedComponentPattern);
    document.getElementById("showQuickAddDocs").addEventListener("click", showQuickAddDocs);
    document.getElementById("goOverview").addEventListener("click", exitToOverview);
    document.getElementById("toggleLeftPanel").addEventListener("click", toggleLeftPanel);
    document.getElementById("toggleRightPanel").addEventListener("click", toggleRightPanel);
    document.getElementById("focusCanvas").addEventListener("click", toggleFocusCanvas);
    document.getElementById("fitBoard").addEventListener("click", fitBoard);
    document.getElementById("fitSelected").addEventListener("click", fitSelected);
    document.getElementById("undoAction").addEventListener("click", undoLastAction);
    document.getElementById("openPalette").addEventListener("click", openPalette);
    document.getElementById("modeInterview").addEventListener("click", () => setMode("interview"));
    document.getElementById("modeDocs").addEventListener("click", () => setMode("docs"));
    document.getElementById("linkMode").addEventListener("click", () => {
      state.linkMode = !state.linkMode;
      state.pendingLinkFrom = null;
      render();
    });
    document.getElementById("deleteSelected").addEventListener("click", deleteSelected);
    document.getElementById("quickAdd").addEventListener("click", quickAdd);
    document.getElementById("loadTrailshop").addEventListener("click", loadTrailshop);
    document.querySelectorAll("[data-load-starter]").forEach(button => {
      button.addEventListener("click", () => loadStarter(button.dataset.loadStarter));
    });
    document.querySelectorAll("[data-template]").forEach(button => {
      button.addEventListener("click", () => addTemplateNode(button.dataset.template));
    });
    document.querySelectorAll("[data-special-template]").forEach(button => {
      button.addEventListener("click", () => addSpecialTemplateNode(button.dataset.specialTemplate));
    });
    document.querySelectorAll("[data-pattern]").forEach(button => {
      button.addEventListener("click", () => addPattern(button.dataset.pattern));
    });
    document.getElementById("coachingMode").addEventListener("change", event => setCoachingMode(event.target.value));
    document.getElementById("saveBoardSnapshot").addEventListener("click", saveBoardSnapshot);
    document.getElementById("clearBoard").addEventListener("click", () => {
      withHistory("Clear", () => {
        state.nodes = [];
        state.edges = [];
        if (!state.activeAreaId) {
          state.boards = {
            __overview__: {
              title: "Pipeline Overview",
              nodes: state.nodes,
              edges: state.edges
            }
          };
        } else {
          state.boards[state.activeAreaId] = {
            title: overviewNode(state.activeAreaId)?.label || "Detail Board",
            nodes: state.nodes,
            edges: state.edges
          };
        }
        state.selectedNodeId = null;
        state.selectedEdgeId = null;
        render();
        save();
      });
      setStatus("Cleared board. Undo is available.");
    });
    document.getElementById("showJson").addEventListener("click", () => {
      setExportMode("json");
    });
    document.getElementById("showMermaid").addEventListener("click", () => {
      setExportMode("mermaid");
    });
    document.getElementById("showDebrief").addEventListener("click", () => {
      setExportMode("debrief");
    });
    document.getElementById("showDocs").addEventListener("click", () => {
      setExportMode("docs");
    });
    document.getElementById("copyExport").addEventListener("click", () => copyText(exportText.value));
    document.getElementById("copyMermaid").addEventListener("click", () => copyText(toMermaid()));
    document.getElementById("copyHandoff").addEventListener("click", () => copyText(buildHandoffPrompt()));
    document.getElementById("presentationMode").addEventListener("click", togglePresentation);
    document.getElementById("buildHandoff").addEventListener("click", () => {
      exportText.value = buildHandoffPrompt();
      copyText(exportText.value);
    });
    document.getElementById("downloadJson").addEventListener("click", downloadJson);
    document.getElementById("importJson").addEventListener("click", () => {
      try {
        importBoardJson(document.getElementById("importText").value);
        setStatus("Imported board JSON.");
      } catch (error) {
        setStatus(error.message);
      }
    });
    document.getElementById("zoomIn").addEventListener("click", () => {
      state.zoom = Math.min(1.4, state.zoom + 0.1);
      render();
    });
    document.getElementById("zoomOut").addEventListener("click", () => {
      state.zoom = Math.max(0.22, state.zoom - 0.1);
      render();
    });
    document.getElementById("resetView").addEventListener("click", () => {
      state.zoom = 1;
      render();
    });
    document.getElementById("minimapSvg").addEventListener("click", event => {
      const rect = event.currentTarget.getBoundingClientRect();
      const boardX = ((event.clientX - rect.left) / rect.width) * boardSize.width;
      const boardY = ((event.clientY - rect.top) / rect.height) * boardSize.height;
      centerCanvasOn(boardX, boardY);
    });
    canvas.addEventListener("scroll", scheduleMinimapRender, { passive: true });
    window.addEventListener("beforeunload", saveNow);
    document.getElementById("paletteInput").addEventListener("input", event => renderPalette(event.target.value));
    document.getElementById("paletteInput").addEventListener("keydown", event => {
      if (event.key === "Enter") {
        const first = document.querySelector("[data-command]");
        if (first) first.click();
      }
      if (event.key === "Escape") closePalette();
    });
    document.getElementById("paletteBackdrop").addEventListener("click", event => {
      if (event.target.id === "paletteBackdrop") closePalette();
    });

    document.addEventListener("mousemove", event => {
      if (resize) {
        const node = state.nodes.find(item => item.id === resize.id);
        if (!node) return;
        node.width = Math.max(minNodeWidth(node), resize.width + (event.clientX - resize.startX) / state.zoom);
        node.height = Math.max(minNodeHeight(node), resize.height + (event.clientY - resize.startY) / state.zoom);
        updateNodeDom(node);
        renderEdges();
        updateExports();
        return;
      }
      if (!drag) return;
      const node = state.nodes.find(item => item.id === drag.id);
      if (!node) return;
      const deltaX = (event.clientX - drag.startX) / state.zoom;
      const deltaY = (event.clientY - drag.startY) / state.zoom;
      node.x = Math.max(20, drag.nodeX + deltaX);
      node.y = Math.max(80, drag.nodeY + deltaY);
      (drag.contained || []).forEach(item => {
        const child = state.nodes.find(nodeItem => nodeItem.id === item.id);
        if (!child) return;
        child.x = Math.max(20, item.x + deltaX);
        child.y = Math.max(80, item.y + deltaY);
        const childEl = board.querySelector(`[data-id="${child.id}"]`);
        if (childEl) {
          childEl.style.left = `${child.x}px`;
          childEl.style.top = `${child.y}px`;
        }
      });
      renderEdges();
      const el = board.querySelector(`[data-id="${node.id}"]`);
      if (el) {
        el.style.left = `${node.x}px`;
        el.style.top = `${node.y}px`;
      }
    });

    document.addEventListener("mouseup", event => {
      if (connectDrag) {
        const target = nodeAtPoint(event.clientX, event.clientY, connectDrag.from);
        if (target) {
          addEdge(connectDrag.from, target.id);
          setStatus("Link added.");
        }
      }
      if (drag || resize) save();
      drag = null;
      resize = null;
      connectDrag = null;
    });

    document.addEventListener("keydown", event => {
      const tag = document.activeElement.tagName.toLowerCase();
      const typing = tag === "input" || tag === "textarea" || tag === "select";
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
        return;
      }
      if (!typing && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undoLastAction();
        return;
      }
      if (typing) return;
      if (event.key.toLowerCase() === "n") addNode("New node", "store", "", 160 + state.nodes.length * 20, 160 + state.nodes.length * 20);
      if (event.key.toLowerCase() === "t") addTemplateNode("table");
      if (event.key.toLowerCase() === "a") addNode("Area", "area", "", 70, 100, { width: 340, height: 280 });
      if (event.key.toLowerCase() === "l") {
        state.linkMode = !state.linkMode;
        state.pendingLinkFrom = null;
        render();
      }
      if (event.key.toLowerCase() === "f") autoLayout();
      if (event.key.toLowerCase() === "v") fitBoard();
      if (event.key.toLowerCase() === "d") setMode("docs");
      if (event.key === "Escape") {
        closePalette();
        if (document.getElementById("app").classList.contains("presentation")) togglePresentation();
        else if (state.activeAreaId) exitToOverview();
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        if (tag !== "input" && tag !== "textarea") deleteSelected();
      }
    });

    board.addEventListener("click", event => {
      if (event.target === board || event.target === edgesSvg || event.target === emptyState) {
        state.selectedNodeId = null;
        state.selectedEdgeId = null;
        render();
      }
    });

    seedStarterSnapshots();
    loadUiState();
    load();
    render();
    if (!state.nodes.length) {
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
    }
