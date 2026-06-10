import fs from "node:fs";
import { validateBoardBundle } from "./board-validation.mjs";

const empty = () => ({
  columns: "", grain: "", primaryKey: "", foreignKeys: "",
  timestamps: "", tests: "", parentId: ""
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
  id, kind, from, targets: targets.map(nodeId => ({ nodeId })),
  label, notes: "", display: { mode: "rollup", label }
});
const table = (id, label, x, y, w, h, notes, details, meta = {}) => ({
  ...card(id, label, "table", x, y, w, h, notes, details), ...meta
});

function writeBoard(filename, board) {
  const outPath = new URL(`../examples/${filename}`, import.meta.url);
  fs.writeFileSync(outPath, JSON.stringify(board, null, 2));
  validateBoardBundle(filename, board);
  console.log(`Wrote ${outPath.pathname} (${board.nodes.length} nodes, ${Object.keys(board.boards).length} detail boards)`);
}

// =============================================================================
// 1. B2B SaaS Daily ELT — Warehouse camp (Snowflake + Fivetran + dbt + Looker)
// Interview prompt #1: product DB, events, Stripe, CRM → marts by 8 AM
// =============================================================================
const saasBoard = {
  schemaVersion: 2,
  title: "B2B SaaS Daily ELT Platform",
  nodes: [
    area("saas_sources", "Source Systems", 60, 90, 460, 720,
      "Product DB, daily event export, Stripe billing, HubSpot + Salesforce CRM.",
      { boundaryKind: "source", scope: "domain", owner: "source owners", freshness: "hourly to daily" }),
    area("saas_ingest", "Extract & Load", 560, 90, 520, 720,
      "Fivetran connectors + Airflow publish gate; watermarks and resync.",
      { boundaryKind: "ingestion", platform: "fivetran", scope: "deployment", owner: "data-platform", sla: "loads complete 06:30" }),
    area("saas_raw", "Snowflake RAW_DB", 1120, 90, 460, 720,
      "Immutable source-shaped landing with audit columns.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "database", owner: "data-platform" }),
    area("saas_dbt", "dbt Transform & Model", 1620, 90, 580, 720,
      "Staging, intermediate, marts, snapshots, tests, semantic metrics.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "analytics engineering", projectName: "saas_analytics" }),
    area("saas_serve", "Business Serving", 2240, 90, 480, 720,
      "Approved marts, metrics, executive + GTM dashboards.",
      { boundaryKind: "semantic", platform: "looker", scope: "workspace", owner: "analytics" }),
    area("saas_gov", "Governance & Ops", 2760, 90, 500, 720,
      "Catalog, freshness monitors, contracts, backfill runbooks.",
      { boundaryKind: "governance", platform: "datahub", scope: "catalog", owner: "data-governance" }),

    card("saas_pg", "Product PostgreSQL", "source", 100, 200, 320, 150,
      "accounts, users, subscriptions, feature flags",
      { platform: "postgres", objectKind: "replica", owner: "product engineering", access: "read replica", volume: "15M rows/day", freshness: "hourly", schemaDrift: "contract-reviewed", sensitivity: "customer PII" }),
    card("saas_events", "Product Events Export", "source", 100, 390, 320, 140,
      "daily Parquet export of activation and usage events",
      { platform: "aws", objectKind: "s3-bucket", owner: "product", access: "daily S3 export", volume: "5M events/day", freshness: "daily 02:00", schemaDrift: "versioned export contract" }),
    card("saas_stripe", "Stripe Billing", "source", 100, 570, 320, 140,
      "charges, subscriptions, invoices, refunds",
      { platform: "stripe", objectKind: "api", owner: "revops", access: "Fivetran connector", volume: "200k events/day", freshness: "hourly", sensitivity: "financial" }),
    card("saas_crm", "HubSpot + Salesforce", "source", 100, 750, 320, 130,
      "leads, opportunities, campaigns, pipeline",
      { platform: "salesforce", objectKind: "api", owner: "GTM ops", access: "Fivetran connector", volume: "500k records/day", freshness: "daily" }),
    card("saas_contract", "Ingestion Contract", "contract", 130, 920, 280, 120,
      "keys, watermarks, freshness, schema policy",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "required keys + updated_at", changePolicy: "breaking changes need review", producer: "source owners", consumer: "analytics platform", sla: "per-source cadence" }),

    card("saas_fivetran", "Fivetran Connectors", "ingest", 600, 220, 300, 160,
      "managed EL for Postgres, Stripe, CRM; schema drift handled",
      { platform: "fivetran", objectKind: "connector", schedule: "hourly/daily by source", retryPolicy: "managed retry + resync", replay: "scoped historical sync", idempotencyKey: "source_pk + updated_at", failureMode: "connector alert" }),
    card("saas_event_load", "Event File Loader", "ingest", 600, 420, 300, 150,
      "Airflow copies daily Parquet into Snowflake stage",
      { platform: "airflow", objectKind: "task", schedule: "daily 03:00", retryPolicy: "2 retries + backoff", replay: "reprocess date partition", idempotencyKey: "event_id", failureMode: "missing file sensor alert" }),
    card("saas_airflow", "elt_daily_publish DAG", "orchestrate", 600, 610, 320, 160,
      "source freshness → loads → dbt build → publish gate by 07:00",
      { platform: "airflow", objectKind: "dag", dagId: "elt_daily_publish", schedule: "hourly connectors + daily marts", catchup: "backfill DAG for history", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform", sla: "07:00 publish gate" }),
    card("saas_raw_db", "RAW_DB", "store", 1160, 260, 300, 175,
      "source-shaped schemas: postgres, stripe, hubspot, events",
      { platform: "snowflake", objectKind: "database", layer: "raw", database: "RAW_DB", loadPattern: "append/merge", retention: "90d + archive", freshness: "per source SLA", owner: "data-platform" }),
    card("saas_audit", "load_run_audit", "table", 1160, 500, 300, 160,
      "run-level load ledger for replay",
      { platform: "snowflake", objectKind: "table", layer: "metadata", database: "RAW_DB", schema: "AUDIT", owner: "data-platform" }),

    card("saas_stg", "Staging Models", "table", 1660, 200, 260, 150,
      "rename, cast, dedupe, standardize grain",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "view/incremental", modelLayer: "staging", owner: "analytics engineering" }),
    card("saas_int", "Intermediate Models", "table", 1660, 390, 260, 150,
      "joins, ARR logic, activation rules",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate", owner: "analytics engineering" }),
    card("saas_marts", "Business Marts", "table", 1920, 290, 260, 160,
      "dim_account, fct_subscriptions, fct_usage_daily",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental/table", modelLayer: "mart", owner: "analytics" }),
    card("saas_tests", "dbt Tests", "quality", 1920, 500, 260, 150,
      "freshness, uniqueness, relationships, accepted values",
      { platform: "dbt", objectKind: "test", checks: "source freshness, unique, not_null, relationships", gate: "block critical marts", severity: "warn/fail by tier", targetScope: "dbt project", owner: "analytics engineering" }),
    card("saas_metrics", "Semantic Metrics", "metric", 2180, 200, 300, 165,
      "ARR, NRR, activation rate, logo retention",
      { platform: "dbt", objectKind: "metric", definition: "GTM-approved metrics", metricName: "ARR, NRR, activation, logo_retention", measure: "mart facts", calculationMethod: "sum/rate", timeGrain: "day/month", dimensions: "segment, plan, channel", owner: "analytics" }),
    card("saas_exec_dash", "Executive Dashboard", "serve", 2280, 420, 300, 160,
      "revenue, growth, retention for leadership",
      { platform: "looker", objectKind: "dashboard", audience: "executives + board", access: "role-based BI", refreshSla: "daily by 07:30", criticality: "high", owner: "analytics" }),
    card("saas_gtm_dash", "GTM Pipeline Dashboard", "serve", 2280, 620, 300, 150,
      "pipeline, conversion, campaign attribution",
      { platform: "looker", objectKind: "dashboard", audience: "sales + marketing", access: "role-based BI", refreshSla: "daily by 08:00", criticality: "high", owner: "GTM analytics" }),
    card("saas_catalog", "DataHub Catalog", "catalog", 2800, 200, 280, 155,
      "lineage, glossary, ownership, discovery",
      { platform: "datahub", objectKind: "catalog", owner: "data-governance", system: "DataHub", coverage: "raw, dbt, metrics, dashboards", lineage: "source → raw → dbt → BI" }),
    card("saas_monitor", "Freshness Monitors", "monitor", 2800, 400, 280, 155,
      "source, load, model, dashboard SLA coverage",
      { platform: "monte-carlo", objectKind: "monitor", condition: "stale, volume anomaly, test failure", severity: "warn/fail", owner: "data-platform", action: "page owner + label dashboard", channel: "Slack" }),
    card("saas_backfill", "Backfill Runbook", "contract", 2800, 600, 280, 140,
      "date-partition replay from immutable raw",
      { objectKind: "runbook", owner: "data-platform", schemaPolicy: "idempotent loads from raw", changePolicy: "metric restatement comms", producer: "data-platform", consumer: "dashboard owners", sla: "P2 ack 1h" })
  ],
  edges: [
    edge("saas_e_pg_ft", "saas_pg", "saas_fivetran", "hourly sync", "batch"),
    edge("saas_e_stripe_ft", "saas_stripe", "saas_fivetran", "api sync", "api"),
    edge("saas_e_crm_ft", "saas_crm", "saas_fivetran", "api sync", "api"),
    edge("saas_e_events_load", "saas_events", "saas_event_load", "daily files", "file"),
    edge("saas_e_contract_sources", "saas_contract", "saas_pg", "governs", "contracts", "none"),
    edge("saas_e_ft_raw", "saas_fivetran", "saas_raw_db", "loads", "loads"),
    edge("saas_e_load_raw", "saas_event_load", "saas_raw_db", "loads", "loads"),
    edge("saas_e_airflow_ft", "saas_airflow", "saas_fivetran", "schedules", "schedules", "none", "top", "bottom"),
    edge("saas_e_airflow_load", "saas_airflow", "saas_event_load", "schedules", "schedules", "none", "top", "bottom"),
    edge("saas_e_load_audit", "saas_fivetran", "saas_audit", "audits", "write"),
    edge("saas_e_raw_stg", "saas_raw_db", "saas_stg", "sources", "read"),
    edge("saas_e_stg_int", "saas_stg", "saas_int", "logic", "builds"),
    edge("saas_e_int_marts", "saas_int", "saas_marts", "materializes", "materializes"),
    edge("saas_e_tests_marts", "saas_tests", "saas_marts", "gates", "tests", "none"),
    edge("saas_e_marts_metrics", "saas_marts", "saas_metrics", "defines", "materializes"),
    edge("saas_e_metrics_exec", "saas_metrics", "saas_exec_dash", "serves", "serves"),
    edge("saas_e_marts_gtm", "saas_marts", "saas_gtm_dash", "powers", "serves"),
    edge("saas_e_catalog_marts", "saas_catalog", "saas_marts", "catalogs", "catalogs", "none"),
    edge("saas_e_monitor_raw", "saas_monitor", "saas_raw_db", "monitors", "monitors", "none"),
    edge("saas_e_backfill_raw", "saas_backfill", "saas_raw_db", "replay", "documents", "none")
  ],
  relationships: [
    rel("saas_rel_dbt", "owns", "saas_dbt", ["saas_stg", "saas_int", "saas_marts", "saas_tests", "saas_metrics"], "dbt owns modeling surface"),
    rel("saas_rel_contract", "contracts", "saas_contract", ["saas_pg", "saas_stripe", "saas_crm", "saas_events"], "contract covers producers"),
    rel("saas_rel_gov", "governs", "saas_gov", ["saas_catalog", "saas_monitor", "saas_backfill"], "governance covers published assets")
  ],
  boards: {}
};

Object.assign(saasBoard.nodes.find(n => n.id === "saas_audit"), {
  columns: "run_id string\nsource_name string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp",
  grain: "one row per load run", primaryKey: "run_id", timestamps: "started_at, finished_at",
  tests: "not_null: run_id; accepted_values: status"
});

saasBoard.boards.saas_sources = {
  title: "B2B SaaS Source Detail",
  nodes: [
    area("saas_src_entities", "Source Entities", 80, 80, 720, 540, "Core entities across product and GTM.", { boundaryKind: "source", scope: "domain" }),
    card("saas_src_contract", "Source Contract", "contract", 860, 120, 360, 200,
      "keys, watermarks, PII classification",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "PK + updated_at required", changePolicy: "additive preferred", producer: "source owner", consumer: "warehouse", sensitivity: "PII tagged" }),
    table("saas_src_accounts", "accounts", 120, 170, 300, 220, "B2B account master",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "product", sensitivity: "PII" },
      { columns: "account_id string\ncompany_name string\nplan string\ncreated_at timestamp\nupdated_at timestamp", grain: "one row per account", primaryKey: "account_id", timestamps: "created_at, updated_at", tests: "not_null: account_id" }),
    table("saas_src_subs", "subscriptions", 460, 170, 300, 210, "subscription lifecycle",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "product" },
      { columns: "subscription_id string\naccount_id string\nmrr numeric\nstatus string\nupdated_at timestamp", grain: "one row per subscription", primaryKey: "subscription_id", foreignKeys: "account_id", timestamps: "updated_at", tests: "not_null: subscription_id" }),
    table("saas_src_invoices", "stripe_invoices", 120, 430, 300, 200, "billing invoices",
      { platform: "stripe", objectKind: "api", layer: "source", owner: "revops", sensitivity: "financial" },
      { columns: "invoice_id string\naccount_id string\namount numeric\nstatus string\ninvoice_date date", grain: "one row per invoice", primaryKey: "invoice_id", timestamps: "invoice_date", tests: "not_null: invoice_id" }),
    table("saas_src_opps", "salesforce_opportunities", 460, 430, 300, 200, "CRM pipeline",
      { platform: "salesforce", objectKind: "api", layer: "source", owner: "sales ops" },
      { columns: "opportunity_id string\naccount_id string\nstage string\namount numeric\nclose_date date", grain: "one row per opportunity", primaryKey: "opportunity_id", tests: "not_null: opportunity_id" })
  ],
  edges: [
    edge("saas_src_e_acct", "saas_src_accounts", "saas_src_contract", "declares", "contracts", "none"),
    edge("saas_src_e_sub", "saas_src_subs", "saas_src_contract", "declares", "contracts", "none"),
    edge("saas_src_e_inv", "saas_src_invoices", "saas_src_contract", "declares", "contracts", "none"),
    edge("saas_src_e_opp", "saas_src_opps", "saas_src_contract", "declares", "contracts", "none")
  ],
  relationships: [rel("saas_src_rel", "contracts", "saas_src_contract", ["saas_src_accounts", "saas_src_subs", "saas_src_invoices", "saas_src_opps"], "contract covers entities")]
};

saasBoard.boards.saas_ingest = {
  title: "Extract & Load Detail",
  nodes: [
    card("saas_ing_dag", "elt_daily_publish", "orchestrate", 80, 200, 260, 180,
      "DAG: freshness sensors → connectors → dbt → publish",
      { platform: "airflow", objectKind: "dag", dagId: "elt_daily_publish", schedule: "hourly + daily gate", owner: "data-platform", sla: "07:00 publish" }),
    card("saas_ing_sensor", "source_freshness_sensor", "orchestrate", 400, 180, 240, 160,
      "blocks dbt if Postgres/Stripe stale",
      { platform: "airflow", objectKind: "sensor", taskId: "source_freshness_sensor", sensorType: "Fivetran + custom SQL", pokeInterval: "10m", timeout: "3h", mode: "reschedule" }),
    card("saas_ing_connectors", "run_fivetran_syncs", "orchestrate", 400, 380, 240, 160,
      "trigger connector syncs per source group",
      { platform: "airflow", objectKind: "task", taskId: "run_fivetran_syncs", operator: "FivetranOperator", retries: "2", pool: "source_extracts" }),
    card("saas_ing_events", "load_event_parquet", "orchestrate", 680, 280, 260, 170,
      "COPY INTO raw.events from S3 stage",
      { platform: "airflow", objectKind: "task", taskId: "load_event_parquet", operator: "SnowflakeOperator", retries: "2", pool: "warehouse_loads" }),
    table("saas_ing_audit", "raw.load_audit", 680, 500, 300, 200, "load run ledger",
      { platform: "snowflake", objectKind: "table", layer: "metadata", database: "RAW_DB", schema: "AUDIT" },
      { columns: "run_id string\nsource_name string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp", grain: "one row per run", primaryKey: "run_id", timestamps: "started_at, finished_at", tests: "not_null: run_id" })
  ],
  edges: [
    edge("saas_ing_e_dag_sensor", "saas_ing_dag", "saas_ing_sensor", "runs", "runs"),
    edge("saas_ing_e_sensor_conn", "saas_ing_sensor", "saas_ing_connectors", "ready", "runs"),
    edge("saas_ing_e_conn_events", "saas_ing_connectors", "saas_ing_events", "then", "depends"),
    edge("saas_ing_e_events_audit", "saas_ing_events", "saas_ing_audit", "writes", "write")
  ],
  relationships: []
};

saasBoard.boards.saas_dbt = {
  title: "dbt Project Detail",
  nodes: [
    table("saas_dbt_stg_accounts", "stg_accounts", 100, 160, 280, 220,
      "cleaned account dimension source",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "view", modelLayer: "staging", owner: "analytics engineering" },
      { columns: "account_id string\nplan string\nsegment string\nupdated_at timestamp", grain: "one row per account", primaryKey: "account_id", tests: "unique: account_id" }),
    table("saas_dbt_int_arr", "int_arr_by_account", 420, 160, 300, 220,
      "ARR logic joining subs + invoices",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate", owner: "analytics engineering" },
      { columns: "account_id string\nmonth date\narr numeric", grain: "one row per account per month", primaryKey: "account_id, month", tests: "not_null: account_id" }),
    table("saas_dbt_fct_usage", "fct_usage_daily", 100, 430, 300, 230,
      "daily activation and feature usage facts",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", owner: "analytics" },
      { columns: "account_id string\ndate_key int\ndau int\nfeatures_used int", grain: "one row per account per day", primaryKey: "account_id, date_key", tests: "not_null: account_id" }),
    table("saas_dbt_dim_account", "dim_account", 440, 430, 280, 220,
      "conformed account dimension for BI",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "analytics" },
      { columns: "account_key string\naccount_id string\nsegment string\nplan string", grain: "one row per account", primaryKey: "account_key", tests: "unique: account_key" }),
    card("saas_dbt_freshness", "source freshness tests", "quality", 760, 280, 280, 160,
      "warn if Postgres >2h, Stripe >4h stale",
      { platform: "dbt", objectKind: "test", checks: "source freshness", gate: "block marts", severity: "fail", owner: "analytics engineering" })
  ],
  edges: [
    edge("saas_dbt_e_stg_int", "saas_dbt_stg_accounts", "saas_dbt_int_arr", "ARR logic", "builds"),
    edge("saas_dbt_e_int_dim", "saas_dbt_int_arr", "saas_dbt_dim_account", "conforms", "materializes"),
    edge("saas_dbt_e_stg_fct", "saas_dbt_stg_accounts", "saas_dbt_fct_usage", "usage facts", "builds"),
    edge("saas_dbt_e_fresh_fct", "saas_dbt_freshness", "saas_dbt_fct_usage", "gates", "tests", "none")
  ],
  relationships: []
};

saasBoard.boards.saas_serve = {
  title: "Serving & Metrics Detail",
  nodes: [
    card("saas_srv_arr", "ARR / NRR Metrics", "metric", 120, 180, 320, 180,
      "finance-facing recurring revenue metrics",
      { platform: "dbt", objectKind: "metric", metricName: "ARR, NRR", measure: "int_arr_by_account", calculationMethod: "sum/rate", timeGrain: "month", dimensions: "segment, plan", owner: "finance analytics" }),
    card("saas_srv_activation", "Activation Rate", "metric", 120, 400, 320, 160,
      "accounts reaching activation milestone within 14d",
      { platform: "dbt", objectKind: "metric", metricName: "activation_rate", measure: "fct_usage_daily", calculationMethod: "rate", timeGrain: "week", dimensions: "segment, channel", owner: "product analytics" }),
    card("saas_srv_exec", "Executive Looker Dashboard", "serve", 500, 200, 320, 180,
      "ARR, NRR, logo retention, pipeline",
      { platform: "looker", objectKind: "dashboard", audience: "executives", refreshSla: "07:30 daily", criticality: "high", owner: "analytics" }),
    card("saas_srv_gtm", "GTM Looker Dashboard", "serve", 500, 430, 320, 170,
      "pipeline coverage, win rate, campaign ROI",
      { platform: "looker", objectKind: "dashboard", audience: "GTM leaders", refreshSla: "08:00 daily", criticality: "high", owner: "GTM analytics" })
  ],
  edges: [
    edge("saas_srv_e_arr_exec", "saas_srv_arr", "saas_srv_exec", "headline KPIs", "serves"),
    edge("saas_srv_e_act_gtm", "saas_srv_activation", "saas_srv_gtm", "product funnel", "serves"),
    edge("saas_srv_e_arr_gtm", "saas_srv_arr", "saas_srv_gtm", "revenue context", "materializes", "none")
  ],
  relationships: []
};

// =============================================================================
// 2. Partner File Drop + Quarantine — File-ingest camp (SFTP → S3 → warehouse)
// Interview prompt #7: late files, malformed data, manifest, atomic promotion
// =============================================================================
const fileBoard = {
  schemaVersion: 2,
  title: "Partner File Ingestion with Quarantine",
  nodes: [
    area("file_sources", "Partner Sources", 60, 90, 420, 720,
      "Finance ERP extracts and partner CSV/Parquet via SFTP.",
      { boundaryKind: "source", platform: "aws", scope: "domain", owner: "finance + partnerships", freshness: "daily batch" }),
    area("file_landing", "Landing & Validation", 520, 90, 560, 720,
      "SFTP → S3 landing → manifest/checksum → schema gate → accepted vs quarantine.",
      { boundaryKind: "ingestion", platform: "aws", scope: "deployment", owner: "data-platform", sla: "files processed by 05:00" }),
    area("file_warehouse", "Snowflake Warehouse", 1120, 90, 480, 720,
      "Accepted files loaded to raw; quarantine retained for partner feedback.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "database", owner: "data-platform" }),
    area("file_transform", "Transform & Marts", 1640, 90, 520, 720,
      "dbt staging, conformed dimensions, finance aggregates.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "analytics engineering" }),
    area("file_serve", "Finance & Partner Reporting", 2200, 90, 460, 720,
      "Reconciliation dashboards and partner SLA reports.",
      { boundaryKind: "semantic", platform: "tableau", scope: "workspace", owner: "finance analytics" }),
    area("file_ops", "Ops & Partner Workflow", 2700, 90, 500, 720,
      "Quarantine reports, re-send handling, late file policy, monitors.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "catalog", owner: "data-platform" }),

    card("file_erp", "SAP ERP Extract", "source", 100, 210, 300, 150,
      "daily GL and AP/AR CSV extracts",
      { platform: "aws", objectKind: "s3-bucket", owner: "finance", access: "SFTP → S3 Transfer Family", volume: "2 GB/day", freshness: "daily 01:00", schemaDrift: "versioned file contract v2", sensitivity: "financial" }),
    card("file_partner", "Partner Revenue Share", "source", 100, 400, 300, 150,
      "partner CSV with revenue attribution columns",
      { platform: "aws", objectKind: "s3-bucket", owner: "partnerships", access: "partner SFTP", volume: "200 MB/day", freshness: "daily; may arrive late", schemaDrift: "contract per partner" }),
    card("file_contract", "File Delivery Contract", "contract", 100, 590, 300, 140,
      "schema, manifest, checksum, late-file policy",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "required columns + file naming convention", changePolicy: "partner notified 2 weeks ahead", producer: "partner/finance", consumer: "ingest pipeline", sla: "delivery by 02:00; late up to 48h" }),
    card("file_sftp", "AWS Transfer Family", "ingest", 560, 210, 300, 155,
      "managed SFTP endpoints land to landing bucket",
      { platform: "aws", objectKind: "connector", schedule: "continuous drop", retryPolicy: "N/A — partner-driven", replay: "partner re-send", idempotencyKey: "file_name + checksum", failureMode: "missing manifest alert" }),
    card("file_validate", "Validation Job", "transform", 560, 410, 300, 165,
      "schema check, checksum, row count vs manifest",
      { platform: "airflow", objectKind: "task", framework: "Python/Great Expectations", buildMode: "batch per file", owner: "data-engineering" }),
    card("file_promote", "Atomic Promotion", "orchestrate", 560, 610, 300, 150,
      "move passing files landing/ → accepted/; failures → quarantine/",
      { platform: "airflow", objectKind: "dag", dagId: "partner_file_ingest", schedule: "every 30m + daily closeout", owner: "data-platform", sla: "05:00 finance load" }),
    card("file_landing_s3", "s3://landing/partner/", "store", 920, 230, 300, 160,
      "pre-validation immutable landing",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", partitioning: "partner/ingest_date", retention: "30d", owner: "data-platform" }),
    card("file_quarantine_s3", "s3://quarantine/partner/", "store", 920, 440, 300, 160,
      "failed files + error sidecar JSON",
      { platform: "aws", objectKind: "s3-bucket", layer: "quarantine", partitioning: "partner/error_date", retention: "90d", owner: "data-platform" }),
    card("file_accepted_s3", "s3://accepted/partner/", "store", 920, 650, 300, 140,
      "validated files ready for warehouse load",
      { platform: "aws", objectKind: "s3-bucket", layer: "accepted", partitioning: "partner/business_date", retention: "7y lifecycle", owner: "data-platform" }),
    card("file_raw", "RAW_PARTNER_DB", "store", 1160, 320, 300, 175,
      "Snowflake raw tables per partner feed",
      { platform: "snowflake", objectKind: "database", layer: "raw", database: "RAW_PARTNER_DB", loadPattern: "append by file", owner: "data-platform" }),
    card("file_stg", "dbt Staging", "table", 1680, 260, 260, 150,
      "typed, deduped partner and ERP rows",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "incremental", modelLayer: "staging", owner: "analytics engineering" }),
    card("file_marts", "Finance Marts", "table", 1680, 450, 260, 155,
      "fct_partner_revenue, dim_partner, gl_summary",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "finance analytics" }),
    card("file_reconcile", "File Reconciliation", "quality", 1940, 350, 280, 160,
      "row counts vs manifest; sum checks vs ERP control totals",
      { platform: "dbt", objectKind: "test", checks: "row count, control total reconcile", gate: "block marts on fail", severity: "fail", targetScope: "partner loads", owner: "finance analytics", action: "hold publish + notify partner" }),
    card("file_fin_dash", "Finance Reconciliation Dashboard", "serve", 2240, 300, 300, 170,
      "accepted vs quarantine volume, partner SLA, control totals",
      { platform: "tableau", objectKind: "dashboard", audience: "finance + partnerships", refreshSla: "daily 06:00", criticality: "high", owner: "finance analytics" }),
    card("file_partner_report", "Partner Error Report", "serve", 2240, 520, 300, 160,
      "daily quarantine CSV emailed to partner contacts",
      { platform: "aws", objectKind: "report", audience: "external partners", access: "automated email/SFTP return", refreshSla: "daily 06:30", criticality: "medium", owner: "partnerships" }),
    card("file_late_policy", "Late File Policy", "contract", 2740, 220, 300, 165,
      "accept files up to 48h late; reprocess business_date partition",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "business_date in filename", changePolicy: "restate finance marts if late", producer: "partners", consumer: "finance marts", sla: "48h late window" }),
    card("file_monitor", "Ingest Monitors", "monitor", 2740, 430, 300, 165,
      "missing manifest, zero-byte files, quarantine spike",
      { platform: "monte-carlo", objectKind: "monitor", condition: "missing file, quarantine rate, schema drift", severity: "warn/fail", owner: "data-platform", action: "Slack #data-ops + partner email", channel: "Slack" }),
    card("file_runbook", "Partner Re-send Runbook", "contract", 2740, 640, 300, 140,
      "checksum mismatch → request re-send; idempotent reload",
      { objectKind: "runbook", owner: "partnerships", schemaPolicy: "same filename + new checksum", changePolicy: "reload overwrites partition", producer: "partner", consumer: "ingest DAG" })
  ],
  edges: [
    edge("file_e_erp_sftp", "file_erp", "file_sftp", "SFTP drop", "file"),
    edge("file_e_partner_sftp", "file_partner", "file_sftp", "SFTP drop", "file"),
    edge("file_e_contract_erp", "file_contract", "file_erp", "governs", "contracts", "none"),
    edge("file_e_sftp_landing", "file_sftp", "file_landing_s3", "lands", "loads"),
    edge("file_e_landing_validate", "file_landing_s3", "file_validate", "validate", "read"),
    edge("file_e_validate_accepted", "file_validate", "file_accepted_s3", "pass", "write"),
    edge("file_e_validate_quarantine", "file_validate", "file_quarantine_s3", "fail", "write"),
    edge("file_e_promote_validate", "file_promote", "file_validate", "schedules", "schedules", "none", "top", "bottom"),
    edge("file_e_accepted_raw", "file_accepted_s3", "file_raw", "COPY INTO", "loads"),
    edge("file_e_raw_stg", "file_raw", "file_stg", "stage", "read"),
    edge("file_e_stg_marts", "file_stg", "file_marts", "materializes", "materializes"),
    edge("file_e_reconcile_marts", "file_reconcile", "file_marts", "gates", "tests", "none"),
    edge("file_e_marts_dash", "file_marts", "file_fin_dash", "serves", "serves"),
    edge("file_e_quarantine_report", "file_quarantine_s3", "file_partner_report", "feeds", "serves"),
    edge("file_e_late_marts", "file_late_policy", "file_marts", "governs", "contracts", "none"),
    edge("file_e_monitor_quarantine", "file_monitor", "file_quarantine_s3", "monitors", "monitors", "none"),
    edge("file_e_runbook_quarantine", "file_runbook", "file_quarantine_s3", "documents", "documents", "none")
  ],
  relationships: [
    rel("file_rel_contract", "contracts", "file_contract", ["file_erp", "file_partner"], "contract covers feeds"),
    rel("file_rel_transform", "owns", "file_transform", ["file_stg", "file_marts", "file_reconcile"], "dbt owns partner models"),
    rel("file_rel_ops", "monitors", "file_ops", ["file_late_policy", "file_monitor", "file_runbook"], "ops covers partner workflow")
  ],
  boards: {}
};

fileBoard.boards.file_landing = {
  title: "Landing & Validation Detail",
  nodes: [
    area("file_val_flow", "Validation Flow", 80, 80, 900, 560, "Manifest → schema → checksum → promote.", { boundaryKind: "ingestion", platform: "airflow", scope: "task-group" }),
    card("file_val_manifest", "Manifest Check", "quality", 120, 180, 300, 170,
      "_manifest.json lists files, row counts, checksums",
      { platform: "airflow", objectKind: "task", checks: "all files present, checksum match", gate: "fail → quarantine entire batch", severity: "fail", owner: "data-engineering" }),
    card("file_val_schema", "Schema Validation", "quality", 120, 400, 300, 170,
      "Great Expectations against partner contract v2",
      { platform: "airflow", objectKind: "test", checks: "required columns, types, null thresholds", gate: "row-level quarantine", severity: "fail", targetScope: "per file", owner: "data-engineering" }),
    card("file_val_promote", "Promote Task", "orchestrate", 480, 280, 280, 180,
      "atomic S3 copy landing → accepted or quarantine",
      { platform: "airflow", objectKind: "task", taskId: "promote_validated_files", operator: "S3CopyOperator", retries: "1", triggerRule: "all_success" }),
    table("file_val_errors", "quarantine_error_log", 480, 500, 320, 220,
      "one row per quarantined file with reason",
      { platform: "snowflake", objectKind: "table", layer: "metadata", database: "RAW_PARTNER_DB", schema: "AUDIT" },
      { columns: "file_name string\npartner string\nerror_reason string\nrow_count number\nquarantined_at timestamp", grain: "one row per quarantined file", primaryKey: "file_name, quarantined_at", timestamps: "quarantined_at", tests: "not_null: error_reason" })
  ],
  edges: [
    edge("file_val_e_man_schema", "file_val_manifest", "file_val_schema", "then", "depends"),
    edge("file_val_e_schema_promote", "file_val_schema", "file_val_promote", "on pass", "runs"),
    edge("file_val_e_promote_errors", "file_val_promote", "file_val_errors", "logs failures", "write")
  ],
  relationships: []
};

fileBoard.boards.file_warehouse = {
  title: "Raw & Accepted Detail",
  nodes: [
    table("file_wh_erp", "raw.erp_gl", 120, 170, 320, 250,
      "accepted ERP GL lines",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_PARTNER_DB", schema: "ERP", tableName: "GL_LINES", loadPattern: "append by file" },
      { columns: "gl_id string\naccount_code string\namount numeric\nbusiness_date date\n_file_name string\n_loaded_at timestamp", grain: "one row per GL line", primaryKey: "gl_id", timestamps: "_loaded_at", tests: "not_null: gl_id" }),
    table("file_wh_partner", "raw.partner_revenue", 480, 170, 320, 240,
      "accepted partner revenue share rows",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_PARTNER_DB", schema: "PARTNER", tableName: "REVENUE_SHARE", loadPattern: "append by file" },
      { columns: "partner_id string\nrevenue numeric\nbusiness_date date\n_file_name string\n_loaded_at timestamp", grain: "one row per partner per day", primaryKey: "partner_id, business_date", timestamps: "_loaded_at", tests: "not_null: partner_id" }),
    card("file_wh_meta", "File Metadata Columns", "contract", 300, 460, 360, 150,
      "_file_name, _checksum, _manifest_id, _loaded_at required",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "audit columns on every raw row", changePolicy: "immutable accepted files" })
  ],
  edges: [
    edge("file_wh_e_meta_erp", "file_wh_meta", "file_wh_erp", "documents", "documents", "none"),
    edge("file_wh_e_meta_partner", "file_wh_meta", "file_wh_partner", "documents", "documents", "none")
  ],
  relationships: []
};

fileBoard.boards.file_ops = {
  title: "Partner Ops Detail",
  nodes: [
    card("file_ops_late", "Late Arrival Handling", "contract", 120, 180, 360, 180,
      "files up to 48h late reload business_date partition; finance notified",
      { objectKind: "freshness-sla", owner: "finance analytics", sla: "48h window", changePolicy: "mart restatement if >0.5% revenue shift" }),
    card("file_ops_resend", "Re-send Protocol", "contract", 120, 410, 360, 170,
      "partner replaces file with same name + new checksum",
      { objectKind: "runbook", owner: "partnerships", schemaPolicy: "idempotent by file_name + business_date", producer: "partner", consumer: "ingest DAG" }),
    card("file_ops_report", "Daily Quarantine Report", "serve", 540, 280, 320, 180,
      "CSV of errors emailed to partner contacts by 06:30",
      { platform: "aws", objectKind: "report", audience: "external partners", refreshSla: "daily 06:30", owner: "partnerships" }),
    card("file_ops_escalation", "SLA Escalation", "monitor", 540, 510, 320, 160,
      "missing file by 03:00 → escalate to partnerships",
      { platform: "monte-carlo", objectKind: "monitor", condition: "missing manifest by cutoff", severity: "fail", owner: "data-platform", action: "email partner + finance", channel: "email" })
  ],
  edges: [
    edge("file_ops_e_late_resend", "file_ops_late", "file_ops_resend", "may trigger", "emits", "none"),
    edge("file_ops_e_resend_report", "file_ops_resend", "file_ops_report", "documents", "documents"),
    edge("file_ops_e_escalation_late", "file_ops_escalation", "file_ops_late", "related", "alerts", "none")
  ],
  relationships: []
};

writeBoard("b2b-saas-daily-elt.json", saasBoard);
writeBoard("partner-file-ingest-quarantine.json", fileBoard);
