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
  id,
  label,
  type: "area",
  notes,
  x,
  y,
  width: w,
  height: h,
  ...empty(),
  details
});

const card = (id, label, type, x, y, w, h, notes, details) => ({
  id,
  label,
  type,
  notes,
  x,
  y,
  width: w,
  height: h,
  ...empty(),
  details
});

const edge = (id, from, to, label, kind, direction = "forward", fromSide = "right", toSide = "left") => ({
  id,
  from,
  to,
  label,
  kind,
  direction,
  fromSide,
  toSide
});

const rel = (id, kind, from, targets, label) => ({
  id,
  kind,
  from,
  targets: targets.map(nodeId => ({ nodeId })),
  label,
  notes: "",
  display: { mode: "rollup", label }
});

const board = {
  schemaVersion: 2,
  title: "AI SaaS Daily Analytics Platform - NimbusAI",
  nodes: [
    area("saas_sources", "Source Systems", 60, 90, 480, 720,
      "Product Postgres, Segment-like events, Stripe connector, CRM/CS API.",
      { boundaryKind: "source", scope: "domain", owner: "product + revops + CS", freshness: "hourly to daily" }),
    area("saas_ingest", "Extract, Load & Readiness", 580, 90, 560, 720,
      "Airflow TaskGroups, S3 staging, COPY INTO, Stripe SqlSensors, fan-in gate.",
      { boundaryKind: "ingestion", platform: "airflow", scope: "deployment", owner: "data-platform", sla: "core sources ready by 06:00" }),
    area("saas_raw", "Snowflake RAW Layer", 1180, 90, 500, 720,
      "Append-only raw landing for replay, backfills, and audit.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "database", owner: "data-platform", freshness: "daily batch" }),
    area("saas_transform", "dbt Modeling", 1720, 90, 560, 720,
      "Staging dedupe, identity bridge, SCD2 history, facts, marts, tests.",
      { boundaryKind: "transformation", platform: "dbt", scope: "project", owner: "analytics engineering" }),
    area("saas_consumers", "Dashboards & Metrics", 2320, 90, 540, 720,
      "Exec, product, finance, CS dashboards and semantic metric layer.",
      { boundaryKind: "semantic", platform: "snowflake", scope: "schema", owner: "analytics + GTM" }),
    area("saas_governance", "Quality, Freshness & PII", 2900, 90, 520, 720,
      "Blocker vs warning policy, late events, reconciliation, monitors.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "catalog", owner: "data-platform" }),

    card("saas_pg", "Product PostgreSQL", "source", 100, 200, 300, 150,
      "accounts, users, workspaces, memberships",
      { platform: "postgres", objectKind: "replica", owner: "product engineering", access: "read replica", volume: "low millions rows", freshness: "updated_at incremental", schemaDrift: "migration-reviewed", sensitivity: "user email PII" }),
    card("saas_events", "Product Event Files", "source", 100, 390, 300, 150,
      "Segment-like JSON events in S3 hourly partitions",
      { platform: "aws", objectKind: "s3-bucket", owner: "product engineering", access: "S3 event prefix + manifest", volume: "100K-2M events/day", freshness: "hourly partitions; daily manifest ~02:00", schemaDrift: "flexible JSON + governed core events", sensitivity: "behavioral" }),
    card("saas_stripe", "Stripe Billing", "source", 100, 580, 300, 140,
      "customers, subscriptions, invoices, charges, refunds",
      { platform: "stripe", objectKind: "api", owner: "revops", access: "Fivetran managed connector", volume: "moderate billing volume", freshness: "sync every 30m", schemaDrift: "vendor-controlled", sensitivity: "financial" }),
    card("saas_crm", "CRM / Customer Success API", "source", 100, 750, 300, 130,
      "crm_accounts, opportunities, health snapshots, touchpoints",
      { platform: "salesforce", objectKind: "api", owner: "customer success", access: "paginated REST API", volume: "daily snapshots + incremental objects", freshness: "can lag 1 day", schemaDrift: "API versioned", sensitivity: "CSM notes PII" }),
    card("saas_contract", "Source Contracts", "contract", 130, 900, 280, 120,
      "keys, watermarks, blocking vs warning sources",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "natural keys + timestamps required", changePolicy: "additive preferred; core events governed", producer: "source owners", consumer: "analytics platform", sensitivity: "PII classified", sla: "exec dashboard by 08:00" }),

    card("saas_airflow", "ai_saas_daily_analytics", "orchestrate", 630, 200, 320, 165,
      "one daily DAG: four source TaskGroups fan into dbt build",
      { platform: "airflow", objectKind: "dag", dagId: "ai_saas_daily_analytics", schedule: "0 5 * * *", catchup: "false; scoped backfill DAG for history", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform", sla: "08:00 dashboard publish" }),
    card("saas_pg_extract", "Postgres Incremental Extract", "ingest", 630, 410, 300, 155,
      "updated_at watermark + lookback; CSV/JSON to S3",
      { platform: "airflow", objectKind: "task", schedule: "daily", retryPolicy: "3 retries exponential backoff", replay: "re-extract interval by watermark", idempotencyKey: "pk + updated_at + _batch_id", failureMode: "block core build" }),
    card("saas_event_manifest", "Event Manifest Sensor", "ingest", 630, 600, 300, 155,
      "S3KeySensor waits for daily manifest before COPY",
      { platform: "airflow", objectKind: "sensor", taskId: "wait_for_events_manifest", sensorType: "S3KeySensor", pokeInterval: "10m", timeout: "3h", mode: "reschedule", triggerRule: "all_success" }),
    card("saas_stripe_sensor", "Stripe Freshness Sensors", "ingest", 960, 300, 300, 155,
      "SqlSensor on _fivetran_synced in Snowflake",
      { platform: "airflow", objectKind: "sensor", taskId: "wait_for_stripe_sync", sensorType: "SqlSensor", pokeInterval: "5m", timeout: "2h", mode: "reschedule", triggerRule: "all_success" }),
    card("saas_crm_api", "CRM Paginated Extract", "ingest", 960, 500, 300, 155,
      "cursor pagination + updated_at filter; health daily snapshot",
      { platform: "airflow", objectKind: "task", schedule: "daily", retryPolicy: "page-level retry", replay: "watermark in metadata table", idempotencyKey: "object_id + updated_at + _batch_id", failureMode: "warn-only for CRM branch" }),
    card("saas_s3_stage", "S3 Raw Staging", "store", 960, 700, 300, 140,
      "immutable extracts before Snowflake COPY",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw staging", loadPattern: "append-only", partitioning: "source/ingest_date", retention: "2y lifecycle", freshness: "per source SLA", owner: "data-platform" }),

    card("saas_snow_raw", "Snowflake RAW", "store", 1220, 280, 300, 175,
      "append-only raw tables + connector landing",
      { platform: "snowflake", objectKind: "database", layer: "raw", database: "RAW_DB", schema: "NIMBUSAI", loadPattern: "append-only + connector sync", partitioning: "ingest_date", retention: "full history for replay", owner: "data-platform" }),
    card("saas_stripe_raw", "Stripe Connector Tables", "store", 1220, 500, 300, 155,
      "managed connector lands subscriptions, invoices, charges",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "STRIPE", loadPattern: "connector-managed", freshness: "every 30m", owner: "revops" }),

    card("saas_dbt", "dbt nimbusai_analytics", "transform", 1760, 240, 280, 160,
      "staging, intermediate, marts, snapshots, source freshness",
      { platform: "dbt", objectKind: "project", framework: "dbt-snowflake", buildMode: "tag:daily_ai_saas", dependencies: "raw sources ready", freshness: "daily by 07:30", owner: "analytics engineering", projectName: "nimbusai_analytics" }),
    card("saas_identity", "Identity Bridge", "transform", 1760, 440, 280, 150,
      "product account ↔ Stripe customer ↔ CRM account",
      { platform: "dbt", objectKind: "model", framework: "dbt", buildMode: "table", dependencies: "stg_accounts, stg_stripe_customers, stg_crm_accounts", owner: "analytics engineering" }),
    card("saas_scd2", "Account & Subscription SCD2", "transform", 1760, 630, 280, 150,
      "historical attribution for segment, owner, plan",
      { platform: "dbt", objectKind: "snapshot", framework: "dbt snapshot", buildMode: "timestamp/check", dependencies: "stg_accounts, stg_subscriptions", owner: "analytics engineering" }),
    card("saas_facts", "Core Facts", "table", 2080, 300, 280, 175,
      "fct_product_event, fct_ai_run, fct_invoice_line_item, fct_subscription_mrr_daily",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", owner: "analytics engineering" }),
    card("saas_marts", "Business Marts", "table", 2080, 520, 280, 175,
      "mart_daily_product_kpis, mart_monthly_revenue_kpis, mart_account_360_current",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table/incremental", modelLayer: "mart", owner: "analytics engineering" }),

    card("saas_exec_dash", "Executive KPI Dashboard", "serve", 2360, 200, 300, 155,
      "DAU/WAU/MAU, MRR, churn, activation by 08:00",
      { platform: "looker", objectKind: "dashboard", audience: "executives", access: "role-based BI", refreshSla: "daily 08:00", criticality: "high", owner: "analytics" }),
    card("saas_product_dash", "Product Analytics", "serve", 2360, 390, 300, 155,
      "activation, retention, AI usage by plan/segment",
      { platform: "looker", objectKind: "dashboard", audience: "product managers", access: "SQL + BI", refreshSla: "daily 08:00", criticality: "high", owner: "product analytics" }),
    card("saas_finance_dash", "Finance & RevOps", "serve", 2360, 580, 300, 155,
      "MRR, NRR, invoices, cash, refunds, reconciliation",
      { platform: "looker", objectKind: "dashboard", audience: "finance + revops", access: "restricted BI", refreshSla: "daily 08:00", criticality: "high", owner: "finance analytics" }),
    card("saas_cs_dash", "Customer Success 360", "serve", 2680, 390, 280, 155,
      "health scores, risk accounts, usage vs revenue",
      { platform: "looker", objectKind: "dashboard", audience: "CSMs", access: "role-based BI", refreshSla: "daily 08:30 (warn if CRM stale)", criticality: "medium", owner: "customer success" }),
    card("saas_metrics", "Semantic Metrics", "metric", 2680, 200, 280, 150,
      "DAU, activation, MRR, NRR, AI runs, net cash revenue",
      { platform: "dbt", objectKind: "metric", definition: "finance-reviewed metric contracts", metricName: "dau, activation_rate, mrr, nrr, ai_runs, net_cash_revenue", measure: "mart facts", calculationMethod: "count/distinct/rate/sum", timeGrain: "day/week/month", dimensions: "account, plan, segment, owner", owner: "analytics" }),

    card("saas_quality", "Publish Quality Gate", "quality", 2940, 200, 280, 155,
      "dbt tests block exec dashboard on critical failures",
      { platform: "dbt", objectKind: "test", checks: "uniqueness, not_null, freshness, reconciliation", gate: "block product + finance marts", severity: "fail critical / warn CRM", targetScope: "tag:daily_ai_saas", owner: "data-platform", action: "halt DAG + notify", channel: "Slack #data-alerts" }),
    card("saas_late_policy", "Late Event Policy", "contract", 2940, 400, 280, 140,
      "event_at vs received_at vs _ingested_at; affected-day recompute",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "preserve all three timestamps", changePolicy: "aggregates filter on _ingested_at, group by event_at", producer: "event collector", consumer: "product marts", sla: "3h allowed lateness for daily publish" }),
    card("saas_pii_policy", "PII & Access Policy", "catalog", 2940, 580, 280, 150,
      "hash emails in marts; restrict raw + CRM notes",
      { platform: "snowflake", objectKind: "policy", owner: "security + governance", system: "Snowflake RBAC + masking", coverage: "raw, staging, marts", classification: "email + CSM notes restricted", accessPolicy: "least privilege; marts minimized" }),
    card("saas_monitor", "Freshness Monitors", "monitor", 3240, 300, 280, 155,
      "blockers: events, Postgres, Stripe; warnings: CRM",
      { platform: "monte-carlo", objectKind: "monitor", condition: "stale sources, zero-row loads, duplicate spike, reconcile drift", severity: "block product/Stripe; warn CRM", owner: "data-platform", action: "page data-platform", channel: "Slack + PagerDuty" })
  ],
  edges: [
    edge("saas_e_pg_extract", "saas_pg", "saas_pg_extract", "incremental", "batch"),
    edge("saas_e_events_manifest", "saas_events", "saas_event_manifest", "manifest", "file"),
    edge("saas_e_stripe_sensor", "saas_stripe", "saas_stripe_sensor", "freshness", "api", "none"),
    edge("saas_e_stripe_raw", "saas_stripe", "saas_stripe_raw", "connector sync", "api"),
    edge("saas_e_crm_api", "saas_crm", "saas_crm_api", "paginated API", "api"),
    edge("saas_e_contract_pg", "saas_contract", "saas_pg", "governs", "contracts", "none"),
    edge("saas_e_contract_events", "saas_contract", "saas_events", "governs", "contracts", "none"),
    edge("saas_e_contract_stripe", "saas_contract", "saas_stripe", "governs", "contracts", "none"),
    edge("saas_e_airflow_pg", "saas_airflow", "saas_pg_extract", "schedules", "schedules", "none", "bottom", "top"),
    edge("saas_e_airflow_events", "saas_airflow", "saas_event_manifest", "schedules", "schedules", "none", "bottom", "top"),
    edge("saas_e_airflow_stripe", "saas_airflow", "saas_stripe_sensor", "schedules", "schedules", "none", "bottom", "top"),
    edge("saas_e_airflow_crm", "saas_airflow", "saas_crm_api", "schedules", "schedules", "none", "bottom", "top"),
    edge("saas_e_pg_s3", "saas_pg_extract", "saas_s3_stage", "writes", "write"),
    edge("saas_e_events_s3", "saas_event_manifest", "saas_s3_stage", "loads partitions", "loads"),
    edge("saas_e_crm_s3", "saas_crm_api", "saas_s3_stage", "writes", "write"),
    edge("saas_e_s3_raw", "saas_s3_stage", "saas_snow_raw", "COPY INTO", "loads"),
    edge("saas_e_stripe_raw_merge", "saas_stripe_raw", "saas_snow_raw", "lands in", "loads"),
    edge("saas_e_raw_dbt", "saas_snow_raw", "saas_dbt", "sources", "builds"),
    edge("saas_e_stripe_dbt", "saas_stripe_raw", "saas_dbt", "sources", "builds"),
    edge("saas_e_dbt_identity", "saas_dbt", "saas_identity", "builds", "builds"),
    edge("saas_e_dbt_scd2", "saas_dbt", "saas_scd2", "snapshots", "builds"),
    edge("saas_e_dbt_facts", "saas_dbt", "saas_facts", "materializes", "materializes"),
    edge("saas_e_facts_marts", "saas_facts", "saas_marts", "aggregates", "materializes"),
    edge("saas_e_marts_exec", "saas_marts", "saas_exec_dash", "powers", "serves"),
    edge("saas_e_marts_product", "saas_marts", "saas_product_dash", "powers", "serves"),
    edge("saas_e_marts_finance", "saas_marts", "saas_finance_dash", "powers", "serves"),
    edge("saas_e_marts_cs", "saas_marts", "saas_cs_dash", "powers", "serves"),
    edge("saas_e_metrics_exec", "saas_metrics", "saas_exec_dash", "defines", "materializes", "none"),
    edge("saas_e_quality_marts", "saas_quality", "saas_marts", "gates", "tests", "none"),
    edge("saas_e_late_events", "saas_late_policy", "saas_facts", "governs", "governs", "none"),
    edge("saas_e_pii_raw", "saas_pii_policy", "saas_snow_raw", "secures", "secures", "none"),
    edge("saas_e_monitor_airflow", "saas_monitor", "saas_airflow", "monitors", "monitors", "none"),
    edge("saas_e_monitor_quality", "saas_monitor", "saas_quality", "alerts", "alerts", "none")
  ],
  relationships: [
    rel("saas_rel_transform_owns", "owns", "saas_transform", ["saas_dbt", "saas_identity", "saas_scd2", "saas_facts", "saas_marts"], "dbt owns modeling surface"),
    rel("saas_rel_contract_sources", "contracts", "saas_contract", ["saas_pg", "saas_events", "saas_stripe", "saas_crm"], "contract covers all producers"),
    rel("saas_rel_gov_policy", "governs", "saas_governance", ["saas_quality", "saas_late_policy", "saas_pii_policy", "saas_monitor"], "governance covers publish policy"),
    rel("saas_rel_metrics_consumers", "builds", "saas_metrics", ["saas_exec_dash", "saas_finance_dash"], "metrics define exec + finance KPIs")
  ],
  boards: {}
};

// --- Detail: Source Systems ---
board.boards.saas_sources = {
  title: "Source Systems Detail",
  nodes: [
    area("src_contracts", "Contracts & Readiness", 80, 80, 500, 560,
      "Per-source extraction contracts and blocking vs warning policy.",
      { boundaryKind: "source", scope: "domain", owner: "data-platform" }),
    area("src_entities", "Source Entities", 640, 80, 820, 560,
      "Schemas for product DB, events, Stripe, and CRM objects.",
      { boundaryKind: "source", scope: "domain", owner: "source owners" }),
    card("src_readiness", "Readiness Policy", "contract", 120, 180, 400, 200,
      "product + Stripe block; CRM warns",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "blocking sources must pass before dbt", changePolicy: "CRM branch may publish stale CS views", producer: "orchestration", consumer: "dashboards", sla: "08:00 exec dashboard" }),
    card("src_event_contract", "Event Contract", "contract", 120, 430, 400, 170,
      "core events + required properties",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "event_id when present; event_name, event_at required", changePolicy: "warn on unknown events; block core AI events", producer: "product", consumer: "analytics", sla: "manifest by 06:00" }),
    card("src_accounts", "accounts", "table", 700, 160, 300, 240,
      "product account master",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "product engineering", sensitivity: "business" }),
    card("src_users", "users", "table", 1040, 160, 280, 220,
      "product users with email PII",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "product engineering", sensitivity: "PII" }),
    card("src_product_events", "product_events", "table", 700, 440, 320, 220,
      "append-only JSON events from S3",
      { platform: "aws", objectKind: "s3-object", layer: "source", owner: "product engineering" }),
    card("src_subscriptions", "stripe_subscriptions", "table", 1060, 440, 280, 200,
      "Stripe subscription current state",
      { platform: "stripe", objectKind: "api", layer: "source", owner: "revops", sensitivity: "financial" }),
    card("src_invoice_lines", "stripe_invoice_line_items", "table", 700, 700, 300, 180,
      "immutable billing line facts",
      { platform: "stripe", objectKind: "api", layer: "source", owner: "revops", sensitivity: "financial" }),
    card("src_crm_accounts", "crm_accounts", "table", 1040, 700, 300, 180,
      "CRM account mapping and segment",
      { platform: "salesforce", objectKind: "api", layer: "source", owner: "customer success" }),
    card("src_health", "account_health_snapshots", "table", 1380, 440, 300, 200,
      "daily CS health score snapshots",
      { platform: "salesforce", objectKind: "api", layer: "source", owner: "customer success", sensitivity: "CSM notes restricted" })
  ],
  edges: [
    edge("src_e_accounts_readiness", "src_accounts", "src_readiness", "blocks on failure", "contracts", "none"),
    edge("src_e_events_contract", "src_product_events", "src_event_contract", "declares", "contracts", "none"),
    edge("src_e_subs_readiness", "src_subscriptions", "src_readiness", "blocks finance", "contracts", "none"),
    edge("src_e_crm_warn", "src_crm_accounts", "src_readiness", "warn only", "documents", "none")
  ],
  relationships: [
    rel("src_rel_contract_entities", "contracts", "src_event_contract", ["src_product_events"], "event contract covers telemetry"),
    rel("src_rel_readiness_sources", "governs", "src_readiness", ["src_accounts", "src_subscriptions", "src_crm_accounts"], "readiness policy per source")
  ]
};
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_accounts"), {
  columns: "account_id string\naccount_name string\nprimary_domain string\nstripe_customer_id string\ncrm_account_id string\nlifecycle_stage string\ncreated_at timestamp\nupdated_at timestamp\ndeleted_at timestamp",
  grain: "one row per account", primaryKey: "account_id", timestamps: "created_at, updated_at", tests: "not_null: account_id; not_null: updated_at"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_users"), {
  columns: "user_id string\nemail string\ncreated_at timestamp\nupdated_at timestamp\ndeleted_at timestamp",
  grain: "one row per user", primaryKey: "user_id", timestamps: "created_at, updated_at", tests: "not_null: user_id; pii: email"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_product_events"), {
  columns: "event_id string\nanonymous_id string\nuser_id string\naccount_id string\nworkspace_id string\nevent_name string\nevent_at timestamp\nreceived_at timestamp\nproperties variant\ncontext variant\n_ingested_at timestamp\n_batch_id string",
  grain: "one row per event", primaryKey: "event_id when present", timestamps: "event_at, received_at, _ingested_at",
  tests: "not_null: event_name; not_null: event_at; dedup in staging"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_subscriptions"), {
  columns: "subscription_id string\ncustomer_id string\nstatus string\ncurrent_period_start timestamp\ncurrent_period_end timestamp\ncancel_at timestamp\ncanceled_at timestamp\ncreated_at timestamp\nupdated_at timestamp\n_fivetran_synced timestamp",
  grain: "one row per subscription current state", primaryKey: "subscription_id", timestamps: "updated_at, _fivetran_synced",
  tests: "not_null: subscription_id; freshness: _fivetran_synced"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_invoice_lines"), {
  columns: "invoice_line_item_id string\ninvoice_id string\nsubscription_id string\ncustomer_id string\nprice_id string\namount number\ncurrency string\nperiod_start timestamp\nperiod_end timestamp\ntype string",
  grain: "one row per invoice line item", primaryKey: "invoice_line_item_id", timestamps: "period_start, period_end",
  tests: "unique: invoice_line_item_id; not_null: amount"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_crm_accounts"), {
  columns: "crm_account_id string\naccount_id string\ndomain string\nsegment string\naccount_owner_id string\nlifecycle_stage string\nupdated_at timestamp",
  grain: "one row per CRM account", primaryKey: "crm_account_id", foreignKeys: "account_id", timestamps: "updated_at",
  tests: "not_null: crm_account_id"
});
Object.assign(board.boards.saas_sources.nodes.find(n => n.id === "src_health"), {
  columns: "account_id string\nsnapshot_date date\nhealth_score number\nrisk_status string\ncsm_owner_id string\nnotes string",
  grain: "one row per account per snapshot_date", primaryKey: "account_id, snapshot_date", timestamps: "snapshot_date",
  tests: "not_null: account_id; not_null: snapshot_date; pii: notes restricted"
});

// --- Detail: Ingest & Orchestration ---
board.boards.saas_ingest = {
  title: "Airflow DAG Detail",
  nodes: [
    area("ing_dag_area", "ai_saas_daily_analytics DAG", 60, 80, 520, 620,
      "Daily fan-in: four source TaskGroups → freshness → dbt build.",
      { boundaryKind: "orchestration", platform: "airflow", scope: "dag", dagId: "ai_saas_daily_analytics" }),
    area("ing_taskgroups", "Source Task Groups", 620, 80, 900, 620,
      "product_pg_el, product_events_el, stripe_ready, crm_cs_el.",
      { boundaryKind: "orchestration", platform: "airflow", scope: "task-group" }),
    card("ing_dag", "ai_saas_daily_analytics", "orchestrate", 100, 200, 280, 180,
      "max_active_runs=1; no large XCom payloads",
      { platform: "airflow", objectKind: "dag", dagId: "ai_saas_daily_analytics", schedule: "0 5 * * *", catchup: "false", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform", sla: "08:00 publish" }),
    card("ing_gate", "all_core_sources_ready", "orchestrate", 100, 450, 280, 150,
      "fan-in gate before dbt",
      { platform: "airflow", objectKind: "task", taskId: "all_core_sources_ready", operator: "EmptyOperator", triggerRule: "all_success", dependsOnPast: "false" }),
    card("ing_dbt_fresh", "dbt_source_freshness", "orchestrate", 100, 640, 280, 140,
      "warehouse-boundary freshness check",
      { platform: "airflow", objectKind: "task", taskId: "dbt_source_freshness", operator: "BashOperator dbt source freshness", retries: "1", pool: "dbt", dependsOnPast: "false" }),
    card("ing_dbt_build", "dbt_build_daily_ai_saas", "orchestrate", 420, 640, 280, 140,
      "dbt build --select tag:daily_ai_saas",
      { platform: "airflow", objectKind: "task", taskId: "dbt_build_daily_ai_saas", operator: "BashOperator dbt build", retries: "1", pool: "dbt", dependsOnPast: "false" }),
    card("ing_pg_group", "product_pg_el", "orchestrate", 660, 180, 260, 160,
      "extract + COPY accounts, users, workspaces, memberships",
      { platform: "airflow", objectKind: "task_group", taskGroupId: "product_pg_el", purpose: "incremental SQL extract to S3 then COPY", triggerRule: "all_success", owner: "data-platform" }),
    card("ing_events_group", "product_events_el", "orchestrate", 660, 380, 260, 160,
      "manifest sensor + partition COPY + row count validate",
      { platform: "airflow", objectKind: "task_group", taskGroupId: "product_events_el", purpose: "wait for manifest, load partitions", triggerRule: "all_success", owner: "data-platform" }),
    card("ing_stripe_group", "stripe_ready", "orchestrate", 960, 180, 260, 160,
      "SqlSensor on customers, subscriptions, invoices",
      { platform: "airflow", objectKind: "task_group", taskGroupId: "stripe_ready", purpose: "connector readiness only; no Stripe API tasks", triggerRule: "all_success", owner: "data-platform" }),
    card("ing_crm_group", "crm_cs_el", "orchestrate", 960, 380, 260, 160,
      "paginated API extract; warn-only branch optional",
      { platform: "airflow", objectKind: "task_group", taskGroupId: "crm_cs_el", purpose: "CRM objects + health snapshots", triggerRule: "all_done for warn path", owner: "data-platform" }),
    card("ing_watermark", "extract_watermarks", "table", 1220, 280, 300, 200,
      "API/Postgres watermark ledger",
      { platform: "snowflake", objectKind: "table", layer: "metadata", owner: "data-platform" }),
    card("ing_audit", "ingest_run_audit", "table", 1220, 520, 300, 200,
      "run_id, row counts, status per extract branch",
      { platform: "snowflake", objectKind: "table", layer: "metadata", owner: "data-platform" })
  ],
  edges: [
    edge("ing_e_dag_pg", "ing_dag", "ing_pg_group", "runs", "runs"),
    edge("ing_e_dag_events", "ing_dag", "ing_events_group", "runs", "runs"),
    edge("ing_e_dag_stripe", "ing_dag", "ing_stripe_group", "runs", "runs"),
    edge("ing_e_dag_crm", "ing_dag", "ing_crm_group", "runs", "runs"),
    edge("ing_e_pg_gate", "ing_pg_group", "ing_gate", "success", "depends"),
    edge("ing_e_events_gate", "ing_events_group", "ing_gate", "success", "depends"),
    edge("ing_e_stripe_gate", "ing_stripe_group", "ing_gate", "success", "depends"),
    edge("ing_e_crm_gate", "ing_crm_group", "ing_gate", "success/warn", "depends"),
    edge("ing_e_gate_fresh", "ing_gate", "ing_dbt_fresh", "then", "depends"),
    edge("ing_e_fresh_build", "ing_dbt_fresh", "ing_dbt_build", "then", "depends"),
    edge("ing_e_pg_watermark", "ing_pg_group", "ing_watermark", "updates", "write", "none"),
    edge("ing_e_audit_gate", "ing_gate", "ing_audit", "records", "documents", "none")
  ],
  relationships: [
    rel("ing_rel_dag_groups", "owns", "ing_dag", ["ing_pg_group", "ing_events_group", "ing_stripe_group", "ing_crm_group"], "DAG owns source TaskGroups")
  ]
};
Object.assign(board.boards.saas_ingest.nodes.find(n => n.id === "ing_watermark"), {
  columns: "source_name string\nwatermark_column string\nwatermark_value timestamp\nrun_id string\nupdated_at timestamp",
  grain: "one row per source", primaryKey: "source_name", timestamps: "updated_at",
  tests: "not_null: source_name; not_null: watermark_value"
});
Object.assign(board.boards.saas_ingest.nodes.find(n => n.id === "ing_audit"), {
  columns: "run_id string\nsource_branch string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp",
  grain: "one row per extract branch per run", primaryKey: "run_id, source_branch", timestamps: "started_at, finished_at",
  tests: "not_null: run_id; accepted_values: status"
});

// --- Detail: RAW warehouse ---
board.boards.saas_raw = {
  title: "Snowflake RAW Detail",
  nodes: [
    area("raw_product", "Product RAW", 80, 90, 480, 520,
      "Append-only Postgres and event extracts.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "schema", owner: "data-platform" }),
    area("raw_billing", "Stripe RAW", 600, 90, 420, 520,
      "Connector-managed billing tables.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "schema", owner: "revops" }),
    area("raw_crm", "CRM RAW", 1060, 90, 420, 520,
      "JSON append + daily health snapshots preserved.",
      { boundaryKind: "warehouse", platform: "snowflake", scope: "schema", owner: "customer success" }),
    card("raw_accounts", "raw.accounts_append", "table", 120, 180, 320, 230,
      "append-only account snapshots",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "NIMBUSAI", loadPattern: "append-only", owner: "data-platform" }),
    card("raw_events", "raw.product_events_json", "table", 120, 450, 320, 220,
      "raw JSON events with load metadata",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "NIMBUSAI", loadPattern: "append-only", partitioning: "ingest_date", owner: "data-platform" }),
    card("raw_stripe_subs", "raw.stripe_subscriptions", "table", 640, 200, 320, 210,
      "connector landing for subscriptions",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "STRIPE", loadPattern: "connector-managed", owner: "revops" }),
    card("raw_stripe_invoices", "raw.stripe_invoice_line_items", "table", 640, 450, 320, 210,
      "immutable invoice line landing",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "STRIPE", loadPattern: "connector-managed", owner: "revops" }),
    card("raw_crm_accounts", "raw.crm_accounts_json", "table", 1100, 200, 320, 200,
      "append JSON CRM account extracts",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "CRM", loadPattern: "append-only", owner: "customer success" }),
    card("raw_health", "raw.account_health_snapshots_json", "table", 1100, 450, 320, 200,
      "preserve daily health history",
      { platform: "snowflake", objectKind: "table", layer: "raw", database: "RAW_DB", schema: "CRM", loadPattern: "append snapshot", owner: "customer success" })
  ],
  edges: [
    edge("raw_e_accounts_stg", "raw_accounts", "raw_events", "same DAG load", "loads", "none"),
    edge("raw_e_invoices_subs", "raw_stripe_invoices", "raw_stripe_subs", "related billing", "belongs", "none"),
    edge("raw_e_health_crm", "raw_health", "raw_crm_accounts", "joins on account_id", "belongs", "none")
  ],
  relationships: [
    rel("raw_rel_product_append", "owns", "raw_product", ["raw_accounts", "raw_events"], "product raw append-only")
  ]
};
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_accounts"), {
  columns: "account_id string\npayload variant\n_batch_id string\n_ingested_at timestamp",
  grain: "one row per extract snapshot", primaryKey: "account_id, _batch_id", timestamps: "_ingested_at",
  tests: "not_null: account_id; not_null: _batch_id"
});
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_events"), {
  columns: "event payload json\n_batch_id string\n_ingested_at timestamp\ningest_date date",
  grain: "one row per loaded event", primaryKey: "event_id when present else fingerprint", timestamps: "_ingested_at",
  tests: "not_null: _ingested_at; preserve event_at and received_at in payload"
});
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_stripe_subs"), {
  columns: "subscription_id string\ncustomer_id string\nstatus string\n_fivetran_synced timestamp",
  grain: "connector current state rows", primaryKey: "subscription_id", timestamps: "_fivetran_synced",
  tests: "freshness on _fivetran_synced"
});
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_stripe_invoices"), {
  columns: "invoice_line_item_id string\ninvoice_id string\namount number\nperiod_start timestamp\nperiod_end timestamp",
  grain: "one row per invoice line", primaryKey: "invoice_line_item_id", timestamps: "period_start, period_end",
  tests: "unique: invoice_line_item_id"
});
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_crm_accounts"), {
  columns: "crm payload json\n_batch_id string\n_ingested_at timestamp",
  grain: "one row per API page batch", primaryKey: "crm_account_id, _batch_id", timestamps: "_ingested_at",
  tests: "not_null: _ingested_at"
});
Object.assign(board.boards.saas_raw.nodes.find(n => n.id === "raw_health"), {
  columns: "snapshot payload json\nsnapshot_date date\n_ingested_at timestamp",
  grain: "one row per account per snapshot_date", primaryKey: "account_id, snapshot_date", timestamps: "_ingested_at",
  tests: "never truncate; append daily snapshots"
});

// --- Detail: dbt modeling ---
board.boards.saas_transform = {
  title: "dbt Modeling Detail",
  nodes: [
    area("xf_stg", "Staging", 80, 90, 400, 540,
      "Dedup latest, type conform, event dedup by event_id.",
      { boundaryKind: "transformation", platform: "dbt", scope: "layer", modelLayer: "staging" }),
    area("xf_int", "Intermediate", 520, 90, 480, 540,
      "Identity map, SCD2 builders, AI run lifecycle, MRR components.",
      { boundaryKind: "transformation", platform: "dbt", scope: "layer", modelLayer: "intermediate" }),
    area("xf_mart", "Marts & Metrics", 1040, 90, 620, 540,
      "Facts, dims, KPI marts, account 360.",
      { boundaryKind: "semantic", platform: "dbt", scope: "layer", modelLayer: "mart" }),
    card("xf_stg_events", "stg_product_events", "table", 120, 180, 320, 220,
      "QUALIFY dedup by event_id",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "view", modelLayer: "staging", owner: "analytics engineering" }),
    card("xf_stg_accounts", "stg_accounts_latest", "table", 120, 440, 320, 200,
      "latest row per account_id from append raw",
      { platform: "dbt", objectKind: "model", layer: "staging", materialization: "view", modelLayer: "staging", owner: "analytics engineering" }),
    card("xf_int_identity", "int_account_identity_map", "table", 560, 180, 360, 220,
      "product ↔ Stripe ↔ CRM with match confidence",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate", owner: "analytics engineering" }),
    card("xf_int_scd2_acct", "int_account_scd2_versions", "table", 560, 440, 360, 200,
      "segment, owner, lifecycle history",
      { platform: "dbt", objectKind: "snapshot", snapshotName: "snap_accounts", strategy: "timestamp", uniqueKey: "account_id", updatedAt: "updated_at", owner: "analytics engineering" }),
    card("xf_int_ai_runs", "int_ai_run_lifecycle", "table", 560, 680, 360, 180,
      "run_id grain from request/complete/fail events",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate", owner: "analytics engineering" }),
    card("xf_int_mrr", "int_monthly_mrr_components", "table", 960, 300, 340, 200,
      "normalized MRR from invoice lines + subscription snapshots",
      { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate", owner: "finance analytics" }),
    card("xf_fct_event", "fct_product_event", "table", 1080, 180, 300, 210,
      "append-only event fact; event_at axis",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", uniqueKey: "event_id", incrementalStrategy: "merge", owner: "analytics engineering" }),
    card("xf_fct_ai_run", "fct_ai_run", "table", 1080, 430, 300, 200,
      "one row per run_id",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", uniqueKey: "run_id", owner: "analytics engineering" }),
    card("xf_fct_mrr", "fct_subscription_mrr_daily", "table", 1400, 300, 320, 220,
      "subscription/account/date MRR snapshot",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", uniqueKey: "subscription_id, snapshot_date", owner: "finance analytics" }),
    card("xf_mart_product", "mart_daily_product_kpis", "table", 1400, 560, 320, 200,
      "DAU, activation, AI usage by day",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", owner: "analytics engineering" }),
    card("xf_mart_revenue", "mart_monthly_revenue_kpis", "table", 1080, 680, 300, 180,
      "MRR, churn, expansion, NRR by month",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "finance analytics" }),
    card("xf_mart_360", "mart_account_360_current", "table", 1400, 180, 320, 200,
      "current plan, MRR, usage, health, owner",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart", owner: "analytics engineering" }),
    card("xf_dbt_tests", "daily_ai_saas tests", "quality", 960, 680, 300, 150,
      "uniqueness, relationships, reconciliation",
      { platform: "dbt", objectKind: "test", checks: "unique event_id, unique run_id, scd2 overlap, MRR reconcile", gate: "block publish", severity: "fail", targetScope: "tag:daily_ai_saas", owner: "data-platform" })
  ],
  edges: [
    edge("xf_e_stg_int", "xf_stg_events", "xf_int_ai_runs", "feeds", "builds"),
    edge("xf_e_stg_identity", "xf_stg_accounts", "xf_int_identity", "feeds", "builds"),
    edge("xf_e_identity_scd2", "xf_int_identity", "xf_int_scd2_acct", "enriches", "builds"),
    edge("xf_e_ai_fact", "xf_int_ai_runs", "xf_fct_ai_run", "materializes", "materializes"),
    edge("xf_e_event_fact", "xf_stg_events", "xf_fct_event", "materializes", "materializes"),
    edge("xf_e_mrr_fact", "xf_int_mrr", "xf_fct_mrr", "materializes", "materializes"),
    edge("xf_e_facts_product", "xf_fct_event", "xf_mart_product", "aggregates", "materializes"),
    edge("xf_e_facts_revenue", "xf_fct_mrr", "xf_mart_revenue", "aggregates", "materializes"),
    edge("xf_e_360_dims", "xf_int_identity", "xf_mart_360", "enriches", "builds"),
    edge("xf_e_tests_marts", "xf_dbt_tests", "xf_mart_product", "gates", "tests", "none")
  ],
  relationships: [
    rel("xf_rel_stg_int", "builds", "xf_stg_events", ["xf_int_ai_runs", "xf_fct_event"], "staging feeds event facts"),
    rel("xf_rel_marts_metrics", "builds", "xf_mart_product", ["xf_mart_revenue", "xf_mart_360"], "product mart family")
  ]
};
Object.assign(board.boards.saas_transform.nodes.find(n => n.id === "xf_stg_events"), {
  columns: "event_id string\nevent_name string\nevent_at timestamp\nreceived_at timestamp\naccount_id string\nproperties variant",
  grain: "one row per event after dedup", primaryKey: "event_id", timestamps: "event_at, received_at",
  tests: "unique: event_id where present; not_null: event_name"
});
Object.assign(board.boards.saas_transform.nodes.find(n => n.id === "xf_fct_ai_run"), {
  columns: "run_id string\naccount_id string\nrequested_at timestamp\ncompleted_at timestamp\nwas_successful boolean\ntokens_in number\ntokens_out number\ncredits_consumed number",
  grain: "one row per run_id", primaryKey: "run_id", timestamps: "requested_at, completed_at",
  tests: "unique: run_id; completed_at >= requested_at"
});
Object.assign(board.boards.saas_transform.nodes.find(n => n.id === "xf_fct_mrr"), {
  columns: "subscription_id string\naccount_id string\nsnapshot_date date\nmrr_usd number\nplan_id string",
  grain: "one row per subscription per day", primaryKey: "subscription_id, snapshot_date", timestamps: "snapshot_date",
  tests: "not_null: mrr_usd; reconcile to invoice lines monthly"
});
Object.assign(board.boards.saas_transform.nodes.find(n => n.id === "xf_mart_product"), {
  columns: "metric_date date\nactive_users number\nactive_accounts number\nactivation_rate number\nsuccessful_ai_runs number",
  grain: "one row per day", primaryKey: "metric_date", timestamps: "metric_date",
  tests: "incremental on affected event_date partitions"
});
Object.assign(board.boards.saas_transform.nodes.find(n => n.id === "xf_mart_360"), {
  columns: "account_id string\ncurrent_mrr_usd number\nlast_7d_ai_runs number\nhealth_score number\nrisk_status string\naccount_owner string",
  grain: "one row per account current state", primaryKey: "account_id",
  tests: "not_null: account_id; pii minimized"
});

// --- Detail: Consumers ---
board.boards.saas_consumers = {
  title: "Dashboards & Metrics Detail",
  nodes: [
    area("con_dashboards", "Dashboards", 80, 90, 560, 540,
      "Role-specific views with SLA and grain documented.",
      { boundaryKind: "semantic", platform: "looker", scope: "workspace" }),
    area("con_metrics_area", "Metric Definitions", 680, 90, 620, 540,
      "Explicit date axes, grains, and finance-reviewed definitions.",
      { boundaryKind: "semantic", platform: "dbt", scope: "metrics" }),
    card("con_exec", "Executive KPI Dashboard", "serve", 120, 180, 300, 170,
      "DAU/WAU/MAU, MRR, activation, churn",
      { platform: "looker", objectKind: "dashboard", audience: "executives", access: "role-based", refreshSla: "08:00 daily", criticality: "high", owner: "analytics" }),
    card("con_finance", "Finance & RevOps Dashboard", "serve", 120, 400, 300, 170,
      "MRR, NRR, invoices, net cash, refunds",
      { platform: "looker", objectKind: "dashboard", audience: "finance", access: "restricted", refreshSla: "08:00 daily", criticality: "high", owner: "finance analytics" }),
    card("con_product", "Product Analytics Dashboard", "serve", 360, 400, 300, 170,
      "activation cohorts, retention, AI usage",
      { platform: "looker", objectKind: "dashboard", audience: "product", access: "SQL + BI", refreshSla: "08:00 daily", criticality: "high", owner: "product analytics" }),
    card("con_cs", "Customer Success 360", "serve", 360, 180, 300, 170,
      "health, risk, usage vs revenue",
      { platform: "looker", objectKind: "dashboard", audience: "CSMs", access: "role-based", refreshSla: "08:30 warn if CRM stale", criticality: "medium", owner: "customer success" }),
    card("con_metric_dau", "DAU / WAU / MAU", "metric", 720, 180, 300, 180,
      "distinct active users/accounts from fct_product_event",
      { platform: "dbt", objectKind: "metric", metricName: "dau", measure: "fct_product_event", calculationMethod: "count distinct user_id/account_id", timeGrain: "day/week/month", dimensions: "plan, segment", definition: "curated engagement event set; date axis event_at", owner: "analytics" }),
    card("con_metric_activation", "Activation Rate", "metric", 720, 400, 300, 170,
      "7-day activation from signup cohort",
      { platform: "dbt", objectKind: "metric", metricName: "activation_rate", measure: "fct_account_activation", calculationMethod: "rate", timeGrain: "cohort week", dimensions: "segment, plan", definition: "first successful AI run within 7 days", owner: "product analytics" }),
    card("con_metric_mrr", "MRR / NRR", "metric", 1060, 180, 300, 180,
      "recurring revenue from subscription snapshots",
      { platform: "dbt", objectKind: "metric", metricName: "mrr", measure: "fct_subscription_mrr_daily", calculationMethod: "sum normalized MRR", timeGrain: "day/month", dimensions: "plan, segment, owner", definition: "not cash; finance-reviewed normalization", owner: "finance analytics" }),
    card("con_metric_cash", "Net Cash Revenue", "metric", 1060, 400, 300, 170,
      "payments minus refunds by cash date",
      { platform: "dbt", objectKind: "metric", metricName: "net_cash_revenue", measure: "fct_payment, fct_refund", calculationMethod: "sum payments - sum refunds", timeGrain: "day", dimensions: "customer", definition: "cash metric separate from MRR", owner: "finance analytics" }),
    card("con_metric_ai", "AI Usage", "metric", 1060, 600, 300, 150,
      "successful/failed runs, tokens, credits",
      { platform: "dbt", objectKind: "metric", metricName: "ai_runs", measure: "fct_ai_run", calculationMethod: "count/sum", timeGrain: "day", dimensions: "model, feature, plan", definition: "run_id grain; not double-count request+complete", owner: "product analytics" })
  ],
  edges: [
    edge("con_e_dau_exec", "con_metric_dau", "con_exec", "defines", "materializes", "none"),
    edge("con_e_mrr_finance", "con_metric_mrr", "con_finance", "defines", "materializes", "none"),
    edge("con_e_activation_product", "con_metric_activation", "con_product", "defines", "materializes", "none"),
    edge("con_e_ai_product", "con_metric_ai", "con_product", "defines", "materializes", "none"),
    edge("con_e_cash_finance", "con_metric_cash", "con_finance", "defines", "materializes", "none")
  ],
  relationships: [
    rel("con_rel_metrics_dashboards", "builds", "con_metric_dau", ["con_exec", "con_product"], "engagement metrics feed dashboards")
  ]
};

// --- Detail: Governance ---
board.boards.saas_governance = {
  title: "Quality, Freshness & PII Detail",
  nodes: [
    area("gov_blockers", "Blockers", 80, 90, 480, 520,
      "Sources and tests that halt exec/finance publish.",
      { boundaryKind: "governance", platform: "dbt", scope: "policy" }),
    area("gov_warnings", "Warnings", 600, 90, 460, 520,
      "CRM staleness and non-critical schema drift.",
      { boundaryKind: "governance", platform: "monte-carlo", scope: "policy" }),
    area("gov_security", "Security & Backfills", 1100, 90, 500, 520,
      "PII minimization, replay, affected-day recompute.",
      { boundaryKind: "governance", platform: "snowflake", scope: "policy" }),
    card("gov_block_events", "Event Load Blockers", "quality", 120, 180, 360, 180,
      "missing manifest, zero rows, duplicate spike",
      { platform: "dbt", objectKind: "test", checks: "manifest present, row count floor, duplicate rate", gate: "block", severity: "fail", targetScope: "product_events", owner: "data-platform", action: "halt DAG" }),
    card("gov_block_stripe", "Stripe Freshness Blockers", "quality", 120, 400, 360, 170,
      "stale _fivetran_synced, reconcile tolerance",
      { platform: "dbt", objectKind: "test", checks: "source freshness, invoice reconcile", gate: "block", severity: "fail", targetScope: "stripe sources", owner: "finance analytics", action: "halt finance marts" }),
    card("gov_warn_crm", "CRM Warn Policy", "quality", 640, 180, 360, 170,
      "late CRM does not block product/revenue",
      { platform: "dbt", objectKind: "test", checks: "CRM freshness warn threshold", gate: "warn", severity: "warn", targetScope: "crm sources", owner: "customer success", action: "publish stale CS dashboard badge" }),
    card("gov_late_events", "Late Event Recompute", "contract", 640, 400, 360, 180,
      "filter _ingested_at; group by event_at; affected days",
      { objectKind: "runbook", owner: "data-platform", schemaPolicy: "preserve event_at, received_at, _ingested_at", changePolicy: "incremental marts re-open affected event_date partitions", producer: "event pipeline", consumer: "product marts", sla: "3h lateness window" }),
    card("gov_pii", "PII Minimization", "catalog", 1140, 180, 360, 180,
      "hash emails; restrict CRM notes from broad marts",
      { platform: "snowflake", objectKind: "policy", owner: "security", system: "Snowflake RBAC", coverage: "staging + marts", classification: "restricted", accessPolicy: "raw restricted; marts hashed" }),
    card("gov_backfill", "Backfill Runbook", "contract", 1140, 400, 360, 180,
      "partition reruns, idempotent raw reload, logic versioning",
      { objectKind: "runbook", owner: "data-platform", schemaPolicy: "append-only raw", changePolicy: "clear from dbt_build should not re-extract; scoped backfill DAG", producer: "data-platform", consumer: "all marts", sla: "document restatement policy" }),
    card("gov_monitor", "Operational Monitors", "monitor", 1140, 620, 360, 160,
      "freshness, volume, schema drift, job failures",
      { platform: "monte-carlo", objectKind: "monitor", condition: "blockers + warnings per policy", severity: "fail/warn", owner: "data-platform", action: "Slack + PagerDuty", channel: "#data-alerts" })
  ],
  edges: [
    edge("gov_e_block_dag", "gov_block_events", "gov_monitor", "escalates", "alerts", "none"),
    edge("gov_e_warn_cs", "gov_warn_crm", "gov_monitor", "surfaces", "alerts", "none"),
    edge("gov_e_late_product", "gov_late_events", "gov_block_events", "related", "documents", "none"),
    edge("gov_e_pii_marts", "gov_pii", "gov_backfill", "applies on replay", "secures", "none")
  ],
  relationships: [
    rel("gov_rel_blockers", "tests", "gov_block_events", ["gov_block_stripe"], "core publish blockers"),
    rel("gov_rel_security", "governs", "gov_pii", ["gov_backfill", "gov_late_events"], "security governs replay policy")
  ]
};

// Promote key mart to overview for presentation anchor
const promotedMart = board.nodes.find(n => n.id === "saas_marts");
if (promotedMart) {
  promotedMart.notes = "mart_daily_product_kpis, mart_monthly_revenue_kpis, mart_account_360_current — promoted anchor";
}

const outPath = new URL("../examples/ai-saas-daily-analytics-platform.json", import.meta.url);
fs.writeFileSync(outPath, JSON.stringify(board, null, 2));
validateBoardBundle("ai-saas-daily-analytics-platform", board);
console.log(`Wrote ${outPath.pathname} (${board.nodes.length} overview nodes, ${Object.keys(board.boards).length} detail boards)`);
