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
  title: "ETL Data Lakehouse - AWS / Databricks",
  nodes: [
    area("dlh_sources", "Source Systems", 60, 90, 480, 700,
      "Operational DBs, SaaS, events, files, IoT, and producer contracts.",
      { boundaryKind: "source", platform: "", scope: "domain", owner: "source owners", freshness: "real-time to daily" }),
    area("dlh_ingest", "Extract, Stream & Landing", 590, 90, 560, 700,
      "CDC, managed connectors, streaming buffers, S3 landing, and orchestration.",
      { boundaryKind: "ingestion", platform: "aws", scope: "deployment", owner: "data-platform", sla: "loads complete by 06:30 UTC" }),
    area("dlh_lakehouse", "Databricks Lakehouse (Delta on S3)", 1200, 90, 720, 700,
      "Medallion architecture: bronze, silver, gold Delta tables governed by Unity Catalog.",
      { boundaryKind: "warehouse", platform: "databricks", scope: "catalog", owner: "data-platform", freshness: "per source SLA" }),
    area("dlh_transform", "ETL Curation & Quality", 1970, 90, 560, 700,
      "Spark ETL jobs, dbt gold models, expectations, and publish gates.",
      { boundaryKind: "transformation", platform: "databricks", scope: "project", owner: "data-engineering", status: "bronze→silver→gold pipelines" }),
    area("dlh_consumers", "Analytics, BI & ML Consumers", 2580, 90, 560, 700,
      "SQL warehouses, dashboards, feature store, MLflow, model serving, reverse ETL.",
      { boundaryKind: "semantic", platform: "databricks", scope: "workspace", owner: "analytics + ML" }),
    area("dlh_governance", "Governance & Operations", 3190, 90, 560, 700,
      "Unity Catalog, Lake Formation, policies, lineage, monitors, and incident response.",
      { boundaryKind: "governance", platform: "unity-catalog", scope: "catalog", owner: "data-governance" }),

    card("dlh_pg", "Operational PostgreSQL", "source", 100, 200, 320, 150,
      "orders, customers, inventory, subscriptions",
      { platform: "postgres", objectKind: "replica", owner: "commerce engineering", access: "read replica + logical replication", volume: "25M rows/day", freshness: "near-real-time CDC", schemaDrift: "contract-reviewed", sensitivity: "customer PII" }),
    card("dlh_saas", "SaaS APIs", "source", 100, 390, 320, 150,
      "Salesforce CRM, Stripe billing, HubSpot marketing",
      { platform: "salesforce", objectKind: "api", owner: "revops + marketing", access: "managed API connectors", volume: "2M events/day", freshness: "hourly to daily", schemaDrift: "vendor-controlled", sensitivity: "financial + contact PII" }),
    card("dlh_events", "Application Event Stream", "source", 100, 580, 320, 150,
      "clickstream, product telemetry, order lifecycle events",
      { platform: "kafka", objectKind: "topic", owner: "platform engineering", access: "MSK producers", volume: "50M events/day", freshness: "sub-minute", schemaDrift: "schema registry", sensitivity: "behavioral + device IDs" }),
    card("dlh_files", "Partner & ERP Files", "source", 100, 770, 320, 130,
      "SAP extracts, partner CSV/Parquet drops via SFTP",
      { platform: "aws", objectKind: "s3-bucket", owner: "finance + partnerships", access: "SFTP → S3 transfer", volume: "500 GB/day", freshness: "daily batch", schemaDrift: "versioned file contracts", sensitivity: "financial" }),
    card("dlh_contract", "Ingestion Contract", "contract", 130, 930, 280, 125,
      "keys, watermarks, freshness, schema change policy",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "required keys + event timestamps", changePolicy: "breaking changes require platform review", producer: "source owners", consumer: "lakehouse platform", sensitivity: "PII classified", sla: "publish by source cadence" }),

    card("dlh_dms", "AWS DMS CDC", "ingest", 630, 210, 300, 155,
      "continuous CDC from PostgreSQL to S3/Kinesis",
      { platform: "aws", objectKind: "connector", schedule: "continuous", retryPolicy: "DMS task restart + checkpoint", replay: "full-load + CDC from LSN", idempotencyKey: "source_pk + op_ts", failureMode: "stale replication alert" }),
    card("dlh_connectors", "Fivetran SaaS Sync", "ingest", 630, 400, 300, 155,
      "managed extraction for Salesforce, Stripe, HubSpot",
      { platform: "fivetran", objectKind: "connector", schedule: "hourly/daily by source", retryPolicy: "managed retry + resync", replay: "connector resync or scoped historical", idempotencyKey: "source key + updated_at", failureMode: "connector failure alert" }),
    card("dlh_stream", "Kinesis / Firehose", "ingest", 630, 590, 300, 155,
      "durable stream buffer and S3 delivery for events",
      { platform: "aws", objectKind: "stream", schedule: "continuous", retryPolicy: "Kinesis retry + DLQ", replay: "retention window replay", idempotencyKey: "event_id", failureMode: "lag + DLQ monitor" }),
    card("dlh_s3_landing", "S3 Landing Zone", "store", 980, 280, 300, 170,
      "immutable raw files partitioned by ingest_date/source",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", loadPattern: "append-only", partitioning: "source/ingest_date", retention: "7y with lifecycle tiers", freshness: "per source SLA", owner: "data-platform" }),
    card("dlh_orchestrator", "MWAA + Databricks Workflows", "orchestrate", 980, 520, 320, 170,
      "coordinates batch ETL, streaming jobs, quality gates, publish SLA",
      { platform: "airflow", objectKind: "dag", dagId: "lakehouse_daily_publish", schedule: "hourly streams + daily marts", catchup: "false default; backfill DAG for history", maxActiveRuns: "1 per pipeline group", defaultRetries: "2", owner: "data-platform", sla: "07:00 publish gate" }),

    card("dlh_bronze", "Bronze Delta Tables", "store", 1240, 220, 300, 175,
      "raw source-shaped Delta tables via Auto Loader",
      { platform: "databricks", objectKind: "table", layer: "bronze", loadPattern: "append/merge by source", partitioning: "ingest_date, source", retention: "full history + time travel", freshness: "per source SLA", catalog: "main", schema: "bronze", owner: "data-platform" }),
    card("dlh_silver", "Silver Conformed Tables", "store", 1240, 430, 300, 175,
      "cleansed, deduped, typed business entities",
      { platform: "databricks", objectKind: "table", layer: "silver", loadPattern: "merge/SCD", partitioning: "business date", retention: "3y active + archive", freshness: "hourly/daily", catalog: "main", schema: "silver", owner: "data-engineering" }),
    card("dlh_gold", "Gold Business Marts", "store", 1540, 320, 300, 175,
      "facts, dimensions, aggregates for analytics + ML",
      { platform: "databricks", objectKind: "table", layer: "gold", loadPattern: "incremental/table", partitioning: "date_key", retention: "5y", freshness: "daily by 07:00", catalog: "main", schema: "gold", owner: "analytics" }),
    card("dlh_unity", "Unity Catalog", "catalog", 1540, 560, 300, 155,
      "governance, lineage, ACLs, column masks",
      { platform: "unity-catalog", objectKind: "catalog", owner: "data-governance", system: "Unity Catalog", coverage: "bronze, silver, gold, features, models", lineage: "source → bronze → silver → gold → BI/ML", classification: "public/internal/restricted/PII", accessPolicy: "RBAC + row/column filters" }),

    card("dlh_spark_bronze", "Bronze Ingestion Jobs", "transform", 2010, 200, 280, 155,
      "Auto Loader + structured streaming to bronze Delta",
      { platform: "databricks", objectKind: "job", framework: "Spark Structured Streaming", buildMode: "micro-batch + streaming", dependencies: "S3 landing, DMS, connectors", freshness: "near-real-time to hourly", owner: "data-engineering" }),
    card("dlh_spark_silver", "Silver Cleansing Jobs", "transform", 2010, 390, 280, 155,
      "validate, dedupe, conform schemas, apply PII tokenization",
      { platform: "databricks", objectKind: "job", framework: "Spark batch + streaming", buildMode: "incremental merge", dependencies: "bronze tables", freshness: "hourly/daily", owner: "data-engineering" }),
    card("dlh_spark_gold", "Gold Mart Jobs", "transform", 2010, 580, 280, 155,
      "build facts, dims, feature-ready aggregates",
      { platform: "databricks", objectKind: "job", framework: "Spark batch", buildMode: "incremental", dependencies: "silver tables", freshness: "daily", owner: "analytics engineering" }),
    card("dlh_dbt", "dbt on Databricks", "transform", 2320, 300, 260, 155,
      "semantic gold models, snapshots, metrics, tests",
      { platform: "dbt", objectKind: "project", framework: "dbt-databricks", buildMode: "incremental models", dependencies: "silver + gold Spark outputs", freshness: "daily", owner: "analytics engineering", projectName: "lakehouse_analytics" }),
    card("dlh_quality", "Quality Gates", "quality", 2320, 520, 260, 155,
      "Expectations, dbt tests, anomaly detection",
      { platform: "databricks", objectKind: "test", checks: "freshness, uniqueness, completeness, distribution", gate: "block gold publish on critical failures", severity: "warn/fail by criticality", targetScope: "bronze→gold pipeline", owner: "data-platform", action: "halt publish + page owner" }),

    card("dlh_sql_wh", "Databricks SQL Warehouse", "serve", 2620, 210, 300, 155,
      "serverless SQL for analysts and BI tools",
      { platform: "databricks", objectKind: "warehouse", audience: "analysts + BI", access: "SQL + JDBC/ODBC", refreshSla: "daily by 07:00", criticality: "high", owner: "analytics" }),
    card("dlh_bi", "Tableau / Looker Dashboards", "serve", 2620, 400, 300, 155,
      "executive and operational analytics",
      { platform: "tableau", objectKind: "dashboard", audience: "executives + GTM + ops", access: "role-based BI", refreshSla: "daily by 07:30", criticality: "high", owner: "analytics" }),
    card("dlh_feature_store", "Databricks Feature Store", "serve", 2620, 590, 300, 155,
      "offline + online features for ML training/serving",
      { platform: "databricks", objectKind: "feature-store", audience: "ML engineers + data scientists", access: "Unity Catalog governed", refreshSla: "daily + streaming features hourly", criticality: "high", owner: "ML platform" }),
    card("dlh_mlflow", "MLflow Registry", "serve", 2920, 300, 280, 155,
      "experiment tracking, model registry, promotion gates",
      { platform: "databricks", objectKind: "model-registry", audience: "data science", access: "workspace RBAC", refreshSla: "on training completion", criticality: "medium", owner: "ML platform" }),
    card("dlh_model_serve", "Model Serving Endpoints", "serve", 2920, 490, 280, 155,
      "real-time inference for churn, LTV, recommendations",
      { platform: "databricks", objectKind: "serving-endpoint", audience: "product + growth teams", access: "REST API", refreshSla: "model refresh weekly", criticality: "high", owner: "ML platform" }),
    card("dlh_reverse_etl", "Reverse ETL (Hightouch)", "serve", 2920, 680, 280, 130,
      "sync gold segments back to CRM, ads, support tools",
      { platform: "hightouch", objectKind: "reverse-etl", audience: "GTM + support", access: "managed sync", refreshSla: "hourly segments", criticality: "medium", owner: "growth ops" }),

    card("dlh_lake_formation", "AWS Lake Formation", "catalog", 3230, 200, 260, 155,
      "S3 permissions, LF-tags, cross-account access",
      { platform: "aws", objectKind: "policy", owner: "cloud security", system: "Lake Formation", coverage: "S3 landing + raw buckets", classification: "tag-based access", accessPolicy: "LF-tag + IAM" }),
    card("dlh_policy", "Data Access Policy", "catalog", 3230, 390, 260, 155,
      "PII masking, row filters, retention, legal holds",
      { platform: "unity-catalog", objectKind: "policy", owner: "security + governance", system: "Unity Catalog policies", coverage: "silver, gold, features, dashboards", classification: "restricted PII masked", accessPolicy: "least privilege + owner approval" }),
    card("dlh_monitor", "Observability Monitors", "monitor", 3230, 580, 280, 155,
      "freshness, volume, schema drift, job failures, SLA",
      { platform: "monte-carlo", objectKind: "monitor", condition: "stale, volume anomaly, schema drift, test failure, job SLA breach", severity: "warn/fail", owner: "data-platform", action: "page owner + label downstream assets", channel: "Slack + PagerDuty + incident tracker" }),
    card("dlh_lineage", "Lineage & Discovery", "catalog", 3520, 300, 260, 155,
      "end-to-end lineage from source to BI/ML",
      { platform: "unity-catalog", objectKind: "catalog", owner: "data-governance", system: "Unity Catalog + OpenLineage", coverage: "tables, jobs, models, dashboards", lineage: "source → landing → bronze → silver → gold → consumers", classification: "glossary + tags", accessPolicy: "self-service discovery" })
  ],
  edges: [
    edge("dlh_e_pg_dms", "dlh_pg", "dlh_dms", "cdc", "cdc"),
    edge("dlh_e_saas_conn", "dlh_saas", "dlh_connectors", "api sync", "api"),
    edge("dlh_e_events_stream", "dlh_events", "dlh_stream", "publish", "stream"),
    edge("dlh_e_files_landing", "dlh_files", "dlh_s3_landing", "file drop", "file"),
    edge("dlh_e_contract_dms", "dlh_contract", "dlh_dms", "governs", "contracts", "none"),
    edge("dlh_e_contract_conn", "dlh_contract", "dlh_connectors", "governs", "contracts", "none"),
    edge("dlh_e_orch_dms", "dlh_orchestrator", "dlh_dms", "schedules", "schedules", "none", "top", "bottom"),
    edge("dlh_e_orch_conn", "dlh_orchestrator", "dlh_connectors", "schedules", "schedules", "none", "top", "bottom"),
    edge("dlh_e_orch_stream", "dlh_orchestrator", "dlh_stream", "schedules", "schedules", "none", "top", "bottom"),
    edge("dlh_e_dms_landing", "dlh_dms", "dlh_s3_landing", "lands", "loads"),
    edge("dlh_e_conn_landing", "dlh_connectors", "dlh_s3_landing", "lands", "loads"),
    edge("dlh_e_stream_landing", "dlh_stream", "dlh_s3_landing", "lands", "loads"),
    edge("dlh_e_landing_bronze", "dlh_s3_landing", "dlh_bronze", "Auto Loader", "loads"),
    edge("dlh_e_bronze_spark", "dlh_bronze", "dlh_spark_bronze", "ingested by", "runs", "none", "bottom", "top"),
    edge("dlh_e_sparkbronze_silver", "dlh_spark_bronze", "dlh_silver", "cleanses", "materializes"),
    edge("dlh_e_silver_sparksilver", "dlh_silver", "dlh_spark_silver", "curated by", "runs", "none", "bottom", "top"),
    edge("dlh_e_sparksilver_gold", "dlh_spark_silver", "dlh_gold", "aggregates", "materializes"),
    edge("dlh_e_gold_sparkgold", "dlh_gold", "dlh_spark_gold", "built by", "runs", "none", "bottom", "top"),
    edge("dlh_e_gold_dbt", "dlh_gold", "dlh_dbt", "semantic layer", "builds"),
    edge("dlh_e_quality_gold", "dlh_quality", "dlh_gold", "gates", "tests", "none", "left", "right"),
    edge("dlh_e_unity_bronze", "dlh_unity", "dlh_bronze", "governs", "governs", "none", "left", "right"),
    edge("dlh_e_unity_silver", "dlh_unity", "dlh_silver", "governs", "governs", "none", "left", "right"),
    edge("dlh_e_unity_gold", "dlh_unity", "dlh_gold", "governs", "governs", "none", "left", "right"),
    edge("dlh_e_gold_sql", "dlh_gold", "dlh_sql_wh", "queries", "queries"),
    edge("dlh_e_sql_bi", "dlh_sql_wh", "dlh_bi", "serves", "serves"),
    edge("dlh_e_gold_features", "dlh_gold", "dlh_feature_store", "features", "materializes"),
    edge("dlh_e_features_mlflow", "dlh_feature_store", "dlh_mlflow", "trains", "builds"),
    edge("dlh_e_mlflow_serve", "dlh_mlflow", "dlh_model_serve", "deploys", "publishes"),
    edge("dlh_e_gold_reverse", "dlh_gold", "dlh_reverse_etl", "segments", "serves"),
    edge("dlh_e_lf_landing", "dlh_lake_formation", "dlh_s3_landing", "secures", "secures", "none", "left", "right"),
    edge("dlh_e_policy_gold", "dlh_policy", "dlh_gold", "secures", "secures", "none", "left", "right"),
    edge("dlh_e_monitor_bronze", "dlh_monitor", "dlh_bronze", "monitors", "monitors", "none", "left", "right"),
    edge("dlh_e_monitor_quality", "dlh_monitor", "dlh_quality", "alerts", "alerts", "none", "left", "right"),
    edge("dlh_e_lineage_gold", "dlh_lineage", "dlh_gold", "catalogs", "catalogs", "none", "left", "right"),
    edge("dlh_e_lineage_bi", "dlh_lineage", "dlh_bi", "documents", "documents", "none", "left", "right")
  ],
  relationships: [
    rel("dlh_rel_transform_owns", "owns", "dlh_transform", ["dlh_spark_bronze", "dlh_spark_silver", "dlh_spark_gold", "dlh_dbt", "dlh_quality"], "ETL owns curation surface"),
    rel("dlh_rel_gov_covers", "governs", "dlh_governance", ["dlh_unity", "dlh_lake_formation", "dlh_policy", "dlh_monitor", "dlh_lineage"], "governance covers published assets"),
    rel("dlh_rel_contract_sources", "contracts", "dlh_contract", ["dlh_pg", "dlh_saas", "dlh_events", "dlh_files"], "contract covers producers"),
    rel("dlh_rel_ml_pipeline", "builds", "dlh_feature_store", ["dlh_mlflow", "dlh_model_serve"], "feature store feeds ML lifecycle")
  ],
  boards: {}
};

// --- Detail boards ---
board.boards.dlh_sources = {
  title: "Source Systems Detail",
  nodes: [
    area("src_contracts_area", "Contracts & SLAs", 80, 80, 480, 560, "Producer agreements and freshness expectations.", { boundaryKind: "source", scope: "domain", owner: "source owners" }),
    area("src_entities_area", "Source Entities", 620, 80, 760, 560, "Tables, topics, and file feeds available for extraction.", { boundaryKind: "source", scope: "domain", owner: "source owners" }),
    card("src_contract", "Source Contract", "contract", 120, 180, 360, 200, "keys, watermarks, freshness, schema change rules",
      { objectKind: "schema-contract", owner: "data-platform", schemaPolicy: "required keys, watermarks, event timestamps", changePolicy: "breaking changes require data platform review", producer: "source owner", consumer: "lakehouse platform", sensitivity: "PII classified", sla: "publish by agreed cadence" }),
    card("src_freshness", "Freshness SLA", "contract", 120, 440, 360, 150, "cadence and late-data policy per source",
      { objectKind: "freshness-sla", owner: "data-platform", schemaPolicy: "watermark required", changePolicy: "late data documented by source", producer: "source owner", consumer: "lakehouse users", sla: "CDC <5m, SaaS hourly, files daily" }),
    card("src_orders", "orders", "table", 680, 170, 300, 220,
      "operational order state",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "commerce engineering", sensitivity: "PII" },
      "order_id string\ncustomer_id string\norder_status string\norder_total number\ncreated_at timestamp\nupdated_at timestamp",
      "one row per order", "order_id", "", "created_at, updated_at", "not_null: order_id; not_null: updated_at"),
    card("src_customers", "customers", "table", 1020, 170, 280, 210,
      "customer master with PII",
      { platform: "postgres", objectKind: "table", layer: "source", owner: "commerce engineering", sensitivity: "PII" },
      "customer_id string\nemail string\nsegment string\ncreated_at timestamp\nupdated_at timestamp",
      "one row per customer", "customer_id", "", "created_at, updated_at", "not_null: customer_id; unique: email"),
    card("src_crm", "salesforce_opportunities", "table", 680, 430, 300, 200,
      "CRM pipeline and account data",
      { platform: "salesforce", objectKind: "api", layer: "source", owner: "sales ops" },
      "opportunity_id string\naccount_id string\nstage string\namount number\nclose_date date\nlast_modified timestamp",
      "one row per opportunity version", "opportunity_id", "", "last_modified", "not_null: opportunity_id"),
    card("src_payments", "stripe_charges", "table", 1020, 430, 280, 200,
      "billing and payment events",
      { platform: "stripe", objectKind: "api", layer: "source", owner: "revops", sensitivity: "financial" },
      "charge_id string\ncustomer_id string\namount number\nstatus string\nevent_ts timestamp",
      "one row per charge event", "charge_id", "", "event_ts", "not_null: charge_id; accepted_values: status"),
    card("src_clickstream", "product_events", "table", 850, 660, 320, 180,
      "clickstream and product telemetry",
      { platform: "kafka", objectKind: "topic", layer: "source", owner: "platform engineering" },
      "event_id string\nuser_id string\nevent_name string\nproperties json\nevent_ts timestamp",
      "one row per event", "event_id", "", "event_ts", "not_null: event_id; not_null: event_ts")
  ],
  edges: [
    edge("src_e_orders_contract", "src_orders", "src_contract", "declares", "contracts", "none"),
    edge("src_e_cust_contract", "src_customers", "src_contract", "declares", "contracts", "none"),
    edge("src_e_crm_contract", "src_crm", "src_contract", "declares", "contracts", "none"),
    edge("src_e_pay_contract", "src_payments", "src_contract", "declares", "contracts", "none"),
    edge("src_e_click_contract", "src_clickstream", "src_contract", "declares", "contracts", "none"),
    edge("src_e_contract_sla", "src_contract", "src_freshness", "sets SLA", "documents")
  ],
  relationships: [
    rel("src_rel_contract_entities", "contracts", "src_contract", ["src_orders", "src_customers", "src_crm", "src_payments", "src_clickstream"], "contract covers sources")
  ]
};

// Fix card helper for table columns - I need to fix the src detail board cards
// The card function doesn't support columns override - let me fix those nodes manually
["src_orders", "src_customers", "src_crm", "src_payments", "src_clickstream"].forEach((id, i) => {
  const defs = {
    src_orders: { columns: "order_id string\ncustomer_id string\norder_status string\norder_total number\ncreated_at timestamp\nupdated_at timestamp", grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "not_null: order_id; not_null: updated_at" },
    src_customers: { columns: "customer_id string\nemail string\nsegment string\ncreated_at timestamp\nupdated_at timestamp", grain: "one row per customer", primaryKey: "customer_id", timestamps: "created_at, updated_at", tests: "not_null: customer_id; unique: email" },
    src_crm: { columns: "opportunity_id string\naccount_id string\nstage string\namount number\nclose_date date\nlast_modified timestamp", grain: "one row per opportunity version", primaryKey: "opportunity_id", timestamps: "last_modified", tests: "not_null: opportunity_id" },
    src_payments: { columns: "charge_id string\ncustomer_id string\namount number\nstatus string\nevent_ts timestamp", grain: "one row per charge event", primaryKey: "charge_id", timestamps: "event_ts", tests: "not_null: charge_id; accepted_values: status" },
    src_clickstream: { columns: "event_id string\nuser_id string\nevent_name string\nproperties json\nevent_ts timestamp", grain: "one row per event", primaryKey: "event_id", timestamps: "event_ts", tests: "not_null: event_id; not_null: event_ts" }
  };
  const node = board.boards.dlh_sources.nodes.find(n => n.id === id);
  Object.assign(node, defs[id]);
});

board.boards.dlh_ingest = {
  title: "Extract, Stream & Landing Detail",
  nodes: [
    area("ing_extract_group", "Extract Task Group", 280, 90, 560, 500, "CDC, connectors, and stream intake.", { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "extract" }),
    area("ing_load_group", "Landing Task Group", 900, 90, 720, 500, "S3 landing, audit, and handoff to Auto Loader.", { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "landing" }),
    card("ing_dag", "lakehouse_daily_publish", "orchestrate", 60, 260, 240, 170, "DAG owner for ingest, ETL, quality, publish SLA",
      { platform: "airflow", objectKind: "dag", dagId: "lakehouse_daily_publish", schedule: "hourly streams + daily marts", catchup: "false default; backfill DAG for history", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform", sla: "07:00 publish gate" }),
    card("ing_sensor", "wait_for_sources", "orchestrate", 330, 210, 220, 150, "source readiness and freshness sensor",
      { platform: "airflow", objectKind: "sensor", taskId: "wait_for_sources", sensorType: "ExternalTaskSensor / API sensor", pokeInterval: "5m", timeout: "2h", mode: "reschedule", triggerRule: "all_success" }),
    card("ing_dms_task", "dms_postgres_cdc", "orchestrate", 330, 400, 220, 160, "DMS replication task to S3/Kinesis",
      { platform: "aws", objectKind: "task", taskId: "dms_postgres_cdc", operator: "DMS replication task", taskGroup: "extract", retries: "3", pool: "cdc_tasks", dependsOnPast: "false" }),
    card("ing_fivetran", "run_fivetran_syncs", "orchestrate", 580, 210, 220, 160, "trigger connector syncs with scoped resync",
      { platform: "airflow", objectKind: "task", taskId: "run_fivetran_syncs", operator: "FivetranOperator", taskGroup: "extract", retries: "2", pool: "source_extracts", dependsOnPast: "false" }),
    card("ing_firehose", "kinesis_to_s3", "ingest", 580, 400, 220, 160, "Firehose delivery stream to S3 landing",
      { platform: "aws", objectKind: "stream", schedule: "continuous", retryPolicy: "Firehose retry + S3 DLQ", replay: "S3 replay by prefix", idempotencyKey: "event_id", failureMode: "lag monitor" }),
    card("ing_s3_raw", "s3://data-lake/raw/", "store", 960, 210, 260, 150, "immutable raw landing bucket",
      { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", loadPattern: "append-only", partitioning: "source/ingest_date/hour", retention: "7y lifecycle", owner: "data-platform" }),
    card("ing_audit", "ingest_run_audit", "table", 960, 420, 300, 200,
      "run-level audit and replay ledger",
      { platform: "databricks", objectKind: "table", layer: "metadata", loadPattern: "append", owner: "data-platform" })
  ],
  edges: [
    edge("ing_e_dag_sensor", "ing_dag", "ing_sensor", "runs", "runs"),
    edge("ing_e_sensor_dms", "ing_sensor", "ing_dms_task", "ready", "runs"),
    edge("ing_e_sensor_fivetran", "ing_sensor", "ing_fivetran", "ready", "runs"),
    edge("ing_e_dms_s3", "ing_dms_task", "ing_s3_raw", "writes", "write"),
    edge("ing_e_fivetran_s3", "ing_fivetran", "ing_s3_raw", "writes", "write"),
    edge("ing_e_firehose_s3", "ing_firehose", "ing_s3_raw", "writes", "write"),
    edge("ing_e_s3_audit", "ing_s3_raw", "ing_audit", "audits", "documents", "none")
  ],
  relationships: [
    rel("ing_rel_dag_groups", "owns", "ing_dag", ["ing_extract_group", "ing_load_group"], "DAG owns task groups")
  ]
};
Object.assign(board.boards.dlh_ingest.nodes.find(n => n.id === "ing_audit"), {
  columns: "run_id string\nsource_name string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp",
  grain: "one row per ingest run",
  primaryKey: "run_id",
  timestamps: "started_at, finished_at",
  tests: "not_null: run_id; accepted_values: status"
});

board.boards.dlh_lakehouse = {
  title: "Databricks Lakehouse Detail",
  nodes: [
    area("lh_medallion", "Medallion Layers", 80, 80, 1100, 580, "Bronze, silver, gold Delta tables on S3.", { boundaryKind: "warehouse", platform: "databricks", scope: "layer", owner: "data-platform" }),
    area("lh_governance_area", "Catalog & Governance", 1240, 80, 480, 580, "Unity Catalog schemas, tags, lineage.", { boundaryKind: "governance", platform: "unity-catalog", scope: "catalog" }),
    card("lh_bronze_orders", "bronze.orders", "table", 120, 170, 320, 240,
      "raw order CDC records from PostgreSQL",
      { platform: "databricks", objectKind: "table", layer: "bronze", catalog: "main", schema: "bronze", tableName: "orders", loadPattern: "append/merge", owner: "data-platform" }),
    card("lh_bronze_events", "bronze.product_events", "table", 480, 170, 320, 230,
      "raw clickstream events from Kinesis",
      { platform: "databricks", objectKind: "table", layer: "bronze", catalog: "main", schema: "bronze", tableName: "product_events", loadPattern: "append", owner: "data-platform" }),
    card("lh_silver_orders", "silver.orders", "table", 120, 450, 320, 230,
      "deduped, typed, conformed orders",
      { platform: "databricks", objectKind: "table", layer: "silver", catalog: "main", schema: "silver", tableName: "orders", loadPattern: "merge", owner: "data-engineering" }),
    card("lh_silver_customers", "silver.customers", "table", 480, 450, 320, 230,
      "customer dimension with PII tokenization",
      { platform: "databricks", objectKind: "table", layer: "silver", catalog: "main", schema: "silver", tableName: "customers", loadPattern: "merge/SCD2", owner: "data-engineering" }),
    card("lh_gold_fct_orders", "gold.fct_orders", "table", 820, 300, 320, 250,
      "order fact for analytics and ML features",
      { platform: "databricks", objectKind: "table", layer: "gold", catalog: "main", schema: "gold", tableName: "fct_orders", loadPattern: "incremental", owner: "analytics" }),
    card("lh_gold_dim_customer", "gold.dim_customer", "table", 820, 580, 300, 200,
      "customer dimension for BI and ML",
      { platform: "databricks", objectKind: "table", layer: "gold", catalog: "main", schema: "gold", tableName: "dim_customer", loadPattern: "table", owner: "analytics" }),
    card("lh_catalog_main", "main catalog", "catalog", 1300, 200, 300, 180,
      "Unity Catalog: schemas, ACLs, masks, lineage",
      { platform: "unity-catalog", objectKind: "catalog", owner: "data-governance", system: "Unity Catalog", coverage: "bronze, silver, gold", lineage: "OpenLineage from jobs", classification: "tag-based", accessPolicy: "RBAC + column masks" })
  ],
  edges: [
    edge("lh_e_bronze_orders_silver", "lh_bronze_orders", "lh_silver_orders", "cleanses", "materializes"),
    edge("lh_e_bronze_events_silver", "lh_bronze_events", "lh_silver_orders", "enriches", "builds"),
    edge("lh_e_silver_orders_gold", "lh_silver_orders", "lh_gold_fct_orders", "aggregates", "materializes"),
    edge("lh_e_silver_cust_gold", "lh_silver_customers", "lh_gold_dim_customer", "conforms", "materializes"),
    edge("lh_e_catalog_bronze", "lh_catalog_main", "lh_bronze_orders", "governs", "governs", "none"),
    edge("lh_e_catalog_gold", "lh_catalog_main", "lh_gold_fct_orders", "governs", "governs", "none")
  ],
  relationships: [
    rel("lh_rel_medallion_flow", "builds", "lh_bronze_orders", ["lh_silver_orders", "lh_gold_fct_orders"], "medallion promotion path")
  ]
};
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_bronze_orders"), {
  columns: "order_id string\ncustomer_id string\npayload json\nop string\n_cdc_ts timestamp\n_ingest_ts timestamp",
  grain: "one row per CDC change", primaryKey: "order_id, _cdc_ts", timestamps: "_cdc_ts, _ingest_ts", tests: "not_null: order_id"
});
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_bronze_events"), {
  columns: "event_id string\nuser_id string\nevent_name string\nproperties string\nevent_ts timestamp\n_ingest_ts timestamp",
  grain: "one row per event", primaryKey: "event_id", timestamps: "event_ts, _ingest_ts", tests: "not_null: event_id"
});
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_silver_orders"), {
  columns: "order_id string\ncustomer_id string\norder_status string\norder_total decimal\ncreated_at timestamp\nupdated_at timestamp",
  grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "unique: order_id; not_null: order_id"
});
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_silver_customers"), {
  columns: "customer_id string\nemail_hash string\nsegment string\ncreated_at timestamp\nupdated_at timestamp",
  grain: "one row per customer", primaryKey: "customer_id", timestamps: "created_at, updated_at", tests: "unique: customer_id"
});
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_gold_fct_orders"), {
  columns: "order_key string\ncustomer_key string\ndate_key int\norder_total decimal\norder_status string",
  grain: "one row per order", primaryKey: "order_key", foreignKeys: "customer_key, date_key", tests: "not_null: order_key; relationships: customer_key"
});
Object.assign(board.boards.dlh_lakehouse.nodes.find(n => n.id === "lh_gold_dim_customer"), {
  columns: "customer_key string\ncustomer_id string\nsegment string\nltv_band string",
  grain: "one row per customer", primaryKey: "customer_key", tests: "unique: customer_key"
});

board.boards.dlh_transform = {
  title: "ETL Curation & Quality Detail",
  nodes: [
    area("xf_bronze_jobs", "Bronze Jobs", 80, 90, 400, 520, "Auto Loader and streaming ingest.", { boundaryKind: "transformation", platform: "databricks", scope: "task-group" }),
    area("xf_silver_jobs", "Silver Jobs", 530, 90, 400, 520, "Cleansing, dedup, conform.", { boundaryKind: "transformation", platform: "databricks", scope: "task-group" }),
    area("xf_gold_jobs", "Gold + dbt", 980, 90, 620, 520, "Marts, metrics, tests.", { boundaryKind: "semantic", platform: "dbt", scope: "project" }),
    card("xf_autoloader", "job_bronze_autoloader", "transform", 120, 200, 300, 170, "Auto Loader from S3 to bronze Delta",
      { platform: "databricks", objectKind: "job", framework: "Spark Structured Streaming", buildMode: "triggered streaming", dependencies: "S3 landing", owner: "data-engineering" }),
    card("xf_bronze_dq", "bronze_expectations", "quality", 120, 420, 300, 150, "schema + completeness checks on bronze",
      { platform: "databricks", objectKind: "test", checks: "schema match, not_null keys, row count bounds", gate: "warn on bronze, block silver on critical", severity: "warn/fail", owner: "data-platform" }),
    card("xf_silver_merge", "job_silver_conform", "transform", 570, 200, 300, 170, "merge into silver with dedup + typing",
      { platform: "databricks", objectKind: "job", framework: "Spark", buildMode: "incremental merge", dependencies: "bronze.orders, bronze.product_events", owner: "data-engineering" }),
    card("xf_pii", "pii_tokenization", "transform", 570, 420, 300, 150, "hash/tokenize PII before silver publish",
      { platform: "databricks", objectKind: "job", framework: "Spark", buildMode: "batch", dependencies: "silver.customers", owner: "data-engineering" }),
    card("xf_gold_build", "job_gold_marts", "transform", 1020, 200, 280, 170, "build fct_orders, dim_customer, aggregates",
      { platform: "databricks", objectKind: "job", framework: "Spark", buildMode: "incremental", dependencies: "silver layer", owner: "analytics engineering" }),
    card("xf_dbt_marts", "dbt_gold_models", "table", 1020, 420, 280, 180, "semantic gold models and metrics",
      { platform: "dbt", objectKind: "model", layer: "mart", materialization: "incremental", modelLayer: "mart", owner: "analytics engineering" }),
    card("xf_publish_gate", "publish_quality_gate", "quality", 1360, 300, 280, 170, "block gold publish on failed critical tests",
      { platform: "databricks", objectKind: "test", checks: "freshness, uniqueness, volume, anomaly", gate: "block publish", severity: "fail critical", targetScope: "gold marts", owner: "data-platform", action: "halt DAG + notify" })
  ],
  edges: [
    edge("xf_e_auto_dq", "xf_autoloader", "xf_bronze_dq", "validated by", "tests", "none"),
    edge("xf_e_auto_silver", "xf_autoloader", "xf_silver_merge", "feeds", "loads"),
    edge("xf_e_silver_pii", "xf_silver_merge", "xf_pii", "tokenizes", "builds"),
    edge("xf_e_silver_gold", "xf_silver_merge", "xf_gold_build", "feeds", "materializes"),
    edge("xf_e_gold_dbt", "xf_gold_build", "xf_dbt_marts", "semantic layer", "builds"),
    edge("xf_e_gate_gold", "xf_publish_gate", "xf_dbt_marts", "gates", "tests", "none", "top", "bottom")
  ],
  relationships: [
    rel("xf_rel_jobs_layers", "owns", "xf_autoloader", ["xf_silver_merge", "xf_gold_build"], "bronze job owns downstream curation")
  ]
};
Object.assign(board.boards.dlh_transform.nodes.find(n => n.id === "xf_dbt_marts"), {
  columns: "model outputs for fct_orders, dim_customer, agg_daily_revenue",
  grain: "declared per model", primaryKey: "model grain keys", tests: "dbt tests: unique, not_null, relationships"
});

board.boards.dlh_consumers = {
  title: "Analytics, BI & ML Consumers Detail",
  nodes: [
    area("con_analytics", "Analytics & BI", 80, 90, 520, 540, "SQL and dashboard consumers.", { boundaryKind: "semantic", platform: "tableau", scope: "workspace" }),
    area("con_ml", "ML Platform", 660, 90, 620, 540, "Features, training, registry, serving.", { boundaryKind: "semantic", platform: "databricks", scope: "workspace" }),
    card("con_sql", "prod_sql_warehouse", "serve", 120, 200, 280, 160, "serverless SQL warehouse for analysts",
      { platform: "databricks", objectKind: "warehouse", audience: "analysts", access: "SQL", refreshSla: "daily 07:00", criticality: "high", owner: "analytics" }),
    card("con_exec_dash", "Executive Revenue Dashboard", "serve", 120, 400, 300, 160, "revenue, orders, conversion KPIs",
      { platform: "tableau", objectKind: "dashboard", audience: "executives", access: "role-based BI", refreshSla: "daily 07:30", criticality: "high", owner: "analytics" }),
    card("con_ops_dash", "Operations Health Dashboard", "serve", 400, 400, 280, 160, "pipeline SLA, data quality, freshness",
      { platform: "looker", objectKind: "dashboard", audience: "data platform + ops", access: "role-based BI", refreshSla: "hourly", criticality: "medium", owner: "data-platform" }),
    card("con_metrics", "Semantic Metrics", "metric", 120, 600, 300, 150, "revenue, orders, conversion, LTV",
      { platform: "dbt", objectKind: "metric", definition: "approved business metrics", metricName: "revenue, orders, conversion, LTV", measure: "gold facts", calculationMethod: "sum/count/rate", timeGrain: "day/week/month", dimensions: "date, channel, segment, product", owner: "analytics" }),
    card("con_features_offline", "offline_feature_table", "table", 700, 180, 300, 220,
      "training features from gold marts",
      { platform: "databricks", objectKind: "feature-table", layer: "features", owner: "ML platform" }),
    card("con_features_online", "online_feature_store", "serve", 1040, 180, 280, 180, "low-latency features for inference",
      { platform: "databricks", objectKind: "feature-store", audience: "real-time inference", access: "Feature Store API", refreshSla: "hourly", criticality: "high", owner: "ML platform" }),
    card("con_mlflow_reg", "model_registry", "serve", 700, 450, 280, 170, "churn, LTV, recommendation models",
      { platform: "databricks", objectKind: "model-registry", audience: "data science", access: "MLflow UI + API", refreshSla: "on promotion", criticality: "high", owner: "ML platform" }),
    card("con_endpoint", "churn_prediction_endpoint", "serve", 1040, 450, 300, 170, "REST endpoint for product integration",
      { platform: "databricks", objectKind: "serving-endpoint", audience: "product engineering", access: "REST API", refreshSla: "weekly retrain", criticality: "high", owner: "ML platform" }),
    card("con_notebooks", "Data Science Notebooks", "serve", 700, 660, 280, 140, "exploratory analysis on gold + features",
      { platform: "databricks", objectKind: "notebook", audience: "data scientists", access: "workspace", refreshSla: "on demand", criticality: "low", owner: "data science" })
  ],
  edges: [
    edge("con_e_sql_exec", "con_sql", "con_exec_dash", "powers", "serves"),
    edge("con_e_sql_ops", "con_sql", "con_ops_dash", "powers", "serves"),
    edge("con_e_metrics_exec", "con_metrics", "con_exec_dash", "defines KPIs", "materializes", "none"),
    edge("con_e_offline_online", "con_features_offline", "con_features_online", "materializes", "materializes"),
    edge("con_e_offline_mlflow", "con_features_offline", "con_mlflow_reg", "trains", "builds"),
    edge("con_e_mlflow_endpoint", "con_mlflow_reg", "con_endpoint", "deploys", "publishes"),
    edge("con_e_notebooks_features", "con_notebooks", "con_features_offline", "explores", "queries", "none")
  ],
  relationships: [
    rel("con_rel_ml_lifecycle", "builds", "con_features_offline", ["con_mlflow_reg", "con_endpoint"], "features feed ML lifecycle")
  ]
};
Object.assign(board.boards.dlh_consumers.nodes.find(n => n.id === "con_features_offline"), {
  columns: "customer_key string\nfeature_* columns\nsnapshot_date date",
  grain: "one row per customer per snapshot_date", primaryKey: "customer_key, snapshot_date",
  tests: "not_null: customer_key; freshness <= 24h"
});

board.boards.dlh_governance = {
  title: "Governance & Operations Detail",
  nodes: [
    area("gov_catalog_area", "Catalog & Lineage", 80, 90, 500, 520, "Discovery, glossary, lineage.", { boundaryKind: "governance", platform: "unity-catalog", scope: "catalog" }),
    area("gov_security_area", "Security & Policy", 630, 90, 480, 520, "Access, masking, retention.", { boundaryKind: "governance", platform: "unity-catalog", scope: "policy" }),
    area("gov_ops_area", "Monitoring & Incidents", 1160, 90, 500, 520, "SLA monitors and alerting.", { boundaryKind: "governance", platform: "monte-carlo", scope: "deployment" }),
    card("gov_unity", "Unity Catalog", "catalog", 120, 200, 280, 180, "schemas, tables, lineage, tags",
      { platform: "unity-catalog", objectKind: "catalog", owner: "data-governance", system: "Unity Catalog", coverage: "all medallion layers + features", lineage: "OpenLineage from Airflow + Databricks", classification: "glossary + tags", accessPolicy: "RBAC" }),
    card("gov_glossary", "Business Glossary", "catalog", 120, 430, 280, 150, "metric and entity definitions",
      { platform: "unity-catalog", objectKind: "glossary", owner: "data-governance", system: "Unity Catalog", coverage: "gold metrics + dimensions" }),
    card("gov_lf", "Lake Formation Tags", "catalog", 400, 200, 280, 160, "S3 LF-tags for landing zone access",
      { platform: "aws", objectKind: "policy", owner: "cloud security", system: "Lake Formation", coverage: "S3 raw landing", accessPolicy: "LF-tag based" }),
    card("gov_masking", "Column Masks & Row Filters", "catalog", 680, 200, 300, 170, "PII masking on silver/gold",
      { platform: "unity-catalog", objectKind: "policy", owner: "security", system: "Unity Catalog", coverage: "PII columns in silver/gold", classification: "restricted", accessPolicy: "dynamic views + masks" }),
    card("gov_retention", "Retention Policy", "catalog", 680, 420, 300, 150, "lifecycle, legal hold, deletion",
      { platform: "unity-catalog", objectKind: "policy", owner: "legal + governance", system: "Unity Catalog", coverage: "all layers", retention: "bronze 7y, silver 3y, gold 5y" }),
    card("gov_mc", "Monte Carlo Monitors", "monitor", 1200, 200, 300, 180, "freshness, volume, schema, custom SQL",
      { platform: "monte-carlo", objectKind: "monitor", condition: "stale, volume anomaly, schema drift", severity: "warn/fail", owner: "data-platform", action: "Slack + PagerDuty", channel: "#data-alerts" }),
    card("gov_job_monitor", "Databricks Job Alerts", "monitor", 1200, 430, 300, 160, "job failures, SLA breaches, cluster issues",
      { platform: "databricks", objectKind: "monitor", condition: "job failure, run duration SLA", severity: "fail", owner: "data-platform", action: "page on-call", channel: "PagerDuty" }),
    card("gov_incident", "Incident Runbook", "contract", 1500, 300, 280, 170, "escalation, backfill, comms templates",
      { objectKind: "runbook", owner: "data-platform", schemaPolicy: "severity matrix", changePolicy: "reviewed quarterly", producer: "data-platform", consumer: "all data consumers", sla: "P1 ack 15m" })
  ],
  edges: [
    edge("gov_e_unity_glossary", "gov_unity", "gov_glossary", "documents", "documents"),
    edge("gov_e_unity_mask", "gov_unity", "gov_masking", "enforces", "secures", "none"),
    edge("gov_e_lf_unity", "gov_lf", "gov_unity", "complements", "governs", "none"),
    edge("gov_e_mc_unity", "gov_mc", "gov_unity", "monitors", "monitors", "none"),
    edge("gov_e_job_mc", "gov_job_monitor", "gov_mc", "correlates", "alerts", "none"),
    edge("gov_e_incident_mc", "gov_incident", "gov_mc", "escalates", "documents", "none")
  ],
  relationships: [
    rel("gov_rel_catalog_policy", "governs", "gov_unity", ["gov_masking", "gov_retention", "gov_glossary"], "catalog governs policies")
  ]
};

const outPath = new URL("../examples/etl-aws-databricks-lakehouse.json", import.meta.url);
fs.writeFileSync(outPath, JSON.stringify(board, null, 2));
validateBoardBundle("etl-aws-databricks-lakehouse", board);
console.log(`Wrote ${outPath.pathname}`);
