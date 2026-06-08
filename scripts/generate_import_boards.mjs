import fs from "node:fs";
import path from "node:path";

const root = new URL("..", import.meta.url).pathname;
const trailshopInput =
  process.env.TRAILSHOP_BOARD_JSON ||
  "/Users/ukiahheasley/.codex/attachments/abd29a83-cca3-4e29-bf68-fdcbe83cce39/pasted-text.txt";
const dbtRepo = process.env.ECOMMERCE_DBT_REPO || "/Users/ukiahheasley/Hobby/ecommerce-analytics-dbt";

const outTrailshop = path.join(root, "examples", "trailshop-v2-upgraded.json");
const outDbt = path.join(root, "examples", "ecommerce-analytics-dbt-code-board.json");

const clone = value => JSON.parse(JSON.stringify(value));
const read = file => fs.readFileSync(file, "utf8");
const exists = file => fs.existsSync(file);
const writeJson = (file, value) => fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);

function normalizeText(value) {
  return String(value || "").trim();
}

function relation(id, from, to, kind, label = "", notes = "") {
  return { id, from, to, kind, label, notes };
}

function edge(id, from, to, label = "", kind = "flow") {
  return { id, from, to, label, kind };
}

function setNode(node, patch) {
  if (!node) return;
  const existingDetails = node.details || {};
  Object.assign(node, { ...patch, details: existingDetails });
  node.label = normalizeText(node.label);
  node.details = { ...existingDetails, ...(patch.details || {}) };
}

function enrichDbtModel(node, layer, materialization = "view", extra = {}) {
  setNode(node, {
    type: "table",
    subtype: extra.subtype || "dbt.model",
    notes: extra.notes || node.notes || `${layer} dbt model`,
    details: {
      ...(node.details || {}),
      layer,
      modelLayer: layer,
      materialization,
      framework: "dbt",
      owner: "analytics engineering",
      ...extra.details
    }
  });
  if (!node.grain) node.grain = extra.grain || "one row per model grain";
  if (!node.tests) node.tests = extra.tests || "not_null / unique where applicable";
}

function enrichAirflowTask(node, taskId, operator, extra = {}) {
  setNode(node, {
    type: "orchestrate",
    subtype: extra.subtype || "airflow.task",
    notes: extra.notes || node.notes || "Airflow task",
    details: {
      ...(node.details || {}),
      taskId,
      operator,
      retries: "2",
      triggerRule: "all_success",
      ...extra.details
    }
  });
}

function upgradeTrailshop(savedBoard) {
  const board = clone(savedBoard);
  board.schemaVersion = 2;
  board.title = "Trailshop V2 - Upgraded";
  board.relationships = Array.isArray(board.relationships) ? board.relationships : [];

  const byId = new Map(board.nodes.map(node => [node.id, node]));
  const byLabel = label => board.nodes.find(node => normalizeText(node.label).toLowerCase() === label.toLowerCase());

  const extractArea = byLabel("Extract & Load");
  const snowflakeArea = board.nodes.find(node => normalizeText(node.label).toLowerCase() === "snowflake");
  const airflowDag = byLabel("Airflow DAG");
  const fivetran = byLabel("FiveTran Sync");
  const s3 = byLabel("S3 Campaign Bucket");
  const dbt = byLabel("dbt");
  const stg = byLabel("STG");
  const int = byLabel("INT");
  const marts = byLabel("MRTS");
  const tests = byLabel("dbt tests");
  const metrics = byLabel("Metrics");
  const rawPostgres = byLabel("RAW_Postgres");
  const rawCampaign = byLabel("RAW_Campaign");
  const rawPayments = byLabel("RAW_Payments");
  const consumers = byLabel("Consumers");

  setNode(extractArea, {
    subtype: "airflow.dag",
    notes: "Extract/load boundary owned by Airflow and connector tasks.",
    details: { areaKind: "ingestion", owner: "data-platform", schedule: "daily", status: "detail board captures DAG internals" }
  });
  setNode(snowflakeArea, {
    subtype: "dbt.project",
    notes: "Warehouse boundary with raw landing, dbt-owned models, tests, metrics, and marts.",
    details: { areaKind: "warehouse", owner: "analytics engineering", projectName: "trailshop", status: "dbt owns transform semantics" }
  });
  setNode(airflowDag, {
    subtype: "airflow.dag",
    parentId: extractArea?.id || "",
    notes: "Daily orchestration controller for source extracts and connector gates.",
    details: { schedule: "Daily", dagId: "trailshop_daily_extract_load", owner: "data-platform", criticality: "high" }
  });
  setNode(fivetran, {
    subtype: "connector.fivetran",
    parentId: extractArea?.id || "",
    details: { schedule: "managed sync", replay: "connector history / manual resync", failureMode: "sync delay" }
  });
  setNode(s3, {
    parentId: extractArea?.id || "",
    details: { layer: "landing", loadPattern: "file drop", freshness: "daily" }
  });
  setNode(dbt, {
    type: "area",
    subtype: "dbt.project",
    parentId: snowflakeArea?.id || "",
    notes: "dbt owns staging, intermediate, marts, snapshots, tests, and metrics without requiring ownership edges.",
    width: 600,
    height: 250,
    details: { areaKind: "transformation", projectName: "trailshop", targetSchema: "analytics", owner: "analytics engineering" }
  });
  [stg, int, marts].forEach(node => {
    if (!node) return;
    node.parentId = dbt?.id || "";
    enrichDbtModel(node, node.label.toLowerCase() === "mrts" ? "mart" : node.label.toLowerCase(), "table");
  });
  [rawPostgres, rawCampaign, rawPayments].forEach(node => {
    if (!node) return;
    node.parentId = snowflakeArea?.id || "";
    setNode(node, { details: { layer: "raw", loadPattern: "append/merge", freshness: "daily" } });
  });
  setNode(tests, {
    subtype: "dbt.test",
    parentId: dbt?.id || snowflakeArea?.id || "",
    notes: "dbt tests grouped by staging, intermediate, mart, and source freshness checks.",
    details: { areaKind: "observability", owner: "analytics engineering", status: "definitions in detail board" }
  });
  setNode(metrics, {
    subtype: "dbt.metric",
    parentId: dbt?.id || snowflakeArea?.id || "",
    notes: "Semantic metric definitions that expose mart measures to consumers.",
    details: { areaKind: "semantic", owner: "analytics engineering", status: "definitions in detail board" }
  });
  setNode(consumers, {
    details: { areaKind: "serving", owner: "analytics", status: "dashboard and downstream surfaces" }
  });

  board.edges = board.edges.map(item => {
    const out = { ...item };
    if (out.from === airflowDag?.id) out.kind = "runs";
    if (out.from === fivetran?.id) out.kind = "runs";
    if (out.from === dbt?.id || out.to === dbt?.id) out.kind = "builds";
    if ([stg?.id, int?.id, marts?.id].includes(out.from) || [stg?.id, int?.id, marts?.id].includes(out.to)) out.kind = "builds";
    if (out.label === "Truncate & Load") out.kind = "batch";
    if (out.label === "Append" || out.label === "Sync") out.kind = "batch";
    return out;
  });

  const rels = [
    [extractArea, airflowDag, "owns", "Airflow DAG boundary"],
    [extractArea, fivetran, "owns", "connector sync belongs to extract/load"],
    [extractArea, s3, "owns", "landing bucket belongs to extract/load"],
    [snowflakeArea, dbt, "owns", "dbt project in Snowflake"],
    [dbt, stg, "owns", "dbt owns staging models"],
    [dbt, int, "owns", "dbt owns intermediate models"],
    [dbt, marts, "owns", "dbt owns marts"],
    [dbt, tests, "tests", "tests grouped separately"],
    [dbt, metrics, "governs", "metrics defined from dbt marts"],
    [tests, stg, "tests", "staging tests"],
    [tests, int, "tests", "intermediate tests"],
    [tests, marts, "tests", "mart tests"],
    [metrics, marts, "governs", "metrics are served from marts"]
  ];
  board.relationships.push(
    ...rels
      .filter(([from, to]) => from?.id && to?.id)
      .map(([from, to, kind, label], index) => relation(`rel_trail_${index + 1}`, from.id, to.id, kind, label))
  );

  upgradeTrailshopExtractDetail(board, extractArea?.id);
  upgradeTrailshopSnowflakeDetail(board, snowflakeArea?.id);
  if (tests?.id) board.boards[tests.id] = trailshopTestsBoard();
  if (metrics?.id) board.boards[metrics.id] = trailshopMetricsBoard();
  if (consumers?.id) board.boards[consumers.id] = trailshopConsumersBoard();

  validateBoard(board.title, board);
  return board;
}

function upgradeTrailshopExtractDetail(board, areaId) {
  if (!areaId || !board.boards?.[areaId]) return;
  const detail = board.boards[areaId];
  detail.title = "Extract & Load - Airflow Detail";
  detail.relationships = [];
  const nodes = detail.nodes || [];
  const find = label => nodes.find(node => normalizeText(node.label).toLowerCase() === label.toLowerCase());
  const airflow = find("Airflow");
  setNode(airflow, {
    label: "Airflow DAG",
    subtype: "airflow.dag",
    notes: "DAG boundary containing task groups, sensors, extract tasks, load tasks, and downstream gates.",
    details: { areaKind: "orchestration", dagId: "trailshop_daily_extract_load", schedule: "Daily", catchup: "false", maxActiveRuns: "1", owner: "data-platform" }
  });
  nodes.filter(node => node.label.startsWith("Task Group")).forEach((node, index) => {
    setNode(node, {
      subtype: "airflow.task_group",
      parentId: airflow?.id || "",
      notes: index === 0 ? "Postgres table extracts" : index === 1 ? "Campaign S3 load path" : "Payment connector trigger",
      details: { areaKind: "orchestration", taskGroupId: `task_group_${index + 1}`, triggerRule: "all_success" }
    });
  });
  const taskGroups = nodes.filter(node => node.subtype === "airflow.task_group");
  const groupForY = y => taskGroups.find(group => y >= group.y && y <= group.y + group.height);
  nodes.forEach(node => {
    if (node.type === "table") {
      setNode(node, {
        details: { ...(node.details || {}), layer: "source", owner: "source systems", freshness: "daily", loadPattern: "batch extract" }
      });
      return;
    }
    if (node.id === airflow?.id || node.type === "area") return;
    const label = normalizeText(node.label);
    if (/sensor/i.test(label)) {
      enrichAirflowTask(node, "wait_for_s3_upload", "S3KeySensor", {
        subtype: "airflow.sensor",
        details: { sensorType: "S3KeySensor", pokeInterval: "300s", timeout: "2h", mode: "reschedule" }
      });
    } else if (/truncate|copy into|load/i.test(`${label} ${node.notes}`)) {
      enrichAirflowTask(node, label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), "SnowflakeOperator", {
        notes: node.notes || "load raw table into Snowflake",
        details: { pool: "warehouse_loads" }
      });
    } else if (/success|gate/i.test(label)) {
      enrichAirflowTask(node, label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), "EmptyOperator", {
        notes: "dependency gate",
        details: { triggerRule: "all_success" }
      });
    } else if (/dbt build/i.test(label)) {
      enrichAirflowTask(node, "dbt_build", "BashOperator", {
        details: { command: "dbt build", pool: "warehouse_transforms" }
      });
    } else {
      enrichAirflowTask(node, label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, ""), "PythonOperator", {
        notes: node.notes || "extract source rows by watermark",
        details: { pool: "source_extracts" }
      });
    }
    const group = groupForY(node.y);
    if (group) {
      node.parentId = group.id;
      node.details.taskGroup = group.details.taskGroupId;
    }
  });
  detail.edges = (detail.edges || []).map(item => ({ ...item, kind: /snowflake|append|load/i.test(item.label || "") ? "batch" : "runs" }));
  detail.relationships = [
    ...(airflow ? taskGroups.map((group, index) => relation(`rel_extract_group_${index + 1}`, airflow.id, group.id, "owns", "DAG owns task group")) : []),
    ...nodes
      .filter(node => node.subtype?.startsWith("airflow.") && node.id !== airflow?.id && node.subtype !== "airflow.task_group")
      .map((node, index) => relation(`rel_extract_task_${index + 1}`, node.parentId || airflow?.id, node.id, "owns", "task belongs to DAG/group"))
      .filter(item => item.from)
  ];
}

function upgradeTrailshopSnowflakeDetail(board, areaId) {
  if (!areaId || !board.boards?.[areaId]) return;
  const detail = board.boards[areaId];
  detail.title = "Snowflake - dbt Detail";
  detail.relationships = [];
  const nodes = detail.nodes || [];
  const areas = nodes.filter(node => node.type === "area").sort((a, b) => a.x - b.x);
  const [rawArea, dbtArea, martsArea] = areas;
  setNode(rawArea, { label: "RAW Landing", notes: "Loaded source records", details: { areaKind: "warehouse", owner: "data-platform", status: "raw landing" } });
  setNode(dbtArea, { label: "dbt Project", subtype: "dbt.project", notes: "dbt-owned staging, snapshots, and current-state models", details: { areaKind: "transformation", projectName: "trailshop", owner: "analytics engineering" } });
  setNode(martsArea, { label: "Analytics Marts", notes: "Business-facing dims and facts", details: { areaKind: "warehouse", owner: "analytics engineering", status: "published marts" } });
  const parentFor = node => {
    if (/^raw_/i.test(node.label)) return rawArea?.id || "";
    if (/^stg_|snapshot|current_/i.test(node.label)) return dbtArea?.id || "";
    if (/^dim_|^fact_|^fct_/i.test(node.label)) return martsArea?.id || "";
    return "";
  };
  nodes.forEach(node => {
    if (node.type === "area") return;
    node.parentId = parentFor(node);
    if (/snapshot/i.test(node.label)) {
      enrichDbtModel(node, "snapshot", "snapshot", {
        subtype: "dbt.snapshot",
        notes: "SCD2 snapshot model",
        details: { strategy: "timestamp", updatedAt: "updated_at", hardDeletes: "new_record" }
      });
    } else if (/^stg_/i.test(node.label)) {
      enrichDbtModel(node, "staging", "view", { notes: "rename, cast, and clean raw rows" });
    } else if (/current_/i.test(node.label)) {
      enrichDbtModel(node, "intermediate", "view", { notes: node.notes || "current-state model derived from history" });
    } else if (/^dim_/i.test(node.label)) {
      enrichDbtModel(node, "mart", "table", { grain: "one row per dimension member" });
    } else if (/^fact_|^fct_/i.test(node.label)) {
      enrichDbtModel(node, "mart", "incremental/table", { grain: "one row per business event or aggregate grain" });
    } else if (/^raw_/i.test(node.label)) {
      setNode(node, { type: "table", subtype: "warehouse.raw", notes: node.notes || "raw landing table", details: { layer: "raw", loadPattern: "append/merge", owner: "data-platform" } });
    } else {
      enrichDbtModel(node, "scratch", "view");
    }
  });
  detail.edges = (detail.edges || []).map(item => ({ ...item, kind: "builds" }));
  detail.relationships = [
    ...(dbtArea ? [
      relation("rel_snowflake_raw_to_dbt", rawArea?.id, dbtArea.id, "builds", "raw feeds dbt"),
      relation("rel_snowflake_dbt_to_marts", dbtArea.id, martsArea?.id, "builds", "dbt publishes marts")
    ].filter(item => item.from && item.to) : []),
    ...nodes
      .filter(node => node.parentId)
      .map((node, index) => relation(`rel_snowflake_parent_${index + 1}`, node.parentId, node.id, "owns", "belongs to layer/project"))
  ];
}

function trailshopTestsBoard() {
  const nodes = [
    area("area_source_tests", "Source Freshness Tests", 120, 120, 520, 300, "source freshness and row-count checks", { areaKind: "observability", status: "warn/fail policy" }),
    area("area_model_tests", "Model Contract Tests", 720, 120, 520, 300, "dbt model tests grouped by layer", { areaKind: "observability", status: "blocking in CI" }),
    node("test_raw_freshness", "RAW freshness", "quality", 170, 220, "freshness checks on raw landing tables", { subtype: "dbt.test", details: { checks: "source freshness", gate: "warn", severity: "medium", targetScope: "RAW_Postgres, RAW_Campaign, RAW_Payments" }, parentId: "area_source_tests" }),
    node("test_stg_unique", "stg uniqueness", "quality", 770, 220, "not_null and unique checks on staging keys", { subtype: "dbt.test", details: { checks: "not_null, unique", gate: "fail", severity: "high", targetScope: "STG models" }, parentId: "area_model_tests" }),
    node("test_marts_relationships", "mart relationship tests", "quality", 970, 320, "relationships between facts and dimensions", { subtype: "dbt.test", details: { checks: "relationships, accepted_values", gate: "fail", severity: "high", targetScope: "MRTS" }, parentId: "area_model_tests" })
  ];
  return {
    title: "dbt Tests",
    nodes,
    edges: [
      edge("edge_tests_1", "test_raw_freshness", "test_stg_unique", "handoff", "tests"),
      edge("edge_tests_2", "test_stg_unique", "test_marts_relationships", "publish gate", "tests")
    ],
    relationships: [
      relation("rel_tests_1", "area_source_tests", "test_raw_freshness", "owns"),
      relation("rel_tests_2", "area_model_tests", "test_stg_unique", "owns"),
      relation("rel_tests_3", "area_model_tests", "test_marts_relationships", "owns")
    ]
  };
}

function trailshopMetricsBoard() {
  const nodes = [
    node("metric_orders", "Order Count", "metric", 180, 180, "count of completed orders", { subtype: "dbt.metric", details: { metricName: "order_count", calculationMethod: "count", dimensions: "date, product, campaign", owner: "analytics" } }),
    node("metric_revenue", "Gross Revenue", "metric", 520, 180, "sum of order revenue", { subtype: "dbt.metric", details: { metricName: "gross_revenue", calculationMethod: "sum", measure: "order_total", dimensions: "date, product, campaign", owner: "analytics" } }),
    node("metric_refunds", "Refund Rate", "metric", 860, 180, "refunds divided by orders", { subtype: "dbt.metric", details: { metricName: "refund_rate", numerator: "refunded_orders", denominator: "orders", dimensions: "date, product", owner: "analytics" } }),
    node("exposure_dashboard", "Executive Sales Dashboard", "serve", 520, 440, "consumer exposure for approved metrics", { details: { audience: "business stakeholders", access: "BI dashboard", refreshSla: "daily", criticality: "high", owner: "analytics" } })
  ];
  return {
    title: "Metrics",
    nodes,
    edges: [
      edge("edge_metric_1", "metric_orders", "exposure_dashboard", "exposes", "flow"),
      edge("edge_metric_2", "metric_revenue", "exposure_dashboard", "exposes", "flow"),
      edge("edge_metric_3", "metric_refunds", "exposure_dashboard", "exposes", "flow")
    ],
    relationships: [
      relation("rel_metric_1", "metric_orders", "exposure_dashboard", "governs"),
      relation("rel_metric_2", "metric_revenue", "exposure_dashboard", "governs"),
      relation("rel_metric_3", "metric_refunds", "exposure_dashboard", "governs")
    ]
  };
}

function trailshopConsumersBoard() {
  return {
    title: "Consumers",
    nodes: [
      node("consumer_exec_dashboard", "Executive Dashboard", "serve", 180, 180, "daily sales and revenue KPI surface", { details: { audience: "executives", access: "BI", refreshSla: "daily", criticality: "high", owner: "analytics" } }),
      node("consumer_marketing", "Marketing Analysis", "serve", 560, 180, "campaign attribution and spend analysis", { details: { audience: "marketing", access: "SQL / BI", refreshSla: "daily", criticality: "medium", owner: "analytics" } }),
      node("consumer_finance", "Finance Reconciliation", "serve", 940, 180, "payments, refunds, and revenue reconciliation", { details: { audience: "finance", access: "SQL / exports", refreshSla: "daily", criticality: "high", owner: "finance analytics" } })
    ],
    edges: [
      edge("edge_consumer_1", "consumer_exec_dashboard", "consumer_marketing", "shared marts", "flow"),
      edge("edge_consumer_2", "consumer_exec_dashboard", "consumer_finance", "shared marts", "flow")
    ],
    relationships: []
  };
}

function generateDbtBoard(repo) {
  const sqlFiles = walk(path.join(repo, "models")).filter(file => file.endsWith(".sql"));
  const yamlFiles = walk(path.join(repo, "snapshots")).filter(file => file.endsWith(".yaml") || file.endsWith(".yml"));
  const sources = parseSources(path.join(repo, "models", "staging", "_sources.yml"));
  const models = sqlFiles.map(file => parseSqlModel(file, repo));
  const snapshots = yamlFiles.flatMap(file => parseSnapshots(file, repo));

  const overviewIds = {
    sources: "area_sources",
    extract: "area_extract_load",
    warehouse: "area_warehouse",
    dbt: "area_dbt",
    observability: "area_observability",
    serving: "area_serving"
  };
  const overview = [
    area(overviewIds.sources, "Source Systems", 120, 180, 420, 360, "Generated CSV/source extracts", { areaKind: "source", owner: "source systems" }),
    area(overviewIds.extract, "Extract & Load", 680, 180, 460, 360, "Python generator/load_raw.py loads raw DuckDB tables", { areaKind: "ingestion", owner: "data-platform", status: "scripted batch load" }),
    area(overviewIds.warehouse, "DuckDB Warehouse", 1260, 120, 1260, 560, "Raw, staging, snapshots, intermediate, marts, and audit models", { areaKind: "warehouse", owner: "analytics engineering" }),
    area(overviewIds.dbt, "dbt Project", 1420, 220, 760, 360, "ecommerce_analytics dbt models, snapshots, tests, and incremental marts", { areaKind: "transformation", projectName: "ecommerce_analytics", owner: "analytics engineering" }),
    area(overviewIds.observability, "Quality & Audit", 1420, 760, 520, 280, "dbt tests plus warn-only late-arrival SLA audit", { areaKind: "observability", owner: "analytics engineering" }),
    area(overviewIds.serving, "Evidence Dashboard", 2660, 240, 420, 320, "Evidence.dev revenue dashboard and SQL sources", { areaKind: "serving", owner: "analytics" })
  ];
  const overviewEdges = [
    edge("edge_overview_1", overviewIds.sources, overviewIds.extract, "generate/load CSVs", "batch"),
    edge("edge_overview_2", overviewIds.extract, overviewIds.warehouse, "load raw tables", "batch"),
    edge("edge_overview_3", overviewIds.warehouse, overviewIds.dbt, "dbt build", "builds"),
    edge("edge_overview_4", overviewIds.dbt, overviewIds.observability, "test/audit", "tests"),
    edge("edge_overview_5", overviewIds.dbt, overviewIds.serving, "publish marts", "flow")
  ];

  const warehouseBoard = dbtWarehouseDetail(sources, models, snapshots);
  const dbtBoard = dbtProjectDetail(models, snapshots);
  const observabilityBoard = dbtObservabilityDetail(models);
  const servingBoard = dbtServingDetail();
  const extractBoard = dbtExtractDetail(sources);

  const board = {
    schemaVersion: 2,
    title: "ecommerce-analytics-dbt - Code Generated",
    nodes: overview,
    edges: overviewEdges,
    relationships: [
      relation("rel_overview_1", overviewIds.warehouse, overviewIds.dbt, "owns", "dbt project operates inside DuckDB warehouse"),
      relation("rel_overview_2", overviewIds.dbt, overviewIds.observability, "tests", "dbt tests and audits cover dbt assets"),
      relation("rel_overview_3", overviewIds.dbt, overviewIds.serving, "governs", "published marts feed dashboard")
    ],
    boards: {
      [overviewIds.sources]: sourceDetail(sources),
      [overviewIds.extract]: extractBoard,
      [overviewIds.warehouse]: warehouseBoard,
      [overviewIds.dbt]: dbtBoard,
      [overviewIds.observability]: observabilityBoard,
      [overviewIds.serving]: servingBoard
    },
    metadata: {
      generatedFrom: repo,
      generatedAt: new Date().toISOString(),
      sourceFiles: [...sqlFiles, ...yamlFiles].map(file => path.relative(repo, file))
    }
  };
  validateBoard(board.title, board);
  return board;
}

function sourceDetail(sources) {
  const nodes = sources.map((source, index) =>
    node(
      `source_${source.name}`,
      source.name,
      "source",
      160,
      160 + index * 170,
      source.description,
      {
        width: 360,
        height: 130,
        details: {
          access: "CSV extract loaded into raw DuckDB",
          owner: "source systems",
          freshness: "batch",
          schemaDrift: "captured through dbt source definitions",
          sensitivity: /users/i.test(source.name) ? "PII" : "business data",
          volume: ""
        }
      }
    )
  );
  return { title: "Source Systems", nodes, edges: [], relationships: [] };
}

function dbtExtractDetail(sources) {
  const generator = node("job_generate", "generate.py", "ingest", 160, 200, "Simulates upstream ecommerce source extracts", {
    width: 300,
    height: 150,
    details: { schedule: "manual/demo batch", retryPolicy: "rerun generation", replay: "regenerate scenario data", idempotencyKey: "source primary keys", failureMode: "missing/late files" }
  });
  const load = node("job_load_raw", "load_raw.py", "ingest", 560, 200, "Loads CSVs into DuckDB raw schema", {
    width: 300,
    height: 150,
    details: { schedule: "before dbt build", retryPolicy: "rerun load", replay: "reload raw tables", idempotencyKey: "source PK + updated_at", failureMode: "raw table stale" }
  });
  const rawNodes = sources.map((source, index) =>
    node(`raw_${source.name}`, source.name, "table", 980, 100 + index * 150, source.description, {
      subtype: "warehouse.raw",
      width: 340,
      height: 120,
      grain: source.grain || "one row per raw source record",
      details: { layer: "raw", loadPattern: source.ingestionPattern || "batch", freshness: "batch", owner: "data-platform" }
    })
  );
  return {
    title: "Extract & Load",
    nodes: [generator, load, ...rawNodes],
    edges: [
      edge("edge_extract_1", "job_generate", "job_load_raw", "CSV handoff", "batch"),
      ...rawNodes.map((raw, index) => edge(`edge_extract_raw_${index + 1}`, "job_load_raw", raw.id, "load raw", "batch"))
    ],
    relationships: rawNodes.map((raw, index) => relation(`rel_extract_raw_${index + 1}`, "job_load_raw", raw.id, "runs", "load_raw.py materializes raw table"))
  };
}

function dbtWarehouseDetail(sources, models, snapshots) {
  const areas = [
    area("layer_raw", "Raw", 100, 120, 360, 820, "raw source tables", { areaKind: "warehouse", status: "loaded by Python" }),
    area("layer_staging", "Staging", 560, 120, 420, 820, "dbt staging views", { areaKind: "transformation", status: "views" }),
    area("layer_snapshot_int", "Snapshots & Intermediate", 1080, 120, 560, 820, "SCD2 snapshots and reusable logic", { areaKind: "transformation", status: "views/snapshots" }),
    area("layer_marts", "Marts", 1740, 120, 720, 820, "dimensions, facts, daily aggregates", { areaKind: "warehouse", status: "published tables" })
  ];
  const rawNodes = sources.map((source, index) =>
    node(`wh_${source.name}`, source.name, "table", 150, 220 + index * 150, source.description, {
      subtype: "warehouse.raw",
      parentId: "layer_raw",
      width: 270,
      height: 115,
      grain: source.grain || "one row per raw source record",
      details: { layer: "raw", loadPattern: source.ingestionPattern || "batch", owner: "data-platform" }
    })
  );
  const staging = models.filter(model => model.layer === "staging");
  const intermediate = models.filter(model => model.layer === "intermediate");
  const marts = models.filter(model => model.layer === "marts");
  const stagingNodes = staging.map((model, index) => modelNode(model, 610, 220 + index * 150, "layer_staging"));
  const snapshotNodes = snapshots.map((snapshot, index) => snapshotNode(snapshot, 1130, 220 + index * 170, "layer_snapshot_int"));
  const intermediateNodes = intermediate.map((model, index) => modelNode(model, 1360, 220 + index * 180, "layer_snapshot_int"));
  const martNodes = marts.map((model, index) => modelNode(model, 1800 + (index % 2) * 310, 190 + Math.floor(index / 2) * 145, "layer_marts"));
  const utilityNodes = models.filter(model => model.layer === "utilities").map((model, index) => modelNode(model, 1160 + index * 260, 760, "layer_snapshot_int"));
  const allNodes = [...areas, ...rawNodes, ...stagingNodes, ...snapshotNodes, ...intermediateNodes, ...martNodes, ...utilityNodes];
  const nodeIds = new Set(allNodes.map(item => item.id));
  const depEdges = dependenciesFor([...models, ...snapshots])
    .filter(dep => nodeIds.has(nodeIdFor(dep.from)) && nodeIds.has(nodeIdFor(dep.to)))
    .map((dep, index) => edge(`edge_wh_dep_${index + 1}`, nodeIdFor(dep.from), nodeIdFor(dep.to), dep.label, dep.kind));
  return {
    title: "DuckDB Warehouse",
    nodes: allNodes,
    edges: depEdges,
    relationships: allNodes
      .filter(item => item.parentId)
      .map((item, index) => relation(`rel_wh_parent_${index + 1}`, item.parentId, item.id, "owns", "layer owns asset"))
  };
}

function dbtProjectDetail(models, snapshots) {
  const project = area("dbt_project", "ecommerce_analytics", 120, 100, 1880, 880, "dbt project boundary", { areaKind: "transformation", projectName: "ecommerce_analytics", owner: "analytics engineering" });
  const tests = area("dbt_tests_area", "dbt Tests", 1280, 620, 560, 300, "schema tests and warn-only audits", { areaKind: "observability", status: "schema + audit tests" });
  const modelNodes = models.map((model, index) => {
    const xByLayer = { staging: 220, intermediate: 620, marts: 1010, utilities: 1450 };
    const layerOrder = models.filter(item => item.layer === model.layer).findIndex(item => item.name === model.name);
    const y = 220 + layerOrder * 120;
    return modelNode(model, xByLayer[model.layer] || 1450, y, "dbt_project");
  });
  const snapshotNodes = snapshots.map((snapshot, index) => snapshotNode(snapshot, 620, 560 + index * 130, "dbt_project"));
  const testNodes = [
    node("quality_schema_tests", "schema.yml tests", "quality", 1320, 720, "not_null, unique, relationships, accepted_values", { parentId: "dbt_tests_area", subtype: "dbt.test", details: { checks: "schema tests", gate: "fail/warn by model", targetScope: "all documented models", owner: "analytics engineering" } }),
    node("quality_late_arrivals", "audit_late_arrivals", "quality", 1580, 720, "warn-only session lateness SLA", { parentId: "dbt_tests_area", subtype: "dbt.test", details: { checks: "late arrival SLA", gate: "warn", severity: "medium", targetScope: "stg_sessions", owner: "analytics engineering" } })
  ];
  const all = [project, tests, ...modelNodes, ...snapshotNodes, ...testNodes];
  const ids = new Set(all.map(item => item.id));
  const depEdges = dependenciesFor([...models, ...snapshots])
    .filter(dep => ids.has(nodeIdFor(dep.from)) && ids.has(nodeIdFor(dep.to)))
    .map((dep, index) => edge(`edge_dbt_dep_${index + 1}`, nodeIdFor(dep.from), nodeIdFor(dep.to), dep.label, dep.kind));
  return {
    title: "dbt Project",
    nodes: all,
    edges: [...depEdges, edge("edge_dbt_tests_1", "quality_schema_tests", "quality_late_arrivals", "coverage", "tests")],
    relationships: [
      ...all.filter(item => item.parentId).map((item, index) => relation(`rel_dbt_parent_${index + 1}`, item.parentId, item.id, "owns", "belongs to dbt project/test group")),
      relation("rel_dbt_tests_project", "dbt_project", "dbt_tests_area", "tests", "tests cover dbt project")
    ]
  };
}

function dbtObservabilityDetail(models) {
  const nodes = [
    node("obs_schema_tests", "Schema Tests", "quality", 160, 180, "not_null, unique, relationships, accepted_values from model YAML", { subtype: "dbt.test", details: { checks: "not_null, unique, relationships, accepted_values", gate: "fail/warn", targetScope: "documented dbt models" } }),
    node("obs_late_arrivals", "Late Arrival Audit", "monitor", 560, 180, "Warn when sessions arrive later than configured SLA", { details: { condition: "event lateness > var('session_lookback_days')", severity: "warn", action: "review upstream delays", channel: "dbt test output" } }),
    node("obs_replay_windows", "Replay Windows", "monitor", 960, 180, "Incremental lookback and dim resolution replay controls", { details: { condition: "incremental unresolved/default dimension keys", severity: "medium", action: "replay affected partitions", channel: "dbt run" } }),
    node("obs_docs", "Docs + Lineage", "catalog", 560, 460, "README, model YAML, and dbt lineage explain design choices", { details: { system: "dbt docs / README", coverage: `${models.length} SQL models`, lineage: "ref/source graph", classification: "PII in users", owner: "analytics engineering" } })
  ];
  return {
    title: "Quality & Audit",
    nodes,
    edges: [
      edge("edge_obs_1", "obs_schema_tests", "obs_docs", "documents", "flow"),
      edge("edge_obs_2", "obs_late_arrivals", "obs_replay_windows", "alerts", "monitors")
    ],
    relationships: [
      relation("rel_obs_1", "obs_schema_tests", "obs_docs", "governs"),
      relation("rel_obs_2", "obs_late_arrivals", "obs_replay_windows", "monitors")
    ]
  };
}

function dbtServingDetail() {
  const nodes = [
    node("metric_daily_revenue", "Daily Revenue", "metric", 180, 160, "revenue by transaction_day", { subtype: "dbt.metric", details: { metricName: "daily_revenue", calculationMethod: "sum", measure: "gross_revenue", dimensions: "transaction_day, product", owner: "analytics" } }),
    node("metric_sessions", "Daily Sessions", "metric", 520, 160, "session activity by day/context", { subtype: "dbt.metric", details: { metricName: "daily_sessions", calculationMethod: "count", measure: "sessions", dimensions: "session_day, referrer, context", owner: "analytics" } }),
    node("dashboard_evidence", "Evidence Revenue Dashboard", "serve", 360, 430, "Evidence.dev dashboard pages and SQL sources", { details: { audience: "analytics stakeholders", access: "Evidence.dev", refreshSla: "after dbt build", criticality: "medium", owner: "analytics" } })
  ];
  return {
    title: "Evidence Dashboard",
    nodes,
    edges: [
      edge("edge_serving_1", "metric_daily_revenue", "dashboard_evidence", "exposes", "flow"),
      edge("edge_serving_2", "metric_sessions", "dashboard_evidence", "exposes", "flow")
    ],
    relationships: [
      relation("rel_serving_1", "metric_daily_revenue", "dashboard_evidence", "governs"),
      relation("rel_serving_2", "metric_sessions", "dashboard_evidence", "governs")
    ]
  };
}

function parseSqlModel(file, repo) {
  const sql = read(file);
  const name = path.basename(file, ".sql");
  const rel = path.relative(path.join(repo, "models"), file);
  const layer = rel.split(path.sep)[0];
  return {
    name,
    layer,
    file: path.relative(repo, file),
    materialization: extractConfig(sql, "materialized") || (layer === "marts" ? "table" : "view"),
    uniqueKey: extractConfig(sql, "unique_key"),
    incrementalStrategy: extractConfig(sql, "incremental_strategy"),
    refs: [...sql.matchAll(/ref\(['"]([^'"]+)['"]\)/g)].map(match => match[1]),
    sources: [...sql.matchAll(/source\(['"]([^'"]+)['"],\s*['"]([^'"]+)['"]\)/g)].map(match => `${match[1]}.${match[2]}`),
    notes: modelNotes(name)
  };
}

function parseSnapshots(file, repo) {
  const text = read(file);
  return [...text.matchAll(/-\s+name:\s*([a-zA-Z0-9_]+)[\s\S]*?relation:\s*ref\(['"]([^'"]+)['"]\)[\s\S]*?strategy:\s*([a-zA-Z0-9_]+)[\s\S]*?unique_key:\s*([a-zA-Z0-9_]+)[\s\S]*?updated_at:\s*([a-zA-Z0-9_]+)/g)].map(match => ({
    name: match[1],
    layer: "snapshots",
    file: path.relative(repo, file),
    materialization: "snapshot",
    refs: [match[2]],
    sources: [],
    strategy: match[3],
    uniqueKey: match[4],
    updatedAt: match[5],
    notes: `${match[1]} SCD2 snapshot`
  }));
}

function parseSources(file) {
  if (!exists(file)) return [];
  const text = read(file);
  const blocks = [...text.matchAll(/-\s+name:\s*(raw_[a-zA-Z0-9_]+)([\s\S]*?)(?=\n\s*-\s+name:\s*raw_|$)/g)];
  return blocks.map(match => ({
    name: match[1],
    description: normalizeText((match[2].match(/description:\s*([^\n]+)/) || [])[1]) || sourceNotes(match[1]),
    ingestionPattern: normalizeText((match[2].match(/ingestion_pattern:\s*([^\n]+)/) || [])[1]) || "batch",
    grain: sourceGrain(match[1])
  }));
}

function extractConfig(sql, key) {
  const compact = sql.replace(/\s+/g, " ");
  const regex = new RegExp(`${key}\\s*=\\s*['"]([^'"]+)['"]`);
  return (compact.match(regex) || [])[1] || "";
}

function modelNotes(name) {
  if (name.startsWith("stg_")) return "Staging model: rename, cast, dedupe/normalize source fields.";
  if (name.startsWith("int_")) return "Intermediate model: reusable business logic.";
  if (name.startsWith("dim_")) return "Dimension table for slicing facts.";
  if (name.startsWith("fct_daily")) return "Daily aggregate mart with incremental replay behavior.";
  if (name.startsWith("fct_")) return "Fact table with late-arriving dimension handling.";
  if (name.startsWith("audit_")) return "Audit model for operational data quality.";
  return "dbt model";
}

function sourceNotes(name) {
  const notes = {
    raw_users: "CDC mirror of users from auth/CRM.",
    raw_products: "CDC mirror of product catalog.",
    raw_sessions: "Append-only session event log.",
    raw_transactions: "CDC mirror of payments and refunds."
  };
  return notes[name] || "raw source table";
}

function sourceGrain(name) {
  const grains = {
    raw_users: "one row per source user",
    raw_products: "one row per source product",
    raw_sessions: "one row per session event",
    raw_transactions: "one row per transaction"
  };
  return grains[name] || "one row per raw source record";
}

function modelNode(model, x, y, parentId) {
  const isMart = model.layer === "marts";
  const isFact = model.name.startsWith("fct_");
  const width = isMart ? 280 : 260;
  const item = node(nodeIdFor(model.name), model.name, "table", x, y, model.notes, {
    subtype: "dbt.model",
    parentId,
    width,
    height: 115,
    grain: modelGrain(model.name),
    primaryKey: model.uniqueKey || modelPrimaryKey(model.name),
    tests: modelTests(model.name),
    details: {
      layer: model.layer,
      modelLayer: model.layer,
      materialization: model.materialization,
      uniqueKey: model.uniqueKey,
      incrementalStrategy: model.incrementalStrategy,
      framework: "dbt",
      owner: "analytics engineering"
    }
  });
  if (isFact) item.details.tags = "fact, incremental, late-arriving dims";
  return item;
}

function snapshotNode(snapshot, x, y, parentId) {
  return node(nodeIdFor(snapshot.name), snapshot.name, "table", x, y, snapshot.notes, {
    subtype: "dbt.snapshot",
    parentId,
    width: 270,
    height: 120,
    grain: "one row per source entity version",
    primaryKey: `${snapshot.uniqueKey}, dbt_valid_from`,
    tests: `not_null: ${snapshot.uniqueKey}, dbt_valid_from; unique: dbt_scd_id`,
    details: {
      layer: "snapshot",
      materialization: "snapshot",
      strategy: snapshot.strategy,
      uniqueKey: snapshot.uniqueKey,
      updatedAt: snapshot.updatedAt,
      hardDeletes: "new_record",
      owner: "analytics engineering"
    }
  });
}

function modelGrain(name) {
  if (name.includes("daily")) return "one row per day";
  if (name.includes("sessions")) return "one row per session";
  if (name.includes("transactions")) return "one row per transaction";
  if (name.includes("users")) return "one row per user/version";
  if (name.includes("products")) return "one row per product/version";
  if (name.startsWith("dim_")) return "one row per dimension member";
  return "one row per model grain";
}

function modelPrimaryKey(name) {
  const keys = {
    stg_users: "user_id",
    stg_products: "product_id",
    stg_sessions: "session_id",
    stg_transactions: "transaction_id",
    int_users: "dbt_scd_id",
    int_sessions_deduped: "session_id",
    dim_users: "user_sk",
    dim_products: "product_sk",
    dim_referrer: "referrer_sk",
    dim_refund_reason: "refund_reason_sk",
    dim_session_context: "session_context_sk",
    fct_sessions: "session_id",
    fct_transactions: "transaction_id",
    fct_daily_sessions: "session_day",
    fct_daily_transactions: "transaction_day",
    audit_late_arrivals: "session_id"
  };
  return keys[name] || "";
}

function modelTests(name) {
  if (name.startsWith("fct_")) return "not_null fact keys; relationships to dimensions";
  if (name.startsWith("dim_")) return "not_null and unique surrogate key";
  if (name.startsWith("stg_")) return "not_null natural key; source freshness where applicable";
  if (name.startsWith("audit_")) return "warn-only SLA check";
  return "documented dbt tests";
}

function dependenciesFor(items) {
  const deps = [];
  items.forEach(item => {
    item.refs?.forEach(ref => deps.push({ from: ref, to: item.name, label: item.materialization || "ref", kind: item.layer === "snapshots" ? "snapshots" : "builds" }));
    item.sources?.forEach(source => deps.push({ from: source.split(".")[1], to: item.name, label: "source", kind: "builds" }));
  });
  return deps;
}

function nodeIdFor(name) {
  return `node_${String(name).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`;
}

function node(id, label, type, x, y, notes = "", extra = {}) {
  return {
    id,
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
    details: extra.details || {}
  };
}

function area(id, label, x, y, width, height, notes = "", details = {}) {
  return node(id, label, "area", x, y, notes, {
    width,
    height,
    subtype: details.subtype || "",
    parentId: details.parentId || "",
    details: { areaKind: "generic", owner: "", freshness: "", sla: "", status: "", ...details }
  });
}

function walk(dir) {
  if (!exists(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function validateBoard(name, board) {
  if (!board || !Array.isArray(board.nodes) || !Array.isArray(board.edges)) {
    throw new Error(`${name} must include nodes and edges arrays.`);
  }
  validateBoardRefs(name, board);
  Object.entries(board.boards || {}).forEach(([key, nested]) => validateBoardRefs(`${name}:${key}`, nested));
}

function validateBoardRefs(name, board) {
  const ids = new Set((board.nodes || []).map(item => item.id));
  const badEdges = (board.edges || []).filter(item => !ids.has(item.from) || !ids.has(item.to));
  if (badEdges.length) throw new Error(`${name} has ${badEdges.length} edge(s) pointing at missing nodes.`);
  const badParents = (board.nodes || []).filter(item => item.parentId && !ids.has(item.parentId));
  if (badParents.length) throw new Error(`${name} has ${badParents.length} node(s) with missing parentId.`);
  const badRelationships = (board.relationships || []).filter(item => !ids.has(item.from) || !ids.has(item.to));
  if (badRelationships.length) throw new Error(`${name} has ${badRelationships.length} relationship(s) pointing at missing nodes.`);
}

if (!exists(trailshopInput)) {
  throw new Error(`Missing Trailshop input JSON: ${trailshopInput}`);
}
if (!exists(dbtRepo)) {
  throw new Error(`Missing ecommerce dbt repo: ${dbtRepo}`);
}

const trailshop = upgradeTrailshop(JSON.parse(read(trailshopInput)));
const dbtBoard = generateDbtBoard(dbtRepo);

writeJson(outTrailshop, trailshop);
writeJson(outDbt, dbtBoard);

console.log(`Wrote ${path.relative(root, outTrailshop)} (${trailshop.nodes.length} overview nodes).`);
console.log(`Wrote ${path.relative(root, outDbt)} (${dbtBoard.nodes.length} overview nodes).`);
