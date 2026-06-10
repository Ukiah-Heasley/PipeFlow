import fs from "node:fs";
import { validateBoardBundle } from "./board-validation.mjs";

const empty = () => ({
  columns: "",
  grain: "",
  primaryKey: "",
  foreignKeys: "",
  timestamps: "",
  tests: "",
  parentId: ""
});

const area = (id, label, x, y, w, h, notes, details) => ({
  id, label, type: "area", notes, x, y, width: w, height: h, ...empty(), details
});

const card = (id, label, type, x, y, w, h, notes, details) => ({
  id, label, type, notes, x, y, width: w, height: h, ...empty(), details
});

const edge = (id, from, to, label, kind, direction = "forward", fromSide = "right", toSide = "left") => ({
  id, from, to, label, kind, direction, fromSide, toSide
});

const rel = (id, kind, from, targets, label) => ({
  id, kind, from,
  targets: targets.map(nodeId => ({ nodeId })),
  label, notes: "",
  display: { mode: "rollup", label }
});

const table = (id, label, x, y, w, h, notes, details, meta = {}) => ({
  ...card(id, label, "table", x, y, w, h, notes, details),
  ...meta
});

function writeBoard(filename, board) {
  const outPath = new URL(`../examples/${filename}`, import.meta.url);
  fs.writeFileSync(outPath, JSON.stringify(board, null, 2));
  validateBoardBundle(filename, board);
  console.log(`Wrote ${outPath.pathname} (${board.nodes.length} overview nodes, ${Object.keys(board.boards).length} detail boards)`);
}

// ---------------------------------------------------------------------------
// 1. Postgres CDC → Snowflake (CDC To Warehouse)
// Scope: hybrid CDC with changelog replay, deletes, schema drift, finance reconciliation
// ---------------------------------------------------------------------------
const cdcBoard = {
  schemaVersion: 2,
  title: "CDC Pipeline - PostgreSQL to Snowflake",
  nodes: [
    area("cdc_sources", "Source Systems", 60, 90, 420, 680,
      "OLTP Postgres with inserts, updates, deletes; schema contract and ownership.",
      { boundaryKind: "source", scope: "domain", owner: "backend engineering", freshness: "near-real-time CDC" }),
    area("cdc_ingest", "CDC Ingestion", 530, 90, 500, 680,
      "Initial snapshot + log offset; Debezium/DMS to Snowpipe or Snowflake connector.",
      { boundaryKind: "ingestion", platform: "aws", scope: "deployment", owner: "data-platform", sla: "CDC lag < 5 minutes" }),
    area("cdc_raw", "Raw Changelog Layer", 1080, 90, 480, 680,
      "Append-only raw changelog with op column, LSN, and load metadata for replay.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "database", owner: "data-platform" }),
    area("cdc_transform", "Dedupe, Merge & Model", 1600, 90, 560, 680,
      "Latest-state dedupe, idempotent merge, dbt staging/intermediate/marts.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "analytics engineering" }),
    area("cdc_serve", "Serving & Reconciliation", 2200, 90, 480, 680,
      "Finance-facing marts, operational dashboards, reconciliation checks.",
      { boundaryKind: "semantic", platform: "snowflake", scope: "schema", owner: "analytics + finance" }),
    area("cdc_ops", "Quality & Operations", 2720, 90, 500, 680,
      "Freshness, schema drift, tombstones, backfill runbooks, lineage.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "catalog", owner: "data-platform" }),

    card("cdc_pg", "PostgreSQL OLTP", "source", 100, 200, 300, 150,
      "orders, customers, subscriptions with updates and deletes",
      { platform: "postgres", objectKind: "database", owner: "backend engineering", access: "logical replication / Debezium", volume: "30M changes/day", freshness: "sub-minute CDC", schemaDrift: "migration-reviewed", sensitivity: "customer PII" }),
    card("cdc_contract", "CDC Contract", "contract", 100, 400, 300, 130,
      "PK, LSN, op semantics, tombstone policy",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "PK + commit_ts + op required", changePolicy: "additive preferred; breaking needs review", producer: "backend", consumer: "warehouse", sensitivity: "PII", sla: "CDC within 5m" }),
    card("cdc_debezium", "Debezium / DMS CDC", "ingest", 580, 210, 300, 155,
      "snapshot + continuous log capture to staging",
      { platform: "aws", objectKind: "connector", schedule: "continuous", retryPolicy: "connector restart from LSN", replay: "full snapshot + changelog replay", idempotencyKey: "pk + lsn", failureMode: "replication lag alert" }),
    card("cdc_snowpipe", "Snowpipe / Streaming Load", "ingest", 580, 410, 300, 155,
      "micro-batch load of CDC files into raw changelog",
      { platform: "snowflake", objectKind: "pipe", schedule: "near-real-time", retryPolicy: "Snowpipe auto-retry", replay: "reload from S3 stage by prefix", idempotencyKey: "pk + lsn + op", failureMode: "pipe error notification" }),
    card("cdc_airflow", "Airflow CDC DAG", "orchestrate", 580, 600, 300, 140,
      "monitors lag, triggers backfill, runs dbt publish gate",
      { platform: "airflow", objectKind: "dag", dagId: "cdc_publish_pipeline", schedule: "every 15m + daily reconcile", catchup: "backfill DAG for LSN ranges", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform", sla: "08:00 finance publish" }),
    card("cdc_raw_changelog", "RAW_CDC Changelog", "store", 1120, 220, 300, 170,
      "append-only changelog: insert/update/delete ops",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "CDC", loadPattern: "append-only", partitioning: "ingest_date", retention: "full changelog for replay", owner: "data-platform" }),
    card("cdc_raw_stage", "S3 CDC Stage", "store", 1120, 440, 280, 150,
      "immutable CDC files for replay and audit",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", loadPattern: "append-only", partitioning: "table/date", retention: "90d hot + archive", owner: "data-platform" }),
    card("cdc_dedupe", "Latest-State Dedupe", "transform", 1640, 210, 280, 155,
      "window by PK + LSN; resolve insert/update/delete",
      { platform: "snowflake", objectKind: "task", framework: "SQL/dbt", buildMode: "incremental merge", dependencies: "raw changelog", owner: "data-engineering" }),
    card("cdc_stg", "dbt Staging Models", "table", 1640, 410, 260, 150,
      "cast, rename, tombstone filter, type conform",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "incremental", modelLayer: "staging", owner: "analytics engineering" }),
    card("cdc_marts", "dbt Marts", "table", 1920, 310, 260, 155,
      "current-state facts/dims + daily snapshots",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental/table", modelLayer: "mart", owner: "analytics" }),
    card("cdc_snapshots", "dbt Snapshots (SCD2)", "table", 1920, 510, 260, 150,
      "historical customer/subscription attributes",
      { platform: "dbt", objectKind: "snapshot", layer: "snapshot", strategy: "timestamp", uniqueKey: "entity_id", updatedAt: "updated_at", owner: "analytics engineering" }),
    card("cdc_quality", "CDC Quality Gates", "quality", 1640, 600, 280, 140,
      "LSN gaps, tombstone coverage, PK uniqueness, row count reconcile",
      { platform: "dbt", objectKind: "test", checks: "freshness, unique PK, op distribution, delete propagation", gate: "block marts on critical failures", severity: "fail finance-facing", targetScope: "cdc pipeline", owner: "data-platform", action: "halt publish + investigate LSN gap" }),
    card("cdc_finance", "Finance Revenue Mart", "table", 2240, 220, 300, 170,
      "invoice-aligned revenue for finance dashboards",
      { platform: "snowflake", objectKind: "table", layer: "mart", owner: "finance analytics", sensitivity: "financial" }),
    card("cdc_reconcile", "Source Reconciliation", "quality", 2240, 440, 300, 155,
      "compare warehouse counts/sums to Postgres snapshots",
      { platform: "dbt", objectKind: "test", checks: "row count + revenue sum reconcile", gate: "warn/fail by threshold", severity: "fail >0.1% variance", targetScope: "finance marts", owner: "finance analytics", action: "open incident + restatement review" }),
    card("cdc_bi", "Operational BI", "serve", 2240, 630, 280, 120,
      "ops dashboards on current-state tables",
      { platform: "looker", objectKind: "dashboard", audience: "ops + product", access: "role-based BI", refreshSla: "hourly", criticality: "medium", owner: "analytics" }),
    card("cdc_monitor", "Lag & Schema Monitors", "monitor", 2760, 220, 280, 155,
      "CDC lag, schema drift, pipe errors, test failures",
      { platform: "monte-carlo", objectKind: "monitor", condition: "replication lag, schema drift, volume anomaly", severity: "warn/fail", owner: "data-platform", action: "page on-call", channel: "Slack + PagerDuty" }),
    card("cdc_backfill", "Backfill Runbook", "contract", 2760, 420, 280, 155,
      "partition/LSN-range replay without double-counting",
      { objectKind: "runbook", owner: "data-platform", schemaPolicy: "idempotent merge by PK+LSN", changePolicy: "versioned business logic", producer: "data-platform", consumer: "all downstream", sla: "P1 ack 15m" }),
    card("cdc_lineage", "Lineage Catalog", "catalog", 2760, 610, 280, 130,
      "source → changelog → marts → dashboards",
      { platform: "datahub", objectKind: "catalog", owner: "data-governance", system: "DataHub", coverage: "CDC tables, dbt models, dashboards", lineage: "end-to-end CDC lineage" })
  ],
  edges: [
    edge("cdc_e_pg_deb", "cdc_pg", "cdc_debezium", "logical repl", "cdc"),
    edge("cdc_e_contract_pg", "cdc_contract", "cdc_pg", "governs", "contracts", "none"),
    edge("cdc_e_deb_stage", "cdc_debezium", "cdc_raw_stage", "writes", "write"),
    edge("cdc_e_stage_pipe", "cdc_raw_stage", "cdc_snowpipe", "files", "file"),
    edge("cdc_e_pipe_changelog", "cdc_snowpipe", "cdc_raw_changelog", "loads", "loads"),
    edge("cdc_e_airflow_deb", "cdc_airflow", "cdc_debezium", "monitors", "schedules", "none", "top", "bottom"),
    edge("cdc_e_changelog_dedupe", "cdc_raw_changelog", "cdc_dedupe", "dedupe", "read"),
    edge("cdc_e_dedupe_stg", "cdc_dedupe", "cdc_stg", "cleanses", "builds"),
    edge("cdc_e_stg_marts", "cdc_stg", "cdc_marts", "materializes", "materializes"),
    edge("cdc_e_stg_snap", "cdc_stg", "cdc_snapshots", "history", "builds"),
    edge("cdc_e_quality_marts", "cdc_quality", "cdc_marts", "gates", "tests", "none"),
    edge("cdc_e_marts_finance", "cdc_marts", "cdc_finance", "feeds", "materializes"),
    edge("cdc_e_reconcile_finance", "cdc_reconcile", "cdc_finance", "validates", "tests", "none"),
    edge("cdc_e_finance_bi", "cdc_finance", "cdc_bi", "serves", "serves"),
    edge("cdc_e_monitor_changelog", "cdc_monitor", "cdc_raw_changelog", "monitors", "monitors", "none"),
    edge("cdc_e_backfill_changelog", "cdc_backfill", "cdc_raw_changelog", "replay", "documents", "none"),
    edge("cdc_e_lineage_marts", "cdc_lineage", "cdc_marts", "catalogs", "catalogs", "none")
  ],
  relationships: [
    rel("cdc_rel_contract", "contracts", "cdc_contract", ["cdc_pg"], "contract covers OLTP"),
    rel("cdc_rel_dbt", "owns", "cdc_transform", ["cdc_stg", "cdc_marts", "cdc_snapshots", "cdc_quality"], "dbt owns modeling"),
    rel("cdc_rel_ops", "monitors", "cdc_ops", ["cdc_monitor", "cdc_backfill", "cdc_lineage"], "ops covers pipeline")
  ],
  boards: {}
};

cdcBoard.boards.cdc_sources = {
  title: "OLTP Source Detail",
  nodes: [
    area("cdc_src_tables", "Source Tables", 80, 80, 700, 520, "Mutable entities with delete semantics.", { boundaryKind: "source", scope: "domain" }),
    card("cdc_src_contract", "CDC Schema Contract", "contract", 820, 120, 340, 200,
      "PK, updated_at, soft-delete flag, migration policy",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "PK required; prefer updated_at watermark", changePolicy: "additive columns OK", producer: "backend", consumer: "CDC pipeline", sla: "schema changes announced 1 week ahead" }),
    table("cdc_src_orders", "orders", 120, 170, 300, 230, "mutable order state with cancellations",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "commerce", sensitivity: "PII" },
      { columns: "order_id uuid\ncustomer_id uuid\nstatus text\namount numeric\nupdated_at timestamptz\ndeleted_at timestamptz", grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at, deleted_at", tests: "not_null: order_id; not_null: updated_at" }),
    table("cdc_src_customers", "customers", 460, 170, 280, 220, "customer master with updates",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "commerce", sensitivity: "PII" },
      { columns: "customer_id uuid\nemail text\nplan text\nupdated_at timestamptz", grain: "one row per customer", primaryKey: "customer_id", timestamps: "updated_at", tests: "unique: customer_id" }),
    table("cdc_src_subs", "subscriptions", 120, 440, 300, 200, "subscription lifecycle incl. churn deletes",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "billing" },
      { columns: "subscription_id uuid\ncustomer_id uuid\nstatus text\nmrr numeric\nupdated_at timestamptz", grain: "one row per subscription", primaryKey: "subscription_id", foreignKeys: "customer_id", timestamps: "updated_at", tests: "not_null: subscription_id" })
  ],
  edges: [
    edge("cdc_src_e_orders", "cdc_src_orders", "cdc_src_contract", "declares", "contracts", "none"),
    edge("cdc_src_e_cust", "cdc_src_customers", "cdc_src_contract", "declares", "contracts", "none"),
    edge("cdc_src_e_subs", "cdc_src_subs", "cdc_src_contract", "declares", "contracts", "none")
  ],
  relationships: [rel("cdc_src_rel", "contracts", "cdc_src_contract", ["cdc_src_orders", "cdc_src_customers", "cdc_src_subs"], "contract covers tables")]
};

cdcBoard.boards.cdc_raw = {
  title: "Raw Changelog Detail",
  nodes: [
    table("cdc_raw_orders_log", "raw.cdc_orders", 120, 150, 360, 280,
      "append-only changelog with op + LSN metadata",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "CDC", tableName: "ORDERS_LOG", loadPattern: "append-only", owner: "data-platform" },
      { columns: "order_id string\npayload variant\nop string\nlsn number\nsource_ts timestamp\n_ingested_at timestamp", grain: "one row per CDC change", primaryKey: "order_id, lsn", timestamps: "source_ts, _ingested_at", tests: "not_null: order_id; not_null: lsn; accepted_values: op in (c,u,d)" }),
    table("cdc_raw_customers_log", "raw.cdc_customers", 520, 150, 340, 260,
      "customer changelog incl. tombstones",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "CDC", tableName: "CUSTOMERS_LOG", loadPattern: "append-only", owner: "data-platform" },
      { columns: "customer_id string\npayload variant\nop string\nlsn number\n_ingested_at timestamp", grain: "one row per CDC change", primaryKey: "customer_id, lsn", timestamps: "_ingested_at", tests: "not_null: customer_id; not_null: lsn" }),
    card("cdc_raw_meta", "Load Metadata Columns", "contract", 120, 480, 400, 140,
      "_ingested_at, _batch_id, _file, schema_version",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "audit columns required on all raw tables", changePolicy: "immutable raw except compliance delete", producer: "ingest", consumer: "replay jobs" })
  ],
  edges: [
    edge("cdc_raw_e_meta_orders", "cdc_raw_meta", "cdc_raw_orders_log", "documents", "documents", "none"),
    edge("cdc_raw_e_meta_cust", "cdc_raw_meta", "cdc_raw_customers_log", "documents", "documents", "none")
  ],
  relationships: []
};

cdcBoard.boards.cdc_transform = {
  title: "Dedupe & dbt Detail",
  nodes: [
    card("cdc_xf_dedupe_sql", "dedupe_latest_state", "transform", 100, 180, 320, 180,
      "ROW_NUMBER by PK ORDER BY lsn DESC; filter latest op != delete",
      { platform: "dbt", objectKind: "model", framework: "SQL", buildMode: "incremental merge", dependencies: "raw.cdc_*", owner: "data-engineering" }),
    table("cdc_xf_stg_orders", "stg_orders", 100, 420, 300, 220,
      "typed current-state orders excluding tombstones",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "incremental", modelLayer: "staging", uniqueKey: "order_id", owner: "analytics engineering" },
      { columns: "order_id string\ncustomer_id string\nstatus string\namount number\nupdated_at timestamp", grain: "one row per order", primaryKey: "order_id", timestamps: "updated_at", tests: "unique: order_id; not_null: order_id" }),
    table("cdc_xf_fct_revenue", "fct_daily_revenue", 460, 300, 320, 240,
      "finance grain: one row per order per day",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", owner: "finance analytics" },
      { columns: "order_id string\ndate_key int\nrevenue number\nis_cancelled boolean", grain: "one row per order per day", primaryKey: "order_id, date_key", tests: "not_null: order_id; relationships: customer_id" }),
    card("cdc_xf_delete_policy", "Delete Propagation Policy", "contract", 460, 580, 340, 140,
      "tombstones remove from current-state; retained in changelog",
      { objectKind: "schema-contract", owner: "analytics engineering", schemaPolicy: "op=d removes from marts; changelog preserved", changePolicy: "metric restatement if delete arrives late", producer: "CDC pipeline", consumer: "finance marts" })
  ],
  edges: [
    edge("cdc_xf_e_dedupe_stg", "cdc_xf_dedupe_sql", "cdc_xf_stg_orders", "produces", "builds"),
    edge("cdc_xf_e_stg_fct", "cdc_xf_stg_orders", "cdc_xf_fct_revenue", "aggregates", "materializes"),
    edge("cdc_xf_e_policy_fct", "cdc_xf_delete_policy", "cdc_xf_fct_revenue", "governs", "contracts", "none")
  ],
  relationships: []
};

Object.assign(cdcBoard.nodes.find(n => n.id === "cdc_finance"), {
  columns: "date_key int\nrevenue number\norder_count number\nrecognized_revenue number",
  grain: "one row per day", primaryKey: "date_key", tests: "not_null: date_key; reconcile to Postgres daily snapshot"
});

// ---------------------------------------------------------------------------
// 2. Clickstream Event Analytics (Append-Only Event Pipeline)
// ---------------------------------------------------------------------------
const eventBoard = {
  schemaVersion: 2,
  title: "Clickstream Event Pipeline - Product Analytics",
  nodes: [
    area("evt_sources", "Event Producers", 60, 90, 400, 700,
      "Web/mobile apps emit JSON events; schema registry contract.",
      { boundaryKind: "source", scope: "domain", owner: "product engineering", freshness: "real-time" }),
    area("evt_ingest", "Collection & Buffer", 500, 90, 480, 700,
      "SDK → collector → Kafka/MSK with schema validation.",
      { boundaryKind: "ingestion", platform: "kafka", scope: "deployment", owner: "data-platform", sla: "p99 ingest < 30s" }),
    area("evt_raw", "Durable Raw Log", 1020, 90, 460, 700,
      "Append-only event log on Kafka + S3 for replay.",
      { boundaryKind: "warehouse", platform: "aws", scope: "layer", owner: "data-platform" }),
    area("evt_transform", "Validation & Modeling", 1520, 90, 540, 700,
      "Dedupe, late data policy, sessions, funnels, retention models.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "analytics engineering" }),
    area("evt_serve", "Product Analytics", 2100, 90, 460, 700,
      "Activation, funnel, retention dashboards and semantic metrics.",
      { boundaryKind: "semantic", platform: "looker", scope: "workspace", owner: "product analytics" }),
    area("evt_ops", "Quality & Late Data", 2600, 90, 480, 700,
      "Event contract enforcement, quarantine, allowed lateness, monitors.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "catalog", owner: "data-platform" }),

    card("evt_web", "Web / Mobile Apps", "source", 100, 210, 280, 140,
      "page views, clicks, signups, feature usage",
      { platform: "kafka", objectKind: "topic", owner: "product engineering", access: "analytics SDK", volume: "80M events/day", freshness: "real-time", schemaDrift: "schema registry", sensitivity: "behavioral" }),
    card("evt_registry", "Schema Registry", "contract", 100, 400, 280, 130,
      "Avro/JSON schema versions for event types",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "event_id, event_name, event_ts, user_id required", changePolicy: "backward-compatible evolution", producer: "product", consumer: "stream processors", sla: "breaking changes versioned" }),
    card("evt_collector", "Event Collector API", "ingest", 540, 210, 280, 150,
      "validate, enrich, forward to Kafka",
      { platform: "kafka", objectKind: "connector", schedule: "continuous", retryPolicy: "client retry + server 429", replay: "client resend with event_id", idempotencyKey: "event_id", failureMode: "429 rate limit" }),
    card("evt_msk", "Amazon MSK", "store", 540, 400, 280, 150,
      "durable ordered event log with retention",
      { platform: "kafka", objectKind: "topic", layer: "raw landing", loadPattern: "append-only", partitioning: "user_id hash", retention: "14d hot + S3 archive", owner: "data-platform" }),
    card("evt_firehose", "Firehose → S3 Archive", "ingest", 540, 590, 280, 140,
      "long-term immutable raw event archive",
      { platform: "aws", objectKind: "stream", schedule: "continuous", retryPolicy: "Firehose retry", replay: "reprocess S3 prefix", idempotencyKey: "event_id", failureMode: "DLQ to quarantine bucket" }),
    card("evt_s3_raw", "S3 Raw Events", "store", 1060, 230, 280, 160,
      "partitioned by event_date for replay",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", partitioning: "event_date/event_name", retention: "2y", owner: "data-platform" }),
    card("evt_quarantine", "Quarantine Bucket", "store", 1060, 440, 280, 150,
      "invalid schema, missing keys, bad timestamps",
      { platform: "aws", objectKind: "s3-bucket", layer: "quarantine", loadPattern: "append", retention: "30d", owner: "data-platform" }),
    card("evt_stream_proc", "Flink / Spark Streaming", "transform", 1060, 630, 300, 130,
      "parse, validate, dedupe by event_id",
      { platform: "aws", objectKind: "job", framework: "Flink/Spark Streaming", buildMode: "micro-batch", dependencies: "MSK, schema registry", owner: "data-engineering" }),
    card("evt_stg", "stg_events", "table", 1560, 210, 260, 150,
      "cleaned events: event_time vs ingest_time",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "incremental", modelLayer: "staging", owner: "analytics engineering" }),
    card("evt_sessions", "int_sessions", "table", 1560, 400, 260, 150,
      "30-min inactivity sessionization",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "incremental", modelLayer: "intermediate", owner: "analytics engineering" }),
    card("evt_funnel", "mart_activation_funnel", "table", 1820, 280, 280, 160,
      "signup → activate → habit funnel steps",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "product analytics" }),
    card("evt_retention", "mart_weekly_retention", "table", 1820, 480, 280, 160,
      "cohort retention by signup week",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "product analytics" }),
    card("evt_identity", "Identity Stitching", "transform", 1560, 600, 280, 140,
      "anonymous_id → user_id mapping with PIT rules",
      { platform: "dbt", objectKind: "model", framework: "SQL", buildMode: "incremental", owner: "analytics engineering" }),
    card("evt_metrics", "Product Metrics", "metric", 2140, 230, 300, 160,
      "activation rate, DAU, funnel conversion, W1 retention",
      { platform: "dbt", objectKind: "metric", definition: "approved product metrics", metricName: "activation, DAU, funnel_conv, w1_retention", measure: "event facts", calculationMethod: "count/distinct/rate", timeGrain: "day/week", dimensions: "platform, channel, cohort", owner: "product analytics" }),
    card("evt_dashboard", "Product Analytics Dashboard", "serve", 2140, 440, 300, 160,
      "activation, funnel, retention for PMs",
      { platform: "looker", objectKind: "dashboard", audience: "PMs + growth", access: "role-based BI", refreshSla: "hourly by 08:00", criticality: "high", owner: "product analytics" }),
    card("evt_late_policy", "Late Arrival Policy", "contract", 2640, 220, 300, 160,
      "3-day allowed lateness; event_time vs received_time",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "event_ts required; late window 72h", changePolicy: "re-open partitions for late events", producer: "apps", consumer: "marts", sla: "95% events within 1h" }),
    card("evt_dq", "Event Quality Monitors", "quality", 2640, 430, 300, 155,
      "volume, null rate, schema drift, duplicate event_id",
      { platform: "monte-carlo", objectKind: "monitor", checks: "volume anomaly, duplicate event_id, schema drift", gate: "quarantine invalid events", severity: "warn/fail", targetScope: "stg_events", owner: "data-platform", action: "route to quarantine + alert" }),
    card("evt_replay", "Replay Job", "orchestrate", 2640, 630, 280, 130,
      "reprocess S3 prefix after logic/schema fix",
      { platform: "airflow", objectKind: "dag", dagId: "event_replay_by_date", schedule: "on-demand", catchup: "true for date range", owner: "data-platform", sla: "backfill within 24h of request" })
  ],
  edges: [
    edge("evt_e_web_collector", "evt_web", "evt_collector", "emit", "event"),
    edge("evt_e_registry_collector", "evt_registry", "evt_collector", "validates", "contracts", "none"),
    edge("evt_e_collector_msk", "evt_collector", "evt_msk", "publish", "stream"),
    edge("evt_e_msk_firehose", "evt_msk", "evt_firehose", "archive", "stream"),
    edge("evt_e_firehose_s3", "evt_firehose", "evt_s3_raw", "lands", "loads"),
    edge("evt_e_msk_proc", "evt_msk", "evt_stream_proc", "consumes", "stream"),
    edge("evt_e_proc_quarantine", "evt_stream_proc", "evt_quarantine", "invalid", "write"),
    edge("evt_e_proc_stg", "evt_stream_proc", "evt_stg", "cleanses", "materializes"),
    edge("evt_e_stg_sessions", "evt_stg", "evt_sessions", "sessionize", "builds"),
    edge("evt_e_stg_identity", "evt_stg", "evt_identity", "stitch", "builds"),
    edge("evt_e_sessions_funnel", "evt_sessions", "evt_funnel", "funnel", "materializes"),
    edge("evt_e_sessions_retention", "evt_sessions", "evt_retention", "cohorts", "materializes"),
    edge("evt_e_funnel_metrics", "evt_funnel", "evt_metrics", "defines", "materializes"),
    edge("evt_e_metrics_dash", "evt_metrics", "evt_dashboard", "serves", "serves"),
    edge("evt_e_late_stg", "evt_late_policy", "evt_stg", "governs", "contracts", "none"),
    edge("evt_e_dq_stg", "evt_dq", "evt_stg", "monitors", "monitors", "none"),
    edge("evt_e_replay_s3", "evt_replay", "evt_s3_raw", "replays", "batch", "none")
  ],
  relationships: [
    rel("evt_rel_registry", "contracts", "evt_registry", ["evt_web"], "registry governs events"),
    rel("evt_rel_model", "owns", "evt_transform", ["evt_stg", "evt_sessions", "evt_funnel", "evt_retention", "evt_identity"], "dbt owns event models"),
    rel("evt_rel_late", "governs", "evt_late_policy", ["evt_funnel", "evt_retention"], "late policy governs marts")
  ],
  boards: {}
};

eventBoard.boards.evt_sources = {
  title: "Event Producer Detail",
  nodes: [
    table("evt_src_page_view", "page_view", 120, 160, 300, 220, "standard page impression event",
      { platform: "kafka", objectKind: "topic", layer: "source", owner: "web team" },
      { columns: "event_id string\nanonymous_id string\nuser_id string\nevent_name string\npage_url string\nevent_ts timestamp", grain: "one row per page view", primaryKey: "event_id", timestamps: "event_ts", tests: "not_null: event_id; not_null: event_ts" }),
    table("evt_src_feature", "feature_used", 460, 160, 300, 210, "in-app feature usage",
      { platform: "kafka", objectKind: "topic", layer: "source", owner: "product" },
      { columns: "event_id string\nuser_id string\nfeature_name string\nproperties json\nevent_ts timestamp", grain: "one row per feature event", primaryKey: "event_id", timestamps: "event_ts", tests: "not_null: event_id" }),
    card("evt_src_time_semantics", "Event Time Semantics", "contract", 120, 430, 400, 150,
      "event_ts = client time; received_ts = collector time",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "both timestamps required", changePolicy: "late events use received_ts for audit only", producer: "apps", consumer: "sessionization" })
  ],
  edges: [
    edge("evt_src_e_pv_time", "evt_src_page_view", "evt_src_time_semantics", "declares", "contracts", "none"),
    edge("evt_src_e_feat_time", "evt_src_feature", "evt_src_time_semantics", "declares", "contracts", "none")
  ],
  relationships: []
};

eventBoard.boards.evt_transform = {
  title: "Session & Funnel Modeling Detail",
  nodes: [
    table("evt_xf_stg", "stg_events", 100, 160, 300, 230,
      "deduped events with ingest metadata",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "incremental", uniqueKey: "event_id", owner: "analytics engineering" },
      { columns: "event_id string\nuser_id string\nevent_name string\nevent_ts timestamp\nreceived_ts timestamp", grain: "one row per event", primaryKey: "event_id", timestamps: "event_ts, received_ts", tests: "unique: event_id" }),
    table("evt_xf_session", "int_sessions", 460, 160, 300, 220,
      "session_id via 30-min gap; anonymous→known stitch",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "incremental", modelLayer: "intermediate", owner: "analytics engineering" },
      { columns: "session_id string\nuser_id string\nsession_start timestamp\nsession_end timestamp", grain: "one row per session", primaryKey: "session_id", timestamps: "session_start, session_end", tests: "not_null: session_id" }),
    table("evt_xf_funnel", "mart_activation_funnel", 280, 440, 340, 240,
      "user-level funnel: visit → signup → activate → week-1 return",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "product analytics" },
      { columns: "user_id string\nvisited boolean\nsigned_up boolean\nactivated boolean\nweek1_return boolean", grain: "one row per user", primaryKey: "user_id", tests: "not_null: user_id" })
  ],
  edges: [
    edge("evt_xf_e_stg_sess", "evt_xf_stg", "evt_xf_session", "sessionize", "builds"),
    edge("evt_xf_e_sess_funnel", "evt_xf_session", "evt_xf_funnel", "funnel steps", "materializes")
  ],
  relationships: []
};

eventBoard.boards.evt_ops = {
  title: "Late Data & Quarantine Detail",
  nodes: [
    card("evt_ops_late", "Allowed Lateness Window", "contract", 120, 180, 360, 170,
      "72h late window; reprocess affected date partitions",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "partition by event_date", changePolicy: "metric restatement if late > 72h", producer: "stream processor", consumer: "retention marts", sla: "re-open 3-day partition window" }),
    card("evt_ops_quarantine_rules", "Quarantine Rules", "quality", 120, 400, 360, 170,
      "missing event_id, invalid schema, clock skew > 24h",
      { platform: "monte-carlo", objectKind: "test", checks: "schema, required fields, timestamp sanity", gate: "route invalid to quarantine", severity: "fail", targetScope: "raw ingest", owner: "data-platform", action: "S3 quarantine + daily report" }),
    table("evt_ops_quarantine_tbl", "quarantine_events", 520, 250, 320, 230,
      "rejected events with error reason",
      { platform: "aws", objectKind: "table", layer: "quarantine", owner: "data-platform" },
      { columns: "raw_payload string\nerror_reason string\nreceived_ts timestamp", grain: "one row per rejected event", primaryKey: "received_ts, raw_payload hash", timestamps: "received_ts", tests: "not_null: error_reason" })
  ],
  edges: [
    edge("evt_ops_e_rules_q", "evt_ops_quarantine_rules", "evt_ops_quarantine_tbl", "routes", "write", "none")
  ],
  relationships: []
};

// ---------------------------------------------------------------------------
// 3. ML Churn Feature Pipeline (Feature Pipeline)
// ---------------------------------------------------------------------------
const mlBoard = {
  schemaVersion: 2,
  title: "ML Feature Pipeline - Account Churn Risk",
  nodes: [
    area("ml_sources", "Entity & Event Sources", 60, 90, 420, 700,
      "Accounts, subscriptions, product usage events, support tickets.",
      { boundaryKind: "source", scope: "domain", owner: "product + support", freshness: "daily + hourly events" }),
    area("ml_ingest", "Hybrid Ingestion", 520, 90, 480, 700,
      "Batch entity sync + hourly usage events; raw preserved for replay.",
      { boundaryKind: "ingestion", platform: "fivetran", scope: "deployment", owner: "data-platform", sla: "features fresh by 06:00" }),
    area("ml_warehouse", "Warehouse & Feature Tables", 1040, 90, 500, 700,
      "Silver entities + point-in-time feature snapshots.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "database", owner: "data-platform" }),
    area("ml_features", "Feature Engineering", 1580, 90, 520, 700,
      "PIT joins, leakage prevention, offline feature tables.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "ML engineering" }),
    area("ml_serve", "Training & Serving", 2140, 90, 500, 700,
      "Training sets, Feature Store, MLflow, model endpoint, drift monitors.",
      { boundaryKind: "semantic", platform: "databricks", scope: "workspace", owner: "ML platform" }),
    area("ml_ops", "Quality & Leakage Controls", 2680, 90, 480, 700,
      "PIT correctness, label leakage checks, distribution drift, backfills.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "catalog", owner: "ML platform + data-platform" }),

    card("ml_pg", "PostgreSQL Accounts", "source", 100, 210, 300, 140,
      "accounts, subscriptions, plan changes",
      { platform: "postgres", objectKind: "replica", owner: "backend", access: "read replica", volume: "500k accounts", freshness: "hourly", schemaDrift: "contract-reviewed", sensitivity: "PII" }),
    card("ml_usage", "Product Usage Events", "source", 100, 400, 300, 140,
      "logins, feature usage, session counts",
      { platform: "kafka", objectKind: "topic", owner: "product", access: "hourly batch export", volume: "10M events/day", freshness: "hourly", schemaDrift: "schema registry" }),
    card("ml_support", "Zendesk Tickets", "source", 100, 580, 300, 130,
      "support volume and sentiment proxy",
      { platform: "zendesk", objectKind: "api", owner: "support ops", access: "Fivetran connector", volume: "50k tickets/month", freshness: "daily" }),
    card("ml_sync", "Fivetran + Event Export", "ingest", 560, 230, 300, 155,
      "entity batch sync + hourly event unload to S3",
      { platform: "fivetran", objectKind: "connector", schedule: "hourly entities + hourly events", retryPolicy: "managed retry", replay: "connector resync", idempotencyKey: "account_id + updated_at", failureMode: "stale alert" }),
    card("ml_airflow", "Feature Pipeline DAG", "orchestrate", 560, 450, 300, 155,
      "orchestrates ingest, dbt features, training snapshot, drift checks",
      { platform: "airflow", objectKind: "dag", dagId: "churn_feature_daily", schedule: "daily 04:00 UTC", catchup: "backfill DAG for historical training", maxActiveRuns: "1", defaultRetries: "2", owner: "ML platform", sla: "06:00 feature freshness" }),
    card("ml_raw", "RAW_DB", "store", 1080, 240, 280, 160,
      "source-shaped landing for entities and events",
      { platform: "snowflake", objectKind: "database", layer: "raw", database: "RAW_DB", loadPattern: "append/merge", retention: "90d", owner: "data-platform" }),
    card("ml_silver", "SILVER_DB Entities", "store", 1080, 450, 280, 160,
      "conformed accounts, subscriptions, usage rollups",
      { platform: "snowflake", objectKind: "database", layer: "silver", database: "SILVER_DB", loadPattern: "merge", owner: "data-engineering" }),
    card("ml_labels", "Churn Labels", "table", 1380, 340, 280, 170,
      "account churned within 30d label per snapshot_date",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "ML engineering" }),
    card("ml_pit", "Point-in-Time Joins", "transform", 1620, 230, 300, 170,
      "features as-of snapshot_date; no future leakage",
      { platform: "dbt", objectKind: "model", framework: "SQL", buildMode: "incremental", dependencies: "silver entities + usage rollups", owner: "ML engineering" }),
    card("ml_feature_table", "ft_account_churn_daily", "table", 1620, 450, 320, 180,
      "offline feature table: one row per account per snapshot_date",
      { platform: "dbt", objectKind: "model", layer: "features", materialization: "incremental", modelLayer: "mart", owner: "ML engineering" }),
    card("ml_feature_store", "Databricks Feature Store", "serve", 2180, 230, 300, 170,
      "offline table registered; online store for inference",
      { platform: "databricks", objectKind: "feature-store", audience: "ML engineers", access: "Unity Catalog governed", refreshSla: "daily 06:00", criticality: "high", owner: "ML platform" }),
    card("ml_training", "Training Snapshot Export", "serve", 2180, 450, 300, 160,
      "labeled training set with point-in-time features",
      { platform: "databricks", objectKind: "notebook", audience: "data scientists", access: "workspace", refreshSla: "weekly retrain", criticality: "high", owner: "data science" }),
    card("ml_mlflow", "MLflow Model Registry", "serve", 2480, 230, 280, 160,
      "churn model versions with promotion gates",
      { platform: "databricks", objectKind: "model-registry", audience: "ML platform", access: "MLflow API", refreshSla: "on promotion", criticality: "high", owner: "ML platform" }),
    card("ml_endpoint", "Churn Scoring Endpoint", "serve", 2480, 450, 300, 170,
      "batch + real-time churn risk scores for CS",
      { platform: "databricks", objectKind: "serving-endpoint", audience: "customer success", access: "REST API", refreshSla: "daily batch + on-demand", criticality: "high", owner: "ML platform" }),
    card("ml_reverse", "Reverse ETL to CRM", "serve", 2480, 660, 280, 120,
      "push risk scores to Salesforce for outreach",
      { platform: "hightouch", objectKind: "reverse-etl", audience: "CS + sales", access: "managed sync", refreshSla: "daily", criticality: "medium", owner: "growth ops" }),
    card("ml_leakage", "Leakage Prevention Tests", "quality", 2720, 220, 300, 170,
      "no future usage in features; label window respected",
      { platform: "dbt", objectKind: "test", checks: "PIT join audit, max feature_ts <= snapshot_date", gate: "block feature publish", severity: "fail", targetScope: "feature table", owner: "ML engineering", action: "halt pipeline + fix SQL" }),
    card("ml_drift", "Distribution Drift Monitor", "monitor", 2720, 440, 300, 170,
      "PSI on key features; score distribution shift",
      { platform: "monte-carlo", objectKind: "monitor", condition: "feature PSI > 0.2, score drift", severity: "warn/fail", owner: "ML platform", action: "trigger retrain review", channel: "Slack #ml-alerts" }),
    card("ml_backfill", "Historical Backfill", "orchestrate", 2720, 660, 280, 120,
      "rebuild 2y training features by snapshot_date partition",
      { platform: "airflow", objectKind: "dag", dagId: "churn_feature_backfill", schedule: "on-demand", catchup: "true", owner: "ML platform", sla: "partition-level idempotent rebuild" })
  ],
  edges: [
    edge("ml_e_pg_sync", "ml_pg", "ml_sync", "batch", "batch"),
    edge("ml_e_usage_sync", "ml_usage", "ml_sync", "export", "batch"),
    edge("ml_e_support_sync", "ml_support", "ml_sync", "api", "api"),
    edge("ml_e_airflow_sync", "ml_airflow", "ml_sync", "schedules", "schedules", "none", "top", "bottom"),
    edge("ml_e_sync_raw", "ml_sync", "ml_raw", "loads", "loads"),
    edge("ml_e_raw_silver", "ml_raw", "ml_silver", "conforms", "materializes"),
    edge("ml_e_silver_labels", "ml_silver", "ml_labels", "labels", "builds"),
    edge("ml_e_silver_pit", "ml_silver", "ml_pit", "PIT join", "read"),
    edge("ml_e_pit_features", "ml_pit", "ml_feature_table", "materializes", "materializes"),
    edge("ml_e_labels_features", "ml_labels", "ml_feature_table", "joins label", "builds"),
    edge("ml_e_features_store", "ml_feature_table", "ml_feature_store", "registers", "publishes"),
    edge("ml_e_store_training", "ml_feature_store", "ml_training", "exports", "serves"),
    edge("ml_e_training_mlflow", "ml_training", "ml_mlflow", "trains", "builds"),
    edge("ml_e_mlflow_endpoint", "ml_mlflow", "ml_endpoint", "deploys", "publishes"),
    edge("ml_e_endpoint_reverse", "ml_endpoint", "ml_reverse", "activates", "serves"),
    edge("ml_e_leakage_features", "ml_leakage", "ml_feature_table", "gates", "tests", "none"),
    edge("ml_e_drift_endpoint", "ml_drift", "ml_endpoint", "monitors", "monitors", "none"),
    edge("ml_e_backfill_features", "ml_backfill", "ml_feature_table", "rebuilds", "batch", "none")
  ],
  relationships: [
    rel("ml_rel_features", "owns", "ml_features", ["ml_pit", "ml_feature_table", "ml_labels"], "feature engineering owns tables"),
    rel("ml_rel_ml_lifecycle", "builds", "ml_feature_store", ["ml_mlflow", "ml_endpoint"], "features feed ML lifecycle"),
    rel("ml_rel_ops", "monitors", "ml_ops", ["ml_leakage", "ml_drift", "ml_backfill"], "ops covers ML pipeline")
  ],
  boards: {}
};

Object.assign(mlBoard.nodes.find(n => n.id === "ml_feature_table"), {
  columns: "account_id string\nsnapshot_date date\ndays_since_login int\nmrr numeric\nticket_count_30d int\nfeature_usage_7d int\nchurned_30d boolean",
  grain: "one row per account per snapshot_date",
  primaryKey: "account_id, snapshot_date",
  timestamps: "snapshot_date",
  tests: "not_null: account_id; not_null: snapshot_date; PIT leakage test"
});

mlBoard.boards.ml_features = {
  title: "Point-in-Time Feature Detail",
  nodes: [
    card("ml_ft_pit_rule", "PIT Correctness Rule", "contract", 100, 120, 400, 180,
      "all features must be known as-of snapshot_date 23:59:59",
      { objectKind: "schema-contract", owner: "ML engineering", schemaPolicy: "max(feature_event_ts) <= snapshot_date", changePolicy: "leakage test blocks publish", producer: "feature SQL", consumer: "training + inference", sla: "zero tolerance for future data" }),
    table("ml_ft_usage_rollups", "int_account_usage_daily", 100, 360, 320, 230,
      "daily rollups: logins, features used, session minutes",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "incremental", modelLayer: "intermediate", owner: "ML engineering" },
      { columns: "account_id string\nusage_date date\nlogin_count int\nfeature_events int", grain: "one row per account per day", primaryKey: "account_id, usage_date", timestamps: "usage_date", tests: "not_null: account_id" }),
    table("ml_ft_snapshot", "ft_account_churn_daily", 480, 280, 360, 280,
      "PIT join of usage, billing, support → feature vector + label",
      { platform: "dbt", objectKind: "model", layer: "features", materialization: "incremental", uniqueKey: "account_id, snapshot_date", owner: "ML engineering" },
      { columns: "account_id string\nsnapshot_date date\nlogin_count_7d int\nmrr numeric\ntickets_30d int\nchurned_30d boolean", grain: "one row per account per snapshot_date", primaryKey: "account_id, snapshot_date", tests: "PIT test; not_null keys" })
  ],
  edges: [
    edge("ml_ft_e_rule_snap", "ml_ft_pit_rule", "ml_ft_snapshot", "governs", "contracts", "none"),
    edge("ml_ft_e_usage_snap", "ml_ft_usage_rollups", "ml_ft_snapshot", "PIT join", "builds")
  ],
  relationships: [rel("ml_ft_rel", "tests", "ml_ft_pit_rule", ["ml_ft_snapshot"], "PIT rule covers feature table")]
};

mlBoard.boards.ml_serve = {
  title: "Training & Serving Detail",
  nodes: [
    card("ml_sv_offline", "Offline Feature Table", "serve", 120, 180, 300, 170,
      "historical features for training and batch scoring",
      { platform: "databricks", objectKind: "feature-table", audience: "data science", access: "Feature Store offline", refreshSla: "daily", owner: "ML platform" }),
    card("ml_sv_online", "Online Feature Lookup", "serve", 120, 400, 300, 170,
      "low-latency features for real-time endpoint",
      { platform: "databricks", objectKind: "feature-store", audience: "inference service", access: "Feature Store online", refreshSla: "hourly", owner: "ML platform" }),
    card("ml_sv_model", "churn_risk_v3", "serve", 480, 280, 300, 200,
      "gradient boosted model; SHAP for CS explainability",
      { platform: "databricks", objectKind: "model-registry", audience: "CS team", access: "MLflow + endpoint", refreshSla: "weekly retrain", criticality: "high", owner: "data science" }),
    card("ml_sv_consistency", "Offline/Online Consistency Check", "quality", 480, 530, 340, 150,
      "compare offline vs online feature values for sample accounts",
      { platform: "databricks", objectKind: "test", checks: "feature value parity within tolerance", gate: "block endpoint promotion", severity: "fail", targetScope: "serving", owner: "ML platform", action: "halt deploy" })
  ],
  edges: [
    edge("ml_sv_e_off_model", "ml_sv_offline", "ml_sv_model", "trains", "builds"),
    edge("ml_sv_e_on_model", "ml_sv_online", "ml_sv_model", "serves", "queries"),
    edge("ml_sv_e_consistency", "ml_sv_consistency", "ml_sv_model", "gates", "tests", "none")
  ],
  relationships: []
};

mlBoard.boards.ml_sources = {
  title: "Entity & Event Source Detail",
  nodes: [
    table("ml_src_accounts", "accounts", 120, 170, 300, 220,
      "account master with plan and status",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "backend" },
      { columns: "account_id string\nplan string\nstatus string\ncreated_at timestamp\nupdated_at timestamp", grain: "one row per account", primaryKey: "account_id", timestamps: "created_at, updated_at", tests: "not_null: account_id" }),
    table("ml_src_usage", "usage_events", 460, 170, 300, 210,
      "hourly usage event export",
      { platform: "kafka", objectKind: "topic", layer: "source", owner: "product" },
      { columns: "event_id string\naccount_id string\nevent_name string\nevent_ts timestamp", grain: "one row per event", primaryKey: "event_id", timestamps: "event_ts", tests: "not_null: event_id" }),
    card("ml_src_label_def", "Churn Label Definition", "contract", 120, 440, 400, 160,
      "churned_30d = no paid activity within 30d after snapshot_date",
      { objectKind: "schema-contract", owner: "ML engineering", schemaPolicy: "label window documented", changePolicy: "label changes require model retrain", producer: "analytics", consumer: "training pipeline", sla: "label stable per model version" })
  ],
  edges: [
    edge("ml_src_e_acct_label", "ml_src_accounts", "ml_src_label_def", "defines entity", "contracts", "none"),
    edge("ml_src_e_usage_label", "ml_src_usage", "ml_src_label_def", "feeds features", "documents", "none")
  ],
  relationships: []
};

eventBoard.boards.evt_ops.nodes.push(
  card("evt_ops_mart_impact", "Mart Restatement Impact", "contract", 520, 480, 340, 150,
    "late events re-open funnel/retention partitions for 3 days",
    { objectKind: "freshness-sla", owner: "product analytics", schemaPolicy: "downstream dashboards may restate", changePolicy: "communicate to PMs if >1% shift", producer: "late policy", consumer: "dashboards" })
);
eventBoard.boards.evt_ops.edges.push(
  edge("evt_ops_e_late_impact", "evt_ops_late", "evt_ops_mart_impact", "triggers", "emits")
);

writeBoard("cdc-postgres-snowflake.json", cdcBoard);
writeBoard("clickstream-event-analytics.json", eventBoard);
writeBoard("ml-churn-feature-pipeline.json", mlBoard);
