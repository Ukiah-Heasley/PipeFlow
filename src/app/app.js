    const schema = window.PIPEFLOW_VALIDATION || {};
    const edgeKinds = schema.edgeKinds || ["flow", "batch", "stream", "cdc", "api", "file", "event", "read", "write", "loads", "publishes", "materializes", "queries", "serves", "quarantine", "replay", "emits", "triggers", "schedules", "depends", "retries", "alerts", "restate", "owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "reconcile"];
    const edgeDirections = schema.edgeDirections || ["forward", "both", "none"];
    const edgeSides = schema.edgeSides || ["auto", "left", "right", "top", "bottom"];
    const edgeLabelPriorities = schema.edgeLabelPriorities || ["none", "normal", "important"];
    const relationshipKinds = schema.relationshipKinds || ["owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "depends", "relates"];
    const edgeKindGroups = schema.edgeKindGroups || {
      movement: edgeKinds.filter(kind => !["emits", "triggers", "schedules", "depends", "retries", "alerts", "restate", "owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "reconcile"].includes(kind)),
      control: ["emits", "triggers", "schedules", "depends", "retries", "alerts", "restate"],
      semantic: ["owns", "runs", "builds", "tests", "monitors", "governs", "catalogs", "secures", "documents", "contracts", "belongs", "reconcile"]
    };
    const storeLayers = schema.storeLayers || ["source", "raw-landing", "accepted", "quarantine", "changelog", "bronze", "silver", "gold", "metadata", "features", "raw", "staging", "mart"];
    const themeOptions = [
      { id: "campus-paper", label: "Campus Paper (light)" },
      { id: "stone-gallery", label: "Stone Gallery (light)" },
      { id: "nord-canvas", label: "Nord Canvas (dark)" }
    ];

    const state = {
      schemaVersion: 2,
      title: "Pipeline Overview",
      nodes: [],
      edges: [],
      relationships: [],
      selectedNodeId: null,
      selectedEdgeId: null,
      linkMode: false,
      pendingLinkFrom: null,
      zoom: 1,
      exportMode: "mermaid",
      checklist: {},
      history: [],
      lastHistoryLabel: "",
      previewEdgeId: null,
      connectionOriginNodeId: null,
      ui: {
        leftCollapsed: false,
        rightCollapsed: false,
        focusCanvas: false,
        coachingMode: "quiet",
        theme: "campus-paper",
        sidebarTab: "build",
        inspectorTab: "props",
        density: "full",
        labelDisplay: "all",
        showSemanticEdges: true,
        showAreaTint: true,
        focusNeighborhood: false
      },
      activeAreaId: null,
      boards: {
        __overview__: {
          title: "Pipeline Overview",
          nodes: [],
          edges: [],
          relationships: []
        }
      }
    };

    const typeOrder = ["area", "source", "contract", "ingest", "store", "compute", "orchestrate", "transform", "quality", "table", "metric", "catalog", "serve", "monitor"];
    const nodeTypes = ["source", "contract", "ingest", "store", "compute", "orchestrate", "transform", "quality", "table", "metric", "catalog", "serve", "monitor", "area"];
    const boundaryKinds = ["generic", "domain", "source", "ingestion", "storage", "object-storage", "lakehouse", "warehouse", "orchestration", "transformation", "compute", "quality", "semantic", "serving", "observability", "governance", "security", "streaming", "cloud", "platform"];
    const platformOptions = [
      "",
      "aws",
      "gcp",
      "azure",
      "postgres",
      "mysql",
      "sql-server",
      "oracle",
      "mongodb",
      "snowflake",
      "bigquery",
      "redshift",
      "databricks",
      "s3",
      "glue",
      "athena",
      "emr",
      "starburst",
      "trino",
      "kafka",
      "confluent",
      "redpanda",
      "kinesis",
      "debezium",
      "dms",
      "fivetran",
      "airbyte",
      "stitch",
      "dbt",
      "airflow",
      "dagster",
      "prefect",
      "spark",
      "flink",
      "iceberg",
      "delta-lake",
      "hudi",
      "great-expectations",
      "soda",
      "monte-carlo",
      "datahub",
      "openmetadata",
      "collibra",
      "unity-catalog",
      "lake-formation",
      "salesforce",
      "hubspot",
      "stripe",
      "segment",
      "snowplow",
      "amplitude",
      "google-analytics",
      "tableau",
      "looker",
      "power-bi",
      "metabase",
      "superset",
      "looker-studio",
      "mode",
      "hex",
      "cube",
      "census",
      "hightouch"
    ];
    const areaScopeOptions = ["", "account", "region", "vpc", "workspace", "project", "database", "schema", "warehouse", "lakehouse", "bucket", "dataset", "domain", "layer", "task-group", "deployment", "cluster", "catalog"];
    const objectKindOptionsByRole = {
      source: ["", "operational-db", "api", "event-producer", "files", "saas-app", "replica", "queue", "topic", "webhook", "data-product"],
      contract: ["", "schema-contract", "freshness-sla", "producer-contract", "consumer-contract", "data-product-contract", "access-contract", "quality-slo"],
      ingest: ["", "connector", "extract-job", "load-job", "pipe", "sync", "batch-job", "stream-ingest", "cdc-capture", "replication"],
      store: ["", "bucket", "stage", "queue", "topic", "volume", "object-store", "data-lake", "warehouse-storage", "external-stage"],
      compute: ["", "function", "job", "cluster", "notebook-job", "stream-processor", "warehouse-task", "serverless-function"],
      orchestrate: ["", "dag", "task", "sensor", "task-group", "schedule", "dependency-gate"],
      transform: ["", "sql-transform", "dbt-build", "spark-job", "stream-transform", "materialization", "snapshot-build"],
      quality: ["", "test-suite", "freshness-check", "schema-check", "volume-check", "anomaly-check", "reconciliation", "publish-gate", "contract-check"],
      table: ["", "table", "view", "model", "snapshot", "seed", "source-table", "fact", "dimension", "mart", "external-table"],
      metric: ["", "metric", "measure", "dimension", "semantic-model", "kpi", "feature"],
      catalog: ["", "catalog", "lineage", "policy", "glossary", "ownership", "access-control", "classification", "data-product"],
      serve: ["", "dashboard", "report", "notebook", "api", "reverse-etl", "data-share", "embedded-analytics"],
      monitor: ["", "alert", "sla-monitor", "freshness-monitor", "volume-monitor", "incident-policy", "lineage-monitor", "cost-monitor"],
      area: areaScopeOptions
    };
    const objectKindOptionsByPlatform = {
      airflow: ["dag", "task-group", "task", "sensor"],
      dbt: ["project", "model", "snapshot", "seed", "source", "test", "metric"],
      snowflake: ["account", "database", "schema", "warehouse", "table", "view", "task", "stream", "snowpipe", "stage"],
      postgres: ["database", "schema", "table", "view", "replica"],
      mysql: ["database", "schema", "table", "replica"],
      "sql-server": ["database", "schema", "table", "replica"],
      oracle: ["database", "schema", "table", "replica"],
      mongodb: ["cluster", "database", "collection"],
      aws: ["s3-bucket", "lambda-function", "glue-job", "athena-workgroup", "kinesis-stream", "sqs-queue", "eventbridge-bus", "rds-database", "redshift-cluster"],
      s3: ["bucket", "prefix", "event-notification"],
      glue: ["catalog", "database", "crawler", "job"],
      athena: ["workgroup", "query", "view"],
      emr: ["cluster", "spark-job", "notebook-job"],
      starburst: ["catalog", "schema", "table"],
      trino: ["catalog", "schema", "table", "query"],
      gcp: ["bigquery-dataset", "bigquery-table", "cloud-storage-bucket", "pubsub-topic", "dataflow-job", "cloud-function"],
      azure: ["adls-container", "synapse-workspace", "event-hub", "data-factory-pipeline", "function"],
      kafka: ["topic", "consumer-group", "connector", "schema-registry-subject"],
      confluent: ["topic", "connector", "schema-registry-subject", "ksql-query"],
      redpanda: ["topic", "consumer-group", "connector"],
      kinesis: ["stream", "firehose-delivery-stream"],
      debezium: ["connector", "topic", "snapshot"],
      dms: ["replication-task", "endpoint"],
      fivetran: ["connector", "sync"],
      airbyte: ["connection", "connector", "sync"],
      stitch: ["integration", "sync"],
      dagster: ["asset", "job", "sensor", "schedule"],
      prefect: ["flow", "task", "deployment"],
      spark: ["job", "cluster", "notebook"],
      flink: ["job", "stream-processor"],
      iceberg: ["catalog", "table", "snapshot", "partition-spec"],
      "delta-lake": ["table", "checkpoint", "change-feed"],
      hudi: ["table", "copy-on-write", "merge-on-read"],
      "great-expectations": ["suite", "checkpoint", "expectation"],
      soda: ["scan", "check"],
      "monte-carlo": ["monitor", "alert"],
      datahub: ["dataset", "lineage", "glossary", "policy"],
      openmetadata: ["dataset", "lineage", "glossary", "policy"],
      collibra: ["asset", "policy", "classification"],
      "unity-catalog": ["catalog", "schema", "volume", "external-location", "policy"],
      "lake-formation": ["data-location", "policy", "tag", "catalog-permission"],
      salesforce: ["object", "report", "bulk-api"],
      hubspot: ["object", "api"],
      stripe: ["api", "event", "balance-transaction"],
      segment: ["source", "destination", "event-stream"],
      snowplow: ["collector", "enriched-events", "schema"],
      amplitude: ["event", "cohort", "export"],
      "google-analytics": ["property", "event", "export"],
      tableau: ["dashboard", "workbook", "data-source"],
      looker: ["explore", "dashboard", "model"],
      "power-bi": ["dashboard", "semantic-model", "report"],
      metabase: ["dashboard", "question", "collection"],
      superset: ["dashboard", "chart", "dataset"],
      "looker-studio": ["report", "data-source"],
      mode: ["report", "dataset"],
      hex: ["project", "notebook"],
      cube: ["semantic-model", "metric", "pre-aggregation"],
      census: ["sync", "destination"],
      hightouch: ["sync", "destination"]
    };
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
    const toastEl = document.getElementById("toast");
    const importErrorsEl = document.getElementById("importErrors");
    const canvas = document.getElementById("canvas");
    const starterBoards = window.WHITEBOARD_STARTERS || {};
    const embeddedBoardScriptId = "pipeflow-embedded-board";
    const starterScriptId = "pipeflow-starters-script";
    const appScriptId = "pipeflow-app-script";
    const starterLabels = {
      "sample-elt-industry-pattern": "ELT Industry Pattern",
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
      compute: [
        ["runtime", "Runtime"],
        ["trigger", "Trigger"],
        ["schedule", "Schedule"],
        ["retryPolicy", "Retry policy"],
        ["owner", "Owner"],
        ["sla", "SLA"],
        ["criticality", "Criticality"]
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
        ["boundaryKind", "Boundary kind"],
        ["platform", "Platform"],
        ["scope", "Scope"],
        ["owner", "Owner"],
        ["freshness", "Freshness"],
        ["sla", "SLA"],
        ["status", "Status"]
      ]
    };
    const identityDetailKeys = new Set(["boundaryKind", "platform", "scope", "objectKind"]);
    const classificationDetailFields = {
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
      "aws.s3": [
        ["bucketName", "Bucket name"],
        ["storageClass", "Storage class"],
        ["eventNotifications", "Event notifications"],
        ["retention", "Retention"],
        ["encryption", "Encryption"],
        ["owner", "Owner"]
      ],
      "aws.lambda": [
        ["functionName", "Function name"],
        ["runtime", "Runtime"],
        ["trigger", "Trigger"],
        ["timeout", "Timeout"],
        ["retryPolicy", "Retry policy"],
        ["owner", "Owner"]
      ],
      "aws.glue": [
        ["jobName", "Job name"],
        ["catalog", "Catalog"],
        ["trigger", "Trigger"],
        ["runtime", "Runtime"],
        ["owner", "Owner"]
      ],
      "aws.athena": [
        ["workgroup", "Workgroup"],
        ["catalog", "Catalog"],
        ["queryPattern", "Query pattern"],
        ["owner", "Owner"]
      ],
      "aws.kinesis": [
        ["streamName", "Stream name"],
        ["shardCount", "Shard count"],
        ["retention", "Retention"],
        ["partitionKey", "Partition key"],
        ["owner", "Owner"]
      ],
      "aws.sqs": [
        ["queueName", "Queue name"],
        ["deliverySemantics", "Delivery semantics"],
        ["retention", "Retention"],
        ["deadLetterQueue", "DLQ"],
        ["owner", "Owner"]
      ],
      "aws.eventbridge": [
        ["busName", "Bus name"],
        ["rulePattern", "Rule pattern"],
        ["targets", "Targets"],
        ["owner", "Owner"]
      ],
      "aws.rds": [
        ["engine", "Engine"],
        ["database", "Database"],
        ["replication", "Replication"],
        ["owner", "Owner"]
      ],
      "aws.redshift": [
        ["cluster", "Cluster"],
        ["database", "Database"],
        ["schema", "Schema"],
        ["distribution", "Distribution"],
        ["owner", "Owner"]
      ],
      "catalog.glue": [
        ["system", "System"],
        ["coverage", "Coverage"],
        ["lineage", "Lineage"],
        ["classification", "Classification"],
        ["accessPolicy", "Access policy"],
        ["owner", "Owner"]
      ],
      "catalog.unity": [
        ["system", "System"],
        ["coverage", "Coverage"],
        ["lineage", "Lineage"],
        ["classification", "Classification"],
        ["accessPolicy", "Access policy"],
        ["owner", "Owner"]
      ],
      "catalog.datahub": [
        ["system", "System"],
        ["coverage", "Coverage"],
        ["lineage", "Lineage"],
        ["classification", "Classification"],
        ["accessPolicy", "Access policy"],
        ["owner", "Owner"]
      ],
      "catalog.openmetadata": [
        ["system", "System"],
        ["coverage", "Coverage"],
        ["lineage", "Lineage"],
        ["classification", "Classification"],
        ["accessPolicy", "Access policy"],
        ["owner", "Owner"]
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
      ],
      "governance.policy": [
        ["policyName", "Policy name"],
        ["policyType", "Policy type"],
        ["scope", "Scope"],
        ["accessPolicy", "Access policy"],
        ["owner", "Owner"]
      ],
      "governance.access": [
        ["policyName", "Policy name"],
        ["scope", "Scope"],
        ["accessPolicy", "Access policy"],
        ["classification", "Classification"],
        ["owner", "Owner"]
      ],
      "lakehouse.iceberg": [
        ["tableName", "Table name"],
        ["catalog", "Catalog"],
        ["partitionSpec", "Partition spec"],
        ["snapshotRetention", "Snapshot retention"],
        ["fileFormat", "File format"],
        ["owner", "Owner"]
      ],
      "lakehouse.delta": [
        ["tableName", "Table name"],
        ["catalog", "Catalog"],
        ["partitionSpec", "Partition spec"],
        ["retention", "Retention"],
        ["fileFormat", "File format"],
        ["owner", "Owner"]
      ],
      "lakehouse.hudi": [
        ["tableName", "Table name"],
        ["catalog", "Catalog"],
        ["recordKey", "Record key"],
        ["partitionSpec", "Partition spec"],
        ["tableType", "Table type"],
        ["owner", "Owner"]
      ],
      "quality.contract": [
        ["checks", "Checks"],
        ["gate", "Gate"],
        ["severity", "Severity"],
        ["targetScope", "Target scope"],
        ["owner", "Owner"]
      ],
      "quality.freshness": [
        ["condition", "Condition"],
        ["freshness", "Freshness"],
        ["severity", "Severity"],
        ["action", "Action"],
        ["owner", "Owner"]
      ],
      "quality.volume": [
        ["condition", "Condition"],
        ["volume", "Volume"],
        ["severity", "Severity"],
        ["action", "Action"],
        ["owner", "Owner"]
      ],
      "quality.schema": [
        ["schemaPolicy", "Schema policy"],
        ["changePolicy", "Change policy"],
        ["severity", "Severity"],
        ["targetScope", "Target scope"],
        ["owner", "Owner"]
      ],
      "snowflake.database": [
        ["database", "Database"],
        ["owner", "Owner"],
        ["retention", "Retention"],
        ["classification", "Classification"]
      ],
      "snowflake.schema": [
        ["database", "Database"],
        ["schema", "Schema"],
        ["owner", "Owner"],
        ["retention", "Retention"]
      ],
      "snowflake.table": [
        ["database", "Database"],
        ["schema", "Schema"],
        ["tableName", "Table name"],
        ["clustering", "Clustering"],
        ["retention", "Retention"],
        ["owner", "Owner"]
      ],
      "snowflake.task": [
        ["taskName", "Task name"],
        ["schedule", "Schedule"],
        ["warehouse", "Warehouse"],
        ["after", "After"],
        ["owner", "Owner"]
      ],
      "snowflake.stream": [
        ["streamName", "Stream name"],
        ["sourceTable", "Source table"],
        ["mode", "Mode"],
        ["owner", "Owner"]
      ],
      "snowflake.snowpipe": [
        ["pipeName", "Pipe name"],
        ["stage", "Stage"],
        ["fileFormat", "File format"],
        ["autoIngest", "Auto ingest"],
        ["owner", "Owner"]
      ]
    };
    const commandActions = [
      { id: "add-node", label: "Add node", hint: "Generic store node", run: () => addNode("New node", "store", "", 180, 160) },
      { id: "add-source", label: "Add source card", hint: "Source metadata template", run: () => addTemplateNode("source") },
      { id: "add-contract", label: "Add data contract card", hint: "Schema/change policy and producer/consumer contract", run: () => addTemplateNode("contract") },
      { id: "add-ingest", label: "Add ingest card", hint: "Schedule, retry, replay", run: () => addTemplateNode("ingest") },
      { id: "add-compute", label: "Add compute card", hint: "Runtime, trigger, retries, owner", run: () => addTemplateNode("compute") },
      { id: "add-orchestrate", label: "Add orchestration card", hint: "Schedule, dependencies, backfill, SLA", run: () => addTemplateNode("orchestrate") },
      { id: "add-table", label: "Add table card", hint: "Grain, keys, columns, tests", run: () => addTemplateNode("table") },
      { id: "add-quality", label: "Add quality gate card", hint: "Checks, gate policy, target scope", run: () => addTemplateNode("quality") },
      { id: "add-metric", label: "Add metric card", hint: "Definition, numerator, denominator", run: () => addTemplateNode("metric") },
      { id: "add-catalog", label: "Add catalog/governance card", hint: "Lineage, classification, access policy", run: () => addTemplateNode("catalog") },
      { id: "add-monitor", label: "Add monitor card", hint: "Condition, severity, action", run: () => addTemplateNode("monitor") },
      { id: "add-aws-s3", label: "Add AWS S3 bucket", hint: "Object storage, retention, events", run: () => addSpecialTemplateNode("aws-s3") },
      { id: "add-aws-lambda", label: "Add AWS Lambda", hint: "Function runtime, trigger, retry policy", run: () => addSpecialTemplateNode("aws-lambda") },
      { id: "add-iceberg-table", label: "Add Iceberg table", hint: "Lakehouse table format, catalog, partition spec", run: () => addSpecialTemplateNode("iceberg-table") },
      { id: "add-snowflake-table", label: "Add Snowflake table", hint: "Database, schema, clustering, retention", run: () => addSpecialTemplateNode("snowflake-table") },
      { id: "add-snowpipe", label: "Add Snowpipe", hint: "Stage, file format, auto ingest", run: () => addSpecialTemplateNode("snowpipe") },
      { id: "add-dbt-model", label: "Add dbt model", hint: "Model materialization, layer, unique key, watermark", run: () => addSpecialTemplateNode("dbt-model") },
      { id: "add-dbt-project", label: "Add dbt project area", hint: "Area container for dbt-owned models, tests, snapshots, metrics", run: () => addSpecialTemplateNode("dbt-project") },
      { id: "add-dbt-snapshot", label: "Add dbt snapshot", hint: "Snapshot strategy, unique key, updated_at/check cols", run: () => addSpecialTemplateNode("dbt-snapshot") },
      { id: "add-dbt-metric", label: "Add dbt metric", hint: "Metric definition, measure, grain, dimensions", run: () => addSpecialTemplateNode("dbt-metric") },
      { id: "add-metrics-area", label: "Add Metrics area", hint: "Area container for metric definitions and exposures", run: () => addSpecialTemplateNode("metrics-area") },
      { id: "add-dbt-tests", label: "Add dbt tests area", hint: "Reusable test suite area for model coverage", run: () => addSpecialTemplateNode("dbt-tests") },
      { id: "add-airflow-dag", label: "Add Airflow DAG", hint: "DAG card with schedule, retries, and detail board", run: () => addSpecialTemplateNode("airflow-dag") },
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
      { id: "go-overview", label: "Go to overview", hint: "Return from a detail board", run: exitToOverview },
      { id: "density-full", label: "Density: Full Docs", hint: "Show richer card metadata", run: () => setDensity("full") },
      { id: "density-balanced", label: "Density: Balanced", hint: "Keep the board readable while preserving context", run: () => setDensity("balanced") },
      { id: "density-presentation", label: "Density: Presentation", hint: "Hide dense details for presentation", run: () => setDensity("presentation") },
      { id: "export-docs", label: "Export docs markdown", hint: "Documentation-ready markdown", run: () => setExportMode("docs") }
    ];

    let drag = null;
    let resize = null;
    let connectDrag = null;
    let historyPaused = false;
    let saveTimer = null;
    let minimapFrame = null;
    let edgeFrame = null;
    let exportTimer = null;
    let savedBoardsDirty = true;
    let customPatternsDirty = true;
    let savedBoardsCache = null;
    let customPatternsCache = null;
    let pendingImportReview = null;
    let lastHistorySnapshot = "";
    const nodeBoundsCache = new Map();
    const labelMeasureCache = new Map();
    let batchDepth = 0;
    let pendingBatchRender = false;
    let pendingBatchSave = false;
    const maxHistoryEntries = 20;
    const maxHistoryBytes = 2 * 1024 * 1024;
    const perfDebug = Boolean(window.PIPEFLOW_DEBUG_PERF || localStorage.getItem("pipeflowDebugPerf") === "1");

    function perfTime(label, fn) {
      if (!perfDebug) return fn();
      const started = performance.now();
      try {
        return fn();
      } finally {
        console.debug(`[PipeFlow perf] ${label}: ${Math.round((performance.now() - started) * 10) / 10}ms`);
      }
    }

    function isPortableMode() {
      return document.documentElement.dataset.pipeflowPortable === "true";
    }

    function embeddedBoardJsonText() {
      const script = document.getElementById(embeddedBoardScriptId);
      return script?.textContent?.trim() || "";
    }

    function escapeEmbeddedJson(text) {
      return String(text).replace(/<\/script/gi, "<\\/script");
    }

    function resetDisplayState() {
      state.ui.density = "full";
      state.ui.labelDisplay = "all";
      state.ui.showSemanticEdges = true;
      state.ui.showAreaTint = true;
      state.ui.focusNeighborhood = false;
    }

    function normalizeDensity(value) {
      return ["full", "balanced", "presentation"].includes(value) ? value : "full";
    }

    function isFullDocsDensity() {
      return normalizeDensity(state.ui.density) === "full";
    }

    function normalizeLabelDisplay(value) {
      return ["all", "important", "selected", "hidden"].includes(value) ? value : "all";
    }

    function normalizeEdgeLabelPriority(value) {
      return edgeLabelPriorities.includes(value) ? value : "normal";
    }

    function activeBoardKey() {
      return state.activeAreaId || "__overview__";
    }

    function activeBoard() {
      const key = activeBoardKey();
      if (!state.boards[key]) {
        state.boards[key] = { title: "Detail Board", nodes: [], edges: [], relationships: [] };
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
      const snapshot = boardSnapshot();
      if (snapshot === lastHistorySnapshot) return;
      state.history.push({ label, snapshot, bytes: snapshot.length });
      lastHistorySnapshot = snapshot;
      trimHistory();
      state.lastHistoryLabel = label;
      updateUndoUi();
    }

    function trimHistory() {
      while (state.history.length > maxHistoryEntries) state.history.shift();
      let bytes = state.history.reduce((total, item) => total + (item.bytes || item.snapshot.length), 0);
      while (state.history.length > 1 && bytes > maxHistoryBytes) {
        const removed = state.history.shift();
        bytes -= removed.bytes || removed.snapshot.length;
      }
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
          edges: [],
          relationships: []
        }
      };
      Object.values(state.boards).forEach(boardData => {
        if (!Array.isArray(boardData.relationships)) boardData.relationships = [];
      });
      if (!state.boards.__overview__) state.boards.__overview__ = { title: "Pipeline Overview", nodes: [], edges: [], relationships: [] };
      if (!state.boards.__overview__.relationships?.length && Array.isArray(parsed.relationships)) {
        state.boards.__overview__.relationships = parsed.relationships;
      }
      const active = activeBoard();
      state.nodes = active.nodes || [];
      state.edges = active.edges || [];
      state.relationships = normalizeRelationships(active.relationships || []);
      active.relationships = state.relationships;
      state.selectedNodeId = parsed.selectedNodeId || null;
      state.selectedEdgeId = parsed.selectedEdgeId || null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      state.pendingLinkFrom = null;
      state.zoom = Number.isFinite(parsed.zoom) ? parsed.zoom : state.zoom;
      lastHistorySnapshot = boardSnapshot();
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
      batchDepth += 1;
      try {
        return action();
      } finally {
        batchDepth -= 1;
        historyPaused = false;
        flushMutationBatch();
      }
    }

    function commitMutation(renderNeeded = true, saveNeeded = true) {
      if (batchDepth) {
        pendingBatchRender = pendingBatchRender || renderNeeded;
        pendingBatchSave = pendingBatchSave || saveNeeded;
        return;
      }
      if (renderNeeded) render();
      if (saveNeeded) save();
    }

    function flushMutationBatch() {
      if (batchDepth) return;
      const shouldRender = pendingBatchRender;
      const shouldSave = pendingBatchSave;
      pendingBatchRender = false;
      pendingBatchSave = false;
      if (shouldRender) render();
      if (shouldSave) save();
    }

    function persistActiveBoard() {
      const boardData = activeBoard();
      boardData.nodes = state.nodes;
      boardData.edges = state.edges;
      boardData.relationships = state.relationships;
    }

    function overviewBoard() {
      if (!state.boards.__overview__) {
        state.boards.__overview__ = { title: "Pipeline Overview", nodes: [], edges: [], relationships: [] };
      }
      if (!Array.isArray(state.boards.__overview__.relationships)) state.boards.__overview__.relationships = [];
      return state.boards.__overview__;
    }

    function overviewNode(ownerId) {
      return overviewBoard().nodes.find(node => node.id === ownerId);
    }

    function boardForDetailOwner(owner) {
      if (!state.boards[owner.id]) {
        state.boards[owner.id] = {
          title: owner.label,
          nodes: [],
          edges: [],
          relationships: []
        };
      }
      if (!Array.isArray(state.boards[owner.id].relationships)) state.boards[owner.id].relationships = [];
      return state.boards[owner.id];
    }

    function enterArea(ownerId) {
      enterDetailBoard(ownerId);
    }

    function enterDetailBoard(ownerId) {
      const owner = state.nodes.find(node => node.id === ownerId) || overviewNode(ownerId);
      if (!isDetailCapableNode(owner)) return;
      persistActiveBoard();
      const detail = boardForDetailOwner(owner);
      detail.title = detail.title || owner.label;
      state.activeAreaId = owner.id;
      state.nodes = detail.nodes;
      state.edges = detail.edges;
      state.relationships = normalizeRelationships(detail.relationships || []);
      detail.relationships = state.relationships;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      state.pendingLinkFrom = null;
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
      render();
      save();
    }

    function isDetailCapableNode(node) {
      if (!node || !nodeTypes.includes(node.type)) return false;
      return node.type !== "table" || Boolean(state.boards[node.id]);
    }

    function scaffoldAreaDetail(owner, detail) {
      if ((detail.nodes || []).length || (detail.edges || []).length) return;
      const kind = detailTemplateKind(owner);
      const templates = areaDetailTemplate(owner.id, kind);
      if (!templates) return;
      detail.nodes = templates.nodes;
      detail.edges = templates.edges;
      detail.relationships = normalizeRelationships(templates.relationships || []);
    }

    function detailTemplateKind(owner) {
      const boundaryKind = owner.details?.boundaryKind || "";
      const platform = owner.details?.platform || "";
      const objectKind = owner.details?.objectKind || owner.details?.scope || "";
      const key = specificDetailKey(owner);
      if (platform === "airflow" || key.startsWith("airflow.") || boundaryKind === "orchestration") return "airflow";
      if (platform === "dbt" && objectKind === "project") return "warehouse";
      if (objectKind.includes("test") || objectKind.includes("check") || owner.type === "quality" || boundaryKind === "quality") return "quality";
      if (owner.type === "metric" || boundaryKind === "semantic") return "semantic";
      if (owner.type === "contract") return "contract";
      if (owner.type === "catalog" || ["datahub", "openmetadata", "collibra", "unity-catalog"].includes(platform) || boundaryKind === "governance") return "governance";
      if (owner.type === "ingest" || boundaryKind === "ingestion") return "ingestion";
      if (boundaryKind) return boundaryKind;
      return "generic";
    }

    function areaDetailTemplate(areaId, kind) {
      const node = (suffix, label, type, notes, x, y, extra = {}) => {
        const item = {
          id: `${areaId}_${suffix}`,
          label,
          type,
          subtype: "",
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
          details: normalizeDetails(type, extra.details)
        };
        syncDerivedSubtype(item);
        return item;
      };
      const edge = (suffix, from, to, label = "", kind = "flow") => ({ id: `${areaId}_edge_${suffix}`, from: `${areaId}_${from}`, to: `${areaId}_${to}`, label, kind });

      if (kind === "contract") {
        return {
          nodes: [
            node("producer", "Producer Obligations", "contract", "what the source team must provide", 80, 140, { width: 320, height: 190, details: { schemaPolicy: "required keys, watermarks, schema version", changePolicy: "breaking changes require review", producer: "source owner", consumer: "data platform", sla: "" } }),
            node("schema", "Schema + Keys", "table", "required contract shape", 470, 120, { width: 360, height: 260, grain: "one row per source event/entity", primaryKey: "source primary key", timestamps: "created_at, updated_at or event_ts", tests: "not_null keys; freshness", columns: "id string\nupdated_at timestamp\npayload variant", details: { layer: "contract", sensitivity: "", owner: "" } }),
            node("freshness", "Freshness SLA", "monitor", "expected delivery cadence", 470, 430, { width: 300, height: 170, details: { objectKind: "freshness-monitor", condition: "late or missing delivery", freshness: "define expected cadence", severity: "warn/fail", action: "notify producer and data platform", owner: "" } }),
            node("consumer", "Consumer Guarantees", "contract", "how downstream users can rely on the feed", 900, 210, { width: 320, height: 190, details: { schemaPolicy: "additive fields or reviewed version changes", changePolicy: "versioned changes", producer: "data platform", consumer: "analytics / warehouse", sla: "" } })
          ],
          edges: [
            edge("producer_schema", "producer", "schema", "defines", "contracts"),
            edge("schema_freshness", "schema", "freshness", "checked by", "tests"),
            edge("schema_consumer", "schema", "consumer", "guarantees", "documents")
          ]
        };
      }

      if (kind === "governance") {
        return {
          nodes: [
            node("catalog", "Catalog Coverage", "catalog", "asset discovery, owners, lineage", 90, 150, { width: 330, height: 190, details: { platform: "datahub", objectKind: "catalog", system: "catalog", coverage: "tables, metrics, dashboards", lineage: "table and job lineage", classification: "", accessPolicy: "", owner: "" } }),
            node("policy", "Access Policy", "catalog", "permissions, masking, retention", 500, 120, { width: 330, height: 190, details: { platform: "datahub", objectKind: "policy", policyName: "role-based access", accessPolicy: "least privilege + owner approval", classification: "public/internal/restricted", owner: "" } }),
            node("quality", "Quality + Freshness", "quality", "publish gates and freshness checks", 500, 380, { width: 330, height: 190, details: { objectKind: "freshness-check", checks: "freshness, uniqueness, volume", gate: "warn/fail by criticality", severity: "warn/fail", targetScope: "governed datasets", owner: "" } }),
            node("lineage", "Curated Lineage", "catalog", "business-facing lineage and docs", 900, 250, { width: 320, height: 180, details: { platform: "datahub", objectKind: "lineage", system: "catalog", coverage: "published assets", lineage: "curated lineage", classification: "", owner: "" } })
          ],
          edges: [
            edge("catalog_policy", "catalog", "policy", "governs", "governs"),
            edge("catalog_quality", "catalog", "quality", "covers", "monitors"),
            edge("policy_lineage", "policy", "lineage", "documents", "documents"),
            edge("quality_lineage", "quality", "lineage", "certifies", "tests")
          ]
        };
      }

      if (kind === "warehouse") {
        return {
          nodes: [
            node("area_raw", "Raw", "area", "Source records as loaded.", 60, 80, { width: 360, height: 680, details: { boundaryKind: "warehouse", platform: "snowflake", scope: "schema" } }),
            node("area_dbt", "dbt Project", "area", "dbt owns models, snapshots, tests, and metrics inside this boundary.", 430, 55, { width: 1760, height: 760, details: { boundaryKind: "transformation", platform: "dbt", scope: "project", projectName: "analytics", targetSchema: "analytics", owner: "data-platform" } }),
            node("area_stg", "Staging", "area", "Rename, cast, dedup.", 470, 110, { width: 340, height: 620, details: { boundaryKind: "transformation", platform: "dbt", scope: "layer" } }),
            node("area_int", "Intermediate", "area", "Reusable business logic.", 850, 110, { width: 340, height: 620, details: { boundaryKind: "transformation", platform: "dbt", scope: "layer" } }),
            node("area_dim", "Dimensional Model", "area", "Facts, dimensions, and snapshots.", 1230, 110, { width: 430, height: 620, details: { boundaryKind: "warehouse", platform: "snowflake", scope: "schema" } }),
            node("area_marts", "Metrics + Marts", "area", "Business-facing outputs.", 1700, 110, { width: 430, height: 620, details: { boundaryKind: "semantic", platform: "dbt", scope: "project" } }),
            node("raw_orders", "raw_orders", "table", "append-only source records", 100, 180, { width: 300, height: 230, grain: "one row per source record loaded", primaryKey: "", timestamps: "_ingested_at", tests: "not_null: _ingested_at", columns: "order_id string\npayload variant\n_ingested_at timestamp", details: { layer: "raw", loadPattern: "append" } }),
            node("stg_orders", "stg_orders", "table", "clean latest order state", 500, 180, { width: 290, height: 240, grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id", columns: "order_id string\ncustomer_id string\norder_total number\ncreated_at timestamp\nupdated_at timestamp", details: { platform: "dbt", objectKind: "model", layer: "staging", loadPattern: "incremental", materialization: "incremental", modelLayer: "staging", uniqueKey: "order_id", incrementalStrategy: "merge", watermark: "updated_at" } }),
            node("int_orders", "int_orders_enriched", "table", "reusable order business logic", 880, 250, { width: 290, height: 230, grain: "one row per order", primaryKey: "order_id", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id; relationships: customer_id", columns: "order_id string\ncustomer_id string\norder_total number\norder_status string", details: { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate" } }),
            node("snapshot", "snapshot_customer", "table", "customer history without CDC", 1260, 140, { width: 360, height: 220, grain: "one row per customer version", primaryKey: "customer_id, dbt_valid_from", timestamps: "dbt_valid_from, dbt_valid_to", tests: "not_null: customer_id; not_null: dbt_valid_from", columns: "customer_id string\ncustomer_segment string\ndbt_valid_from timestamp\ndbt_valid_to timestamp", details: { platform: "dbt", objectKind: "snapshot", layer: "snapshot", loadPattern: "snapshot", snapshotName: "snapshot_customer", strategy: "timestamp", uniqueKey: "customer_id", updatedAt: "updated_at", checkCols: "all" } }),
            node("fact", "fct_orders", "table", "order fact", 1260, 390, { width: 360, height: 260, grain: "one row per order", primaryKey: "order_id", foreignKeys: "date_key, customer_key", timestamps: "created_at, updated_at", tests: "not_null: order_id; unique: order_id", columns: "order_id string\ndate_key date\ncustomer_key string\norder_total number", details: { platform: "dbt", objectKind: "model", layer: "fact", loadPattern: "incremental", materialization: "incremental", modelLayer: "mart", uniqueKey: "order_id", incrementalStrategy: "merge" } }),
            node("mart", "mart_daily_sales", "table", "daily sales mart", 1730, 210, { width: 340, height: 230, grain: "one row per day", primaryKey: "date_key", tests: "not_null: date_key; unique: date_key", columns: "date_key date\norder_count number\ngross_revenue number", details: { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart" } }),
            node("metric", "Gross Revenue", "metric", "sum of order revenue", 1730, 500, { width: 320, height: 170, details: { platform: "dbt", objectKind: "metric", definition: "Sum of order_total.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer", filters: "is_cancelled = false" } }),
            node("monitor", "dbt Tests + Freshness", "quality", "freshness, unique, relationships", 520, 540, { width: 290, height: 160, details: { platform: "dbt", objectKind: "test", checks: "freshness, unique, relationships", testKind: "generic + source freshness", gate: "warn or fail by criticality", severity: "warn/fail", targetScope: "dbt Project", targetModel: "stg_orders, int_orders_enriched, fct_orders", action: "investigate load or model", storeFailures: "true" } })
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
            node("tables", "Source Tables", "area", "Operational entities.", 70, 90, { width: 520, height: 560, details: { boundaryKind: "source", scope: "domain" } }),
            node("orders", "Orders", "table", "source order table", 110, 170, { width: 320, height: 220, grain: "one row per order", primaryKey: "order_id", columns: "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp", details: { layer: "source" } }),
            node("products", "Products", "table", "source product table", 110, 430, { width: 320, height: 210, grain: "one row per product", primaryKey: "product_id", columns: "product_id string\nproduct_name string\nupdated_at timestamp", details: { layer: "source" } }),
            node("access", "Access Pattern", "source", "read replica, CDC, file export, API, or queue", 670, 250, { details: { objectKind: "replica", access: "define source access", owner: "", volume: "", freshness: "", schemaDrift: "", sensitivity: "" } }),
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
            node("area_generic", "Generic Tests", "area", "schema and model tests", 80, 90, { width: 460, height: 520, details: { boundaryKind: "quality", platform: "dbt", scope: "project", testKind: "generic" } }),
            node("area_singular", "Singular Tests", "area", "custom SQL assertions", 590, 90, { width: 460, height: 520, details: { boundaryKind: "quality", platform: "dbt", scope: "project", testKind: "singular" } }),
            node("not_null", "not_null / unique", "quality", "primary-key and required-column tests", 120, 190, { width: 300, height: 170, details: { platform: "dbt", objectKind: "test", checks: "not_null, unique", testKind: "generic", targetModel: "selected models", severity: "error", storeFailures: "true", gate: "block critical models" } }),
            node("relationships", "relationships", "quality", "foreign-key relationships", 120, 410, { width: 300, height: 170, details: { platform: "dbt", objectKind: "test", checks: "relationships", testKind: "generic", targetModel: "facts and dimensions", targetColumn: "foreign keys", severity: "error", storeFailures: "true" } }),
            node("freshness", "source freshness", "quality", "source freshness checks", 630, 190, { width: 300, height: 170, details: { platform: "dbt", objectKind: "test", checks: "source freshness", testKind: "source freshness", targetModel: "dbt sources", severity: "warn/fail", storeFailures: "false" } }),
            node("business_rule", "business rule SQL", "quality", "custom SQL assertion", 630, 410, { width: 300, height: 170, details: { platform: "dbt", objectKind: "test", checks: "singular SQL test", testKind: "singular", targetModel: "mart/fact models", severity: "warn", storeFailures: "true" } })
          ],
          edges: []
        };
      }
      if (kind === "semantic") {
        return {
          nodes: [
            node("area_metrics", "Metrics", "area", "business-approved metric definitions", 70, 90, { width: 560, height: 560, details: { boundaryKind: "semantic", platform: "dbt", scope: "project" } }),
            node("area_consumers", "Exposures", "area", "BI, dashboards, notebooks, and downstream consumers", 700, 90, { width: 520, height: 560, details: { boundaryKind: "serving", scope: "workspace" } }),
            node("gross_revenue", "Gross Revenue", "metric", "sum of order revenue", 120, 190, { width: 320, height: 180, details: { platform: "dbt", objectKind: "metric", definition: "Sum of order_total for included orders.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer, product" } }),
            node("order_count", "Order Count", "metric", "count of accepted orders", 120, 420, { width: 320, height: 170, details: { platform: "dbt", objectKind: "metric", definition: "Count of accepted orders.", metricName: "order_count", measure: "order_id", calculationMethod: "count_distinct", timeGrain: "day", dimensions: "date, channel" } }),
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
            node("group_extract", "Extract Task Group", "area", "source-specific extract tasks", 250, 120, { width: 520, height: 460, details: { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "extract", purpose: "read sources and stage records", triggerRule: "all_success" } }),
            node("group_load", "Load Task Group", "area", "load and publish raw tables", 840, 120, { width: 560, height: 460, details: { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "load", purpose: "copy staged records into warehouse raw tables", triggerRule: "all_success" } }),
            node("source", "Source Tables", "source", "tables, API, files, CDC, or replica", 40, 280, { width: 220, height: 120, details: { access: "", owner: "", volume: "", freshness: "" } }),
            node("sensor", "wait_for_source", "orchestrate", "source readiness sensor", 300, 250, { width: 220, height: 150, details: { platform: "airflow", objectKind: "sensor", taskId: "wait_for_source", sensorType: "ExternalTaskSensor", pokeInterval: "300s", timeout: "2h", mode: "reschedule", triggerRule: "all_success" } }),
            node("extract", "extract_source", "orchestrate", "extract with watermark/lookback", 550, 250, { width: 220, height: 160, details: { platform: "airflow", objectKind: "task", taskId: "extract_source", operator: "PythonOperator", taskGroup: "extract", triggerRule: "all_success", retries: "2", pool: "source_extracts", dependsOnPast: "false" } }),
            node("stage", "S3 Landing", "store", "durable staged files", 590, 470, { width: 180, height: 110, details: { platform: "aws", objectKind: "s3-bucket", layer: "raw landing", retention: "", loadPattern: "append files", bucketName: "s3://landing", eventNotifications: "S3 event", encryption: "SSE-KMS" } }),
            node("load", "load_raw_table", "orchestrate", "copy/merge into raw table", 890, 300, { width: 230, height: 160, details: { platform: "airflow", objectKind: "task", taskId: "load_raw_table", operator: "SnowflakeOperator", taskGroup: "load", triggerRule: "all_success", retries: "2", pool: "warehouse_loads", dependsOnPast: "false" } }),
            node("success", "Task Success", "orchestrate", "gate for downstream dbt build", 1170, 320, { width: 190, height: 120, details: { platform: "airflow", objectKind: "task", taskId: "all_extracts_loaded", operator: "EmptyOperator", taskGroup: "load", triggerRule: "all_success" } }),
            node("raw", "Raw Table", "table", "loaded records", 1540, 300, { width: 320, height: 220, grain: "one row per source record loaded", primaryKey: "", columns: "source_pk string\npayload variant\n_ingested_at timestamp", details: { platform: "snowflake", objectKind: "table", layer: "raw", loadPattern: "append or merge", database: "RAW", schema: "PUBLIC", tableName: "RAW_TABLE" } })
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
      state.relationships = normalizeRelationships(overview.relationships || []);
      overview.relationships = state.relationships;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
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
        showToast(message);
        window.setTimeout(() => {
          if (statusEl.textContent === message) statusEl.textContent = "";
        }, 2400);
      }
    }

    function showToast(message) {
      if (!toastEl || !message) return;
      toastEl.textContent = message;
      toastEl.classList.add("visible");
      window.clearTimeout(showToast.timer);
      showToast.timer = window.setTimeout(() => toastEl.classList.remove("visible"), 2200);
    }

    function clearImportErrors() {
      if (!importErrorsEl) return;
      importErrorsEl.hidden = true;
      importErrorsEl.classList.remove("review");
      importErrorsEl.textContent = "";
      document.getElementById("importJson").textContent = "Review Import";
    }

    function showImportErrors(error) {
      if (!importErrorsEl) return;
      pendingImportReview = null;
      const issues = error?.issues;
      importErrorsEl.classList.remove("review");
      const text = issues?.length
        ? (schema.formatImportErrors ? schema.formatImportErrors(issues) : issues.map(item => item.message).join("\n"))
        : String(error?.message || error || "Import validation failed.");
      importErrorsEl.textContent = text;
      importErrorsEl.hidden = !text;
      document.getElementById("importJson").textContent = "Review Import";
    }

    function showImportReview(summary) {
      if (!importErrorsEl) return;
      importErrorsEl.innerHTML = `
        <strong>Validated import: ${escapeHtml(summary.title)}</strong>
        <span>${summary.overviewNodes} overview nodes / ${summary.nodes} total nodes</span>
        <span>${summary.edges} edges</span>
        <span>${summary.relationships} relationships</span>
        <span>${summary.detailBoards} detail boards</span>
        <em>Import will replace the current board. Click Import Reviewed to continue.</em>
      `;
      importErrorsEl.classList.add("review");
      importErrorsEl.hidden = false;
      document.getElementById("importJson").textContent = "Import Reviewed";
    }

    function applyTheme(themeId) {
      const theme = themeOptions.some(item => item.id === themeId) ? themeId : "campus-paper";
      state.ui.theme = theme;
      document.documentElement.dataset.theme = theme;
      const selector = document.getElementById("themeSelect");
      if (selector && selector.value !== theme) selector.value = theme;
      renderCardLegend();
      sizeLabelHalos();
      saveUiState();
    }

    function renderCardLegend() {
      const container = document.getElementById("cardLegend");
      if (!container) return;
      const items = [
        ["source", "var(--rail-source)"],
        ["ingest", "var(--rail-ingest)"],
        ["store", "var(--rail-store)"],
        ["transform", "var(--rail-transform)"],
        ["contract", "var(--rail-contract)"]
      ];
      container.innerHTML = items.map(([type, color]) => `
        <div class="card-legend-item">
          <span class="card-legend-swatch" style="background:${color}"></span>
          <span>${type}</span>
        </div>
      `).join("");
    }

    function renderInterviewTemplates() {
      const container = document.getElementById("interviewTemplates");
      const bundle = window.PIPEFLOW_INTERVIEW_TEMPLATES || {};
      if (!container) return;
      const entries = Object.entries(bundle);
      if (!entries.length) {
        container.innerHTML = '<p class="hint">Interview templates not loaded.</p>';
        return;
      }
      container.innerHTML = entries.map(([id, item]) => `
        <button class="starter-card" data-load-template="${id}">
          <strong>${escapeHtml(item.label)}</strong>
          <span>${escapeHtml(item.hint || "")}</span>
        </button>
      `).join("");
      container.querySelectorAll("[data-load-template]").forEach(button => {
        button.addEventListener("click", () => {
          const template = bundle[button.dataset.loadTemplate];
          if (!template?.board) return;
          importBoardJson(JSON.stringify(template.board));
          setStatus(`Loaded ${template.label} template.`);
        });
      });
    }

    function renderEdgeKindOptions(selected) {
      const groups = [
        ["Movement", edgeKindGroups.movement || []],
        ["Control", edgeKindGroups.control || []],
        ["Semantic", edgeKindGroups.semantic || []]
      ];
      return groups.map(([label, kinds]) => `
        <optgroup label="${label}">
          ${kinds.map(kind => `<option value="${kind}" ${selected === kind ? "selected" : ""}>${kind}</option>`).join("")}
        </optgroup>
      `).join("");
    }

    function inferType(label, index) {
      const text = label.toLowerCase();
      if (/contract|schema policy|producer|consumer contract/.test(text)) return "contract";
      if (/airflow|dag|orchestrat|schedule|sensor|backfill/.test(text)) return "orchestrate";
      if (/catalog|governance|lineage|classification|data dictionary/.test(text)) return "catalog";
      if (/quality gate|test suite|dq|validation|accepted_values/.test(text)) return "quality";
      if (/postgres|api|csv|s3|source|database|processor/.test(text)) return "source";
      if (/airflow|snowpipe|fivetran|connector|extract|load|ingest/.test(text)) return "ingest";
      if (/lambda|spark|flink|glue job|compute|function|worker/.test(text)) return "compute";
      if (/schema|fact|dim_|dimension|columns/.test(text)) return "table";
      if (/metric|rate|revenue|conversion|retention|count/.test(text)) return "metric";
      if (/snowflake|warehouse|lakehouse|iceberg|delta|hudi|raw|silver|gold|bucket/.test(text)) return "store";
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
        return { boundaryKind: "generic", platform: "", scope: "", owner: "", freshness: "", sla: "", status: "" };
      }
      const identity = { platform: "", objectKind: "" };
      if (type === "source") {
        return { ...identity, owner: "", access: "", volume: "", freshness: "", schemaDrift: "", sensitivity: "" };
      }
      if (type === "contract") {
        return { ...identity, owner: "", schemaPolicy: "", changePolicy: "", producer: "", consumer: "", sensitivity: "", sla: "" };
      }
      if (type === "ingest") {
        return { ...identity, schedule: "", retryPolicy: "", replay: "", idempotencyKey: "", failureMode: "" };
      }
      if (type === "orchestrate") {
        return { ...identity, schedule: "", dependencies: "", retryPolicy: "", backfill: "", sla: "", owner: "", criticality: "" };
      }
      if (type === "store") {
        return { ...identity, layer: "", loadPattern: "", partitioning: "", retention: "", freshness: "" };
      }
      if (type === "compute") {
        return { ...identity, runtime: "", trigger: "", schedule: "", retryPolicy: "", owner: "", sla: "", criticality: "" };
      }
      if (type === "transform") {
        return { ...identity, framework: "", buildMode: "", dependencies: "", freshness: "", owner: "" };
      }
      if (type === "quality") {
        return { ...identity, checks: "", gate: "", severity: "", targetScope: "", owner: "", action: "", channel: "" };
      }
      if (type === "table") {
        return { ...identity, owner: "", layer: "", loadPattern: "", freshness: "", partitioning: "", volume: "", sensitivity: "", sla: "" };
      }
      if (type === "metric") {
        return { ...identity, definition: "", numerator: "", denominator: "", dimensions: "", owner: "" };
      }
      if (type === "catalog") {
        return { ...identity, owner: "", system: "", coverage: "", lineage: "", classification: "", retention: "", accessPolicy: "" };
      }
      if (type === "serve") {
        return { ...identity, audience: "", access: "", refreshSla: "", criticality: "", owner: "" };
      }
      if (type === "monitor") {
        return { ...identity, condition: "", severity: "", owner: "", action: "", channel: "" };
      }
      return {};
    }

    function normalizeDetails(type, details = {}) {
      const normalized = { ...defaultDetails(type), ...(details && typeof details === "object" ? details : {}) };
      delete normalized.areaKind;
      delete normalized.subtype;
      if (type !== "area" && typeof normalized.promotedToOverview !== "boolean") normalized.promotedToOverview = false;
      if (type === "area" && !normalized.boundaryKind) normalized.boundaryKind = "generic";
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
        compute: {
          label: "Compute Job",
          notes: "runtime, trigger, retry, and ownership",
          width: 300,
          height: 180,
          details: { runtime: "", trigger: "", schedule: "", retryPolicy: "retry with backoff", owner: "", sla: "", criticality: "" }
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
        subtype: "",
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
      syncDerivedSubtype(node);
      if (type === "table" && !node.columns) node.columns = defaultColumns(label);
      if (type === "area") {
        node.width = extra.width || 320;
        node.height = extra.height || 260;
      }
      state.nodes.push(node);
      state.selectedNodeId = node.id;
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      commitMutation();
      return node;
    }

    function addTemplateNode(type) {
      const template = templateDefaults(type);
      const x = 160 + state.nodes.filter(node => node.type !== "area").length * 24;
      const y = 160 + state.nodes.filter(node => node.type !== "area").length * 18;
      return addNode(template.label, type, template.notes, x, y, {
        width: template.width,
        height: template.height,
        details: template.details
      });
    }

    function specialTemplateDefaults(kind) {
      const templates = {
        "aws-s3": {
          label: "S3 Bucket",
          type: "store",
          notes: "object storage landing or lakehouse files",
          width: 300,
          height: 180,
          details: {
            platform: "aws",
            objectKind: "s3-bucket",
            layer: "landing",
            loadPattern: "append files",
            bucketName: "s3://bucket/path",
            storageClass: "standard",
            eventNotifications: "S3 event to queue or pipe",
            retention: "",
            encryption: "SSE-KMS",
            owner: ""
          }
        },
        "aws-lambda": {
          label: "Lambda Function",
          type: "compute",
          notes: "event-triggered compute",
          width: 300,
          height: 180,
          details: {
            platform: "aws",
            objectKind: "lambda-function",
            functionName: "process_event",
            runtime: "python/node",
            trigger: "S3, EventBridge, SQS, or API",
            timeout: "",
            retryPolicy: "source-defined retries",
            owner: ""
          }
        },
        "iceberg-table": {
          label: "Iceberg Table",
          type: "table",
          notes: "lakehouse table with snapshots and partition spec",
          width: 380,
          height: 300,
          grain: "one row per business entity or event",
          primaryKey: "id",
          timestamps: "created_at, updated_at",
          tests: "not_null: id",
          columns: "id string\ncreated_at timestamp\nupdated_at timestamp",
          details: {
            platform: "iceberg",
            objectKind: "table",
            layer: "silver or gold",
            loadPattern: "merge or append",
            tableName: "catalog.db.table",
            catalog: "Glue, REST, Nessie, or Polaris",
            partitionSpec: "days(event_date)",
            snapshotRetention: "",
            fileFormat: "parquet"
          }
        },
        "snowflake-table": {
          label: "Snowflake Table",
          type: "table",
          notes: "warehouse table or model output",
          width: 380,
          height: 300,
          grain: "one row per ...",
          primaryKey: "id",
          timestamps: "created_at, updated_at",
          tests: "not_null, unique",
          columns: "id string\ncreated_at timestamp\nupdated_at timestamp",
          details: {
            platform: "snowflake",
            objectKind: "table",
            layer: "raw, stg, int, mart",
            database: "ANALYTICS",
            schema: "PUBLIC",
            tableName: "TABLE_NAME",
            clustering: "",
            retention: "",
            owner: ""
          }
        },
        snowpipe: {
          label: "Snowpipe",
          type: "ingest",
          notes: "event-driven file ingestion into Snowflake",
          width: 300,
          height: 180,
          details: {
            platform: "snowflake",
            objectKind: "snowpipe",
            pipeName: "LOAD_RAW_PIPE",
            stage: "@raw_stage",
            fileFormat: "json/csv/parquet",
            autoIngest: "true",
            retryPolicy: "Snowpipe retry + file replay",
            owner: ""
          }
        },
        "dbt-project": {
          label: "dbt Project",
          type: "area",
          notes: "dbt-owned models, tests, snapshots, and metrics",
          width: 880,
          height: 540,
          details: {
            boundaryKind: "transformation",
            platform: "dbt",
            scope: "project",
            projectName: "analytics",
            targetSchema: "analytics",
            owner: "data-platform"
          }
        },
        "dbt-model": {
          label: "stg_orders",
          type: "table",
          notes: "dbt model with materialization and tests",
          width: 380,
          height: 300,
          grain: "one row per order",
          primaryKey: "order_id",
          timestamps: "created_at, updated_at",
          tests: "not_null: order_id; unique: order_id",
          columns: "order_id string\ncustomer_id string\nupdated_at timestamp",
          details: {
            platform: "dbt",
            objectKind: "model",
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
          notes: "dbt snapshot for slowly changing source state",
          width: 380,
          height: 300,
          grain: "one row per source entity version",
          primaryKey: "customer_id, dbt_valid_from",
          timestamps: "dbt_valid_from, dbt_valid_to",
          tests: "not_null: customer_id; not_null: dbt_valid_from",
          columns: "customer_id string\nstatus string\ndbt_valid_from timestamp\ndbt_valid_to timestamp",
          details: {
            platform: "dbt",
            objectKind: "snapshot",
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
          notes: "business-approved dbt metric",
          width: 300,
          height: 190,
          details: {
            platform: "dbt",
            objectKind: "metric",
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
          notes: "metric definitions and downstream exposures",
          width: 460,
          height: 300,
          details: {
            boundaryKind: "semantic",
            platform: "dbt",
            scope: "project",
            owner: "",
            status: "definitions in detail board"
          }
        },
        "dbt-tests": {
          label: "dbt Tests",
          type: "area",
          notes: "test groups and publish gates",
          width: 460,
          height: 300,
          details: {
            boundaryKind: "quality",
            platform: "dbt",
            scope: "project",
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
          type: "orchestrate",
          notes: "DAG schedule, retries, task groups, and downstream gates",
          width: 340,
          height: 210,
          details: {
            platform: "airflow",
            objectKind: "dag",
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
          notes: "related Airflow tasks",
          width: 480,
          height: 300,
          details: {
            boundaryKind: "orchestration",
            platform: "airflow",
            scope: "task-group",
            taskGroupId: "extract_group",
            purpose: "group extract/load tasks",
            triggerRule: "all_success"
          }
        },
        "airflow-task": {
          label: "load_raw_orders",
          type: "orchestrate",
          notes: "Airflow task/operator",
          width: 300,
          height: 190,
          details: {
            platform: "airflow",
            objectKind: "task",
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
          notes: "Airflow sensor for upstream readiness",
          width: 300,
          height: 190,
          details: {
            platform: "airflow",
            objectKind: "sensor",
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
      if (["contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type)) return 260;
      return 184;
    }

    function nodeHeight(node) {
      if (Number.isFinite(node.height)) return node.height;
      if (node.type === "area") return 220;
      if (node.type === "table") return 220;
      if (node.type === "metric") return 110;
      if (["contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type)) return 130;
      return 82;
    }

    function minNodeWidth(node) {
      if (node.type === "area") return 180;
      if (node.type === "table") return 260;
      if (node.type === "metric") return 220;
      if (["contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type)) return 220;
      return 160;
    }

    function minNodeHeight(node) {
      if (node.type === "area") return 140;
      if (node.type === "table") return 180;
      if (node.type === "metric") return 100;
      if (["contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type)) return 110;
      return 82;
    }

    function isResizableNode(node) {
      return ["area", "table", "metric", "contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type);
    }

    function addEdge(from, to, label = "", kind = "flow", options = {}) {
      if (!from || !to || from === to) return null;
      const exists = state.edges.some(edge => edge.from === from && edge.to === to);
      if (exists) return null;
      if (kind && typeof kind === "object") {
        options = kind;
        kind = options.kind || "flow";
      }
      pushHistory("Link");
      persistActiveBoard();
      const inferred = inferSmartEdge(from, to, label, kind);
      const edge = {
        id: uid("edge"),
        from,
        to,
        label: inferred.label,
        kind: inferred.kind,
        labelPriority: normalizeEdgeLabelPriority(options.labelPriority),
        direction: normalizeEdgeDirection(options.direction),
        fromSide: normalizeEdgeSide(options.fromSide),
        toSide: normalizeEdgeSide(options.toSide)
      };
      state.edges.push(edge);
      commitMutation();
      return edge;
    }

    function normalizeEdgeDirection(direction) {
      return edgeDirections.includes(direction) ? direction : "forward";
    }

    function normalizeEdgeSide(side) {
      return edgeSides.includes(side) && side !== "auto" ? side : "";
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
        const fromKey = specificDetailKey(from);
        if (/airflow|dag/.test(fromText) || fromKey.startsWith("airflow.")) return { kind: "runs", label: "" };
        if (/dbt|transform/.test(fromText) || fromKey.startsWith("dbt.")) return { kind: "builds", label: "" };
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
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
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
        const deletedId = state.selectedNodeId;
        if (!state.activeAreaId) {
          delete state.boards[deletedId];
        }
        state.nodes = state.nodes.filter(node => node.id !== deletedId);
        state.edges = state.edges.filter(edge => edge.from !== deletedId && edge.to !== deletedId);
        state.nodes.forEach(node => {
          if (node.parentId === deletedId) node.parentId = "";
        });
        pruneRelationshipsForIds(new Set([deletedId]));
        state.selectedNodeId = null;
      } else if (state.selectedEdgeId) {
        state.edges = state.edges.filter(edge => edge.id !== state.selectedEdgeId);
        state.selectedEdgeId = null;
      }
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      render();
      save();
    }

    function pruneRelationshipsForIds(deletedIds) {
      const prune = relationships => normalizeRelationships(relationships || [])
        .map(relationship => ({
          ...relationship,
          targets: relationship.targets.filter(target => !deletedIds.has(target.nodeId) && !deletedIds.has(target.areaId))
        }))
        .filter(relationship => !deletedIds.has(relationship.from) && relationship.targets.length);
      Object.values(state.boards).forEach(boardData => {
        boardData.relationships = prune(boardData.relationships);
      });
      state.relationships = activeBoard().relationships || [];
    }

    function render() {
      return perfTime("render", () => {
        persistActiveBoard();
        document.getElementById("boardTitle").value = state.title;
        board.style.width = `${boardSize.width}px`;
        board.style.height = `${boardSize.height}px`;
        board.style.transform = `scale(${state.zoom})`;
        edgesSvg.setAttribute("width", boardSize.width);
        edgesSvg.setAttribute("height", boardSize.height);
        edgesSvg.setAttribute("viewBox", `0 0 ${boardSize.width} ${boardSize.height}`);
        renderEmptyState();

        board.querySelectorAll(".node").forEach(el => el.remove());
        renderEdges();
        state.nodes.filter(node => node.type === "area").forEach(renderNode);
        state.nodes.filter(node => node.type !== "area").forEach(renderNode);
        renderEditor();
        renderInspectorContext();
        renderConnectionsPanel();
        syncTabUi();
        if (savedBoardsDirty) renderSavedBoards();
        if (customPatternsDirty) renderCustomPatterns();
        renderChecklist();
        renderNudges();
        updateBreadcrumb();
        updateChromeUi();
        updateUndoUi();
        updateStarterStatus();
        scheduleMinimapRender();
        sizeLabelHalos();
        document.getElementById("linkMode").classList.toggle("primary", state.linkMode);
        document.getElementById("linkMode").textContent = state.linkMode ? "Linking" : "Link Mode";
        document.getElementById("resetView").textContent = `${Math.round(state.zoom * 100)}%`;
      });
    }

    function renderEmptyState() {
      emptyState.style.display = state.nodes.length ? "none" : "grid";
      if (!state.activeAreaId) {
        emptyState.innerHTML = `
          <div>
            <h1>Mock interview whiteboard</h1>
            <p>Add nodes as you talk, export the board, and ask Codex to clean it up or extend it without losing your original design intent.</p>
          </div>
        `;
        return;
      }
      const owner = activeDetailOwner();
      emptyState.innerHTML = `
        <div>
          <h1>${escapeHtml(owner?.label || "Detail board")}</h1>
          <p>Start empty, or add an explicit detail pattern for this object.</p>
          <div class="empty-actions">
            <button data-empty-detail-pattern="warehouse-detail">Warehouse Detail</button>
            <button data-empty-detail-pattern="source-detail">Source Detail</button>
            <button data-empty-detail-pattern="observability-detail">Observability Detail</button>
            <button data-empty-detail-pattern="orchestration-control-plane">Airflow DAG</button>
            <button data-empty-detail-pattern="quality-gate">Quality Gate</button>
          </div>
        </div>
      `;
      emptyState.querySelectorAll("[data-empty-detail-pattern]").forEach(button => {
        button.addEventListener("click", event => {
          event.stopPropagation();
          addPattern(button.dataset.emptyDetailPattern);
        });
      });
    }

    function updateChromeUi() {
      const app = document.getElementById("app");
      app.classList.toggle("left-collapsed", state.ui.leftCollapsed);
      app.classList.toggle("right-collapsed", state.ui.rightCollapsed);
      app.classList.toggle("focus-canvas", state.ui.focusCanvas);
      app.classList.toggle("hide-semantic-edges", !state.ui.showSemanticEdges);
      app.classList.toggle("hide-area-tint", !state.ui.showAreaTint);
      app.classList.toggle("focus-neighborhood", Boolean(state.ui.focusNeighborhood && (state.selectedNodeId || state.selectedEdgeId)));
      app.dataset.density = normalizeDensity(state.ui.density);
      app.dataset.labelDisplay = normalizeLabelDisplay(state.ui.labelDisplay);
      document.getElementById("toggleLeftPanel").textContent = state.ui.leftCollapsed || state.ui.focusCanvas ? "Tools" : "Hide Tools";
      document.getElementById("toggleRightPanel").textContent = state.ui.rightCollapsed || state.ui.focusCanvas ? "Inspector" : "Hide Inspector";
      document.getElementById("focusCanvas").classList.toggle("active", state.ui.focusCanvas);
      document.getElementById("focusCanvas").textContent = state.ui.focusCanvas ? "Exit Focus" : "Focus";
      updateDisplayControls();
      if (shouldUpdateExports()) updateExports();
    }

    function updateDisplayControls() {
      const density = document.getElementById("densitySelect");
      if (density) density.value = normalizeDensity(state.ui.density);
      const labels = document.getElementById("labelDisplaySelect");
      if (labels) labels.value = normalizeLabelDisplay(state.ui.labelDisplay);
      const semantic = document.getElementById("toggleSemanticEdges");
      if (semantic) semantic.classList.toggle("active", state.ui.showSemanticEdges);
      const areas = document.getElementById("toggleAreaTint");
      if (areas) areas.classList.toggle("active", state.ui.showAreaTint);
      const focus = document.getElementById("toggleFocusNeighborhood");
      if (focus) focus.classList.toggle("active", state.ui.focusNeighborhood);
    }

    function shouldUpdateExports() {
      return state.ui.inspectorTab === "export" && !state.ui.rightCollapsed && !state.ui.focusCanvas;
    }

    function updateStarterStatus() {
      const el = document.getElementById("starterStatus");
      if (!el) return;
      const bundle = window.WHITEBOARD_STARTERS || starterBoards || {};
      const count = Object.keys(bundle).length;
      if (isPortableMode() && !count) {
        el.textContent = "Portable board loaded. Starter samples were omitted from this export.";
        return;
      }
      el.textContent = count ? `${count} starter boards loaded.` : "Starter boards not loaded. Refresh this file if sample buttons do nothing.";
    }

    function updateBreadcrumb() {
      const owner = activeDetailOwner();
      const scopeLabel = owner ? `Pipeline Overview / ${owner.label}` : (state.title || "Pipeline Overview");
      document.getElementById("activeScopeLabel").textContent = scopeLabel;
      document.getElementById("goOverview").disabled = !state.activeAreaId;
      const minimapLabel = document.getElementById("minimapBoardLabel");
      if (minimapLabel) minimapLabel.textContent = owner ? owner.label : "Overview";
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

    function activeDetailOwner() {
      return state.activeAreaId ? overviewNode(state.activeAreaId) : null;
    }

    function activeArea() {
      return activeDetailOwner();
    }

    function activeAreaKind() {
      const owner = activeDetailOwner();
      return owner ? detailTemplateKind(owner) : "generic";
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
      if ((types.has("quality") || types.has("catalog") || types.has("contract")) && !isFullDocsDensity()) nudges.push("Governance cards are present. Use Full Docs density when you want the richer fields to carry the documentation story.");
      state.nodes
        .filter(node => node.type === "table" && !node.grain)
        .slice(0, 3)
        .forEach(node => nudges.push(`Table ${node.label} has no grain. Add one row per ... before finalizing.`));
      state.nodes
        .filter(node => node.type === "source" && !node.notes)
        .slice(0, 2)
        .forEach(node => nudges.push(`Source ${node.label} has no access notes. Add API, CDC, file export, read replica, or queue.`));
      state.nodes
        .filter(node => node.type === "area" && (!node.details?.boundaryKind || node.details.boundaryKind === "generic"))
        .slice(0, 2)
        .forEach(node => nudges.push(`Area ${node.label} has a generic boundary kind. Set source, ingestion, warehouse, serving, or observability for better drilldown nudges.`));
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
      } else if (kind === "contract") {
        if (!nodes.some(node => node.type === "contract")) nudges.push("Contract detail has no contract cards for producer or consumer obligations.");
        if (!tables.length) nudges.push("Contract detail has no schema/table card. Add required keys, watermarks, and fields.");
        if (!nodes.some(node => node.type === "monitor" || node.type === "quality")) nudges.push("Contract detail has no freshness or validation policy.");
      } else if (kind === "governance") {
        if (!nodes.some(node => node.type === "catalog")) nudges.push("Governance detail has no catalog/policy cards.");
        if (!nodes.some(node => node.type === "quality" || node.type === "monitor")) nudges.push("Governance detail has no quality, freshness, or certification coverage.");
        nodes.filter(node => node.type === "catalog" && !node.details?.accessPolicy).slice(0, 3).forEach(node => nudges.push(`${node.label} needs access policy notes.`));
        nodes.filter(node => node.type === "catalog" && !node.details?.lineage).slice(0, 3).forEach(node => nudges.push(`${node.label} needs lineage coverage notes.`));
      } else {
        if (!nodes.some(node => node.type === "table" || node.type === "source" || node.type === "serve")) nudges.push("Detail board is sparse. Add the internal entities this object owns or summarizes.");
      }

      return nudges;
    }

    function areaZoneClass(node) {
      const details = normalizeDetails(node.type || "area", node.details);
      const hint = `${details.boundaryKind || ""} ${details.layer || ""} ${details.scope || ""}`.toLowerCase();
      if (/gov|contract|quality|catalog|policy|govern/.test(hint)) return "zone-gov";
      if (/mart|gold|semantic|serve|silver|analytics/.test(hint)) return "zone-mart";
      return "zone-raw";
    }

    function parentAreaForNode(node) {
      if (node.parentId) {
        const parent = state.nodes.find(item => item.id === node.parentId);
        if (parent?.type === "area") return parent;
      }
      return state.nodes.find(area => {
        if (area.type !== "area" || area.id === node.id) return false;
        const centerX = node.x + nodeWidth(node) / 2;
        const centerY = node.y + nodeHeight(node) / 2;
        return centerX >= area.x && centerX <= area.x + nodeWidth(area) && centerY >= area.y && centerY <= area.y + nodeHeight(area);
      }) || null;
    }

    function selectedNeighborhood() {
      const nodes = new Set();
      const edges = new Set();
      const addNodeWithAreas = nodeId => {
        const node = state.nodes.find(item => item.id === nodeId);
        if (!node) return;
        nodes.add(node.id);
        if (node.parentId) nodes.add(node.parentId);
        if (node.type !== "area") {
          const parent = parentAreaForNode(node);
          if (parent) nodes.add(parent.id);
        }
      };

      if (state.selectedEdgeId) {
        const edge = state.edges.find(item => item.id === state.selectedEdgeId);
        if (edge) {
          edges.add(edge.id);
          addNodeWithAreas(edge.from);
          addNodeWithAreas(edge.to);
        }
      }

      if (state.selectedNodeId) {
        addNodeWithAreas(state.selectedNodeId);
        state.edges.forEach(edge => {
          if (edge.from !== state.selectedNodeId && edge.to !== state.selectedNodeId) return;
          edges.add(edge.id);
          addNodeWithAreas(edge.from);
          addNodeWithAreas(edge.to);
        });
      }

      return { nodes, edges };
    }

    function nodeClassList(node) {
      const type = node.type || "store";
      const classes = ["node", type];
      const neighborhood = selectedNeighborhood();
      if (node.id === state.selectedNodeId) classes.push("selected");
      classes.push(neighborhood.nodes.has(node.id) ? "is-related" : "is-unrelated");
      if (type === "area") {
        classes.push(areaZoneClass(node));
        return classes.join(" ");
      }
      const parent = parentAreaForNode(node);
      if (parent) classes.push("in-group", areaZoneClass(parent));
      return classes.join(" ");
    }

    function shortKindLabel(node) {
      const type = node.type || "store";
      if (type === "orchestrate") return "dag";
      return type;
    }

    function areaDescText(area) {
      if (area.notes) return escapeHtml(area.notes);
      const stats = areaStats(area.id);
      if (!stats.nodes && !stats.edges) return "Double-click to open detail board";
      const parts = [`${stats.nodes} nodes`, `${stats.edges} links`];
      if (stats.tables) parts.push(`${stats.tables} tables`);
      return escapeHtml(parts.join(" · "));
    }

    function renderNode(node) {
      const el = document.createElement("div");
      el.className = nodeClassList(node);
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.style.width = `${nodeWidth(node)}px`;
      if (isResizableNode(node)) el.style.height = `${nodeHeight(node)}px`;
      el.dataset.id = node.id;

      if (node.type === "area") {
        const details = normalizeDetails("area", node.details);
        const scopeLabel = optionLabel(details.boundaryKind || "generic");
        el.innerHTML = `
          <div class="area-label">${escapeHtml(node.label)} <span>${escapeHtml(scopeLabel)}</span></div>
          <div class="area-desc">${areaDescText(node)}</div>
          <div class="resize-handle" title="Resize"></div>
        `;
        board.appendChild(el);
        return;
      }

      const body = node.type === "table" ? renderSchemaBody(node) : renderNodeBody(node);
      el.innerHTML = `
        <div class="node-head">
          <div class="node-title">${escapeHtml(node.label)}</div>
          <div class="node-type">${escapeHtml(shortKindLabel(node))}</div>
        </div>
        <div class="node-body">${body}</div>
        <div class="connect-handle" title="Drag to connect"></div>
        ${isResizableNode(node) ? '<div class="resize-handle" title="Resize"></div>' : ""}
      `;
      board.appendChild(el);
    }

    function nodeKindLabel(node) {
      const type = node.type || "store";
      const details = normalizeDetails(type, node.details);
      if (type === "area") {
        return [optionLabel(details.boundaryKind || "generic"), details.platform ? optionLabel(details.platform) : "", details.scope ? optionLabel(details.scope) : ""]
          .filter(Boolean)
          .join(" / ");
      }
      return [optionLabel(type), details.platform ? optionLabel(details.platform) : "", details.objectKind ? optionLabel(details.objectKind) : ""]
        .filter(Boolean)
        .join(" / ");
    }

    function renderNodeBody(node) {
      const summary = node.notes ? `<div class="node-summary">${escapeHtml(node.notes)}</div>` : "";
      if (node.type === "area" && !state.activeAreaId) {
        return `${summary}${renderAreaRollup(node)}`;
      }
      const detailRollup = shouldShowDetailRollup(node) ? renderDetailRollup(node) : "";
      return `${summary}${renderBadges(node)}${renderDetails(node)}${renderSpecialBody(node)}${detailRollup}`;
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

    function shouldShowDetailRollup(node) {
      if (state.activeAreaId || node.type === "area" || !isDetailCapableNode(node)) return false;
      if (node.type === "table" && !state.boards[node.id]) return false;
      const stats = areaStats(node.id);
      return Boolean(stats.nodes || stats.edges || node.id === state.selectedNodeId);
    }

    function renderDetailRollup(node) {
      const stats = areaStats(node.id);
      if (!stats.nodes && !stats.edges) {
        return '<div class="detail-rollup"><span>detail board</span><span>dbl-click open</span></div>';
      }
      return `
        <div class="detail-rollup">
          <span>${stats.nodes} nodes</span>
          <span>${stats.edges} links</span>
          ${stats.tables ? `<span>${stats.tables} tables</span>` : ""}
          ${stats.metrics ? `<span>${stats.metrics} metrics</span>` : ""}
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
      const area = overview.nodes.find(node => node.id === areaId);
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
        syncDerivedSubtype(summaryNode);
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
        if (node.parentId === area.id) return true;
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
      const detailRollup = shouldShowDetailRollup(node) ? renderDetailRollup(node) : "";
      return `${notes}${renderBadges(node)}${metaList}${renderDetails(node)}${columnList}${detailRollup}`;
    }

    function renderBadges(node) {
      const details = normalizeDetails(node.type, node.details);
      const candidates = [
        ["platform", details.platform],
        [node.type === "area" ? "scope" : "kind", node.type === "area" ? details.scope : details.objectKind],
        ["boundary", details.boundaryKind],
        ["layer", details.layer],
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
        .slice(0, isFullDocsDensity() ? 6 : 3);
      if (!candidates.length) return "";
      return `<div class="node-badges">${candidates.map(([label, value]) => {
        const chip = badgeChipClass(label, value);
        const compact = label === "platform" || label === "layer";
        const inner = compact
          ? `<em>${escapeHtml(value)}</em>`
          : `<strong>${escapeHtml(label)}</strong>${escapeHtml(value)}`;
        return `<span class="badge ${chip}">${inner}</span>`;
      }).join("")}</div>`;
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

    function badgeChipClass(label, value) {
      const text = `${label} ${value}`.toLowerCase();
      const classes = [badgeClass(label, value), "c-chip"];
      if (label === "layer" || label === "platform") classes.push("is-layer");
      if (/mart|gold|semantic|serve|store|sage|silver/.test(text)) classes.push("is-sage");
      return classes.join(" ");
    }

    function renderSpecialBody(node) {
      const details = normalizeDetails(node.type, node.details);
      const key = specificDetailKey(node);
      if (key === "dbt.model" && (details.materialization || details.uniqueKey || details.watermark)) {
        return `<div class="mini-fact"><strong>mat</strong><span>${escapeHtml(details.materialization || "model")}</span><strong>key</strong><span>${escapeHtml(details.uniqueKey || node.primaryKey || "define")}</span></div>`;
      }
      if (key === "dbt.snapshot" && (details.strategy || details.updatedAt || details.checkCols)) {
        return `<div class="mini-fact"><strong>strategy</strong><span>${escapeHtml(details.strategy || "snapshot")}</span><strong>key</strong><span>${escapeHtml(details.uniqueKey || node.primaryKey || "define")}</span></div>`;
      }
      if (key === "dbt.test" && (details.testKind || details.targetModel || details.severity)) {
        return `<div class="mini-fact"><strong>tests</strong><span>${escapeHtml(details.testKind || details.checks || "dbt tests")}</span><strong>target</strong><span>${escapeHtml(details.targetModel || details.targetScope || "selected models")}</span></div>`;
      }
      if (key === "dbt.metric" && (details.metricName || details.measure || details.timeGrain)) {
        return `<div class="mini-fact"><strong>measure</strong><span>${escapeHtml(details.measure || details.numerator || "define")}</span><strong>grain</strong><span>${escapeHtml(details.timeGrain || "define")}</span></div>`;
      }
      if (key === "airflow.dag" && (details.dagId || details.schedule || details.maxActiveRuns)) {
        return `<div class="mini-fact"><strong>dag</strong><span>${escapeHtml(details.dagId || node.label)}</span><strong>schedule</strong><span>${escapeHtml(details.schedule || "define")}</span></div>`;
      }
      if ((key === "airflow.task" || key === "airflow.sensor") && (details.taskId || details.operator || details.sensorType)) {
        return `<div class="mini-fact"><strong>task</strong><span>${escapeHtml(details.taskId || node.label)}</span><strong>operator</strong><span>${escapeHtml(details.operator || details.sensorType || "define")}</span></div>`;
      }
      if ((key === "aws.s3" || key === "s3.bucket") && (details.bucketName || details.eventNotifications || details.retention)) {
        return `<div class="mini-fact"><strong>bucket</strong><span>${escapeHtml(details.bucketName || node.label)}</span><strong>events</strong><span>${escapeHtml(details.eventNotifications || "define")}</span></div>`;
      }
      if (key === "aws.lambda" && (details.functionName || details.runtime || details.trigger)) {
        return `<div class="mini-fact"><strong>fn</strong><span>${escapeHtml(details.functionName || node.label)}</span><strong>trigger</strong><span>${escapeHtml(details.trigger || "define")}</span></div>`;
      }
      if ((key.startsWith("lakehouse.") || key === "iceberg.table" || key === "delta-lake.table" || key === "hudi.table") && (details.tableName || details.catalog || details.partitionSpec)) {
        return `<div class="mini-fact"><strong>table</strong><span>${escapeHtml(details.tableName || node.label)}</span><strong>catalog</strong><span>${escapeHtml(details.catalog || "define")}</span></div>`;
      }
      if (key.startsWith("snowflake.") && (details.database || details.schema || details.pipeName || details.taskName || details.tableName)) {
        return `<div class="mini-fact"><strong>sf</strong><span>${escapeHtml(details.tableName || details.pipeName || details.taskName || details.database || node.label)}</span><strong>schema</strong><span>${escapeHtml(details.schema || details.stage || details.warehouse || "define")}</span></div>`;
      }
      if (node.type === "compute" && (details.runtime || details.trigger || details.schedule)) {
        return `<div class="mini-fact"><strong>runtime</strong><span>${escapeHtml(details.runtime || "define")}</span><strong>trigger</strong><span>${escapeHtml(details.trigger || details.schedule || "define")}</span></div>`;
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
        .slice(0, isFullDocsDensity() ? 8 : 5)
        .map(([key, label]) => `<div class="meta-row"><span>${escapeHtml(shortLabel(label))}</span><span>${escapeHtml(details[key])}</span></div>`)
        .join("");
      return rows ? `<div class="doc-meta">${rows}</div>` : "";
    }

    function detailFieldsForNode(node) {
      const seen = new Set();
      return [...(detailFields[node.type] || []), ...(classificationDetailFields[specificDetailKey(node)] || [])]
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

    function optionLabel(value) {
      if (!value) return "generic";
      const overrides = {
        aws: "AWS",
        gcp: "GCP",
        dbt: "dbt",
        api: "API",
        sla: "SLA",
        kpi: "KPI",
        rds: "RDS",
        adls: "ADLS",
        sqs: "SQS",
        vpc: "VPC"
      };
      return String(value)
        .split("-")
        .map(part => overrides[part] || part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
    }

    function selectOptions(options, selected, emptyLabel = "generic") {
      const values = [...new Set(options)];
      const effective = values.includes(selected) ? selected : "";
      return values.map(value => `<option value="${value}" ${effective === value ? "selected" : ""}>${value ? optionLabel(value) : emptyLabel}</option>`).join("");
    }

    function objectKindOptionsForNode(node) {
      if (node.type === "area") return areaScopeOptions;
      const platform = node.details?.platform || "";
      const platformKinds = objectKindOptionsByPlatform[platform] || [];
      const roleKinds = objectKindOptionsByRole[node.type] || [""];
      return ["", ...platformKinds, ...roleKinds];
    }

    function classificationKey(node) {
      const platform = node.details?.platform || "";
      const objectKind = node.type === "area" ? node.details?.scope || "" : node.details?.objectKind || "";
      return platform && objectKind ? `${platform}.${objectKind}` : "";
    }

    function specificDetailKey(node) {
      const aliases = {
        "aws.s3-bucket": "aws.s3",
        "aws.lambda-function": "aws.lambda",
        "aws.glue-job": "aws.glue",
        "aws.athena-workgroup": "aws.athena",
        "aws.kinesis-stream": "aws.kinesis",
        "aws.sqs-queue": "aws.sqs",
        "aws.eventbridge-bus": "aws.eventbridge",
        "aws.rds-database": "aws.rds",
        "aws.redshift-cluster": "aws.redshift",
        "s3.bucket": "aws.s3",
        "glue.job": "aws.glue",
        "athena.workgroup": "aws.athena",
        "airflow.task-group": "airflow.task_group",
        "iceberg.table": "lakehouse.iceberg",
        "delta-lake.table": "lakehouse.delta",
        "hudi.table": "lakehouse.hudi",
        "datahub.dataset": "catalog.datahub",
        "datahub.catalog": "catalog.datahub",
        "openmetadata.dataset": "catalog.openmetadata",
        "openmetadata.catalog": "catalog.openmetadata",
        "glue.catalog": "catalog.glue",
        "unity-catalog.catalog": "catalog.unity"
      };
      const key = classificationKey(node);
      return aliases[key] || key;
    }

    function syncDerivedSubtype(node) {
      node.subtype = classificationKey(node);
      node.details = normalizeDetails(node.type, node.details);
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

    const EDGE_STUB = 14;

    function isSemanticEdgeKind(kind) {
      return edgeKindGroups.semantic.includes(kind) || edgeKindGroups.control.includes(kind);
    }

    function exitStub(start, fromSide, distance = EDGE_STUB) {
      if (fromSide === "left") return { x: start.x - distance, y: start.y };
      if (fromSide === "right") return { x: start.x + distance, y: start.y };
      if (fromSide === "top") return { x: start.x, y: start.y - distance };
      if (fromSide === "bottom") return { x: start.x, y: start.y + distance };
      return { x: start.x, y: start.y };
    }

    function entryStub(end, toSide, distance = EDGE_STUB) {
      if (toSide === "left") return { x: end.x - distance, y: end.y };
      if (toSide === "right") return { x: end.x + distance, y: end.y };
      if (toSide === "top") return { x: end.x, y: end.y - distance };
      if (toSide === "bottom") return { x: end.x, y: end.y + distance };
      return { x: end.x, y: end.y };
    }

    function movementRoutePoints(start, end, fromSide, toSide) {
      const out = exitStub(start, fromSide);
      const inStub = entryStub(end, toSide);
      if ((fromSide === "right" && toSide === "left") || (fromSide === "left" && toSide === "right")) {
        const busY = Math.min(out.y, inStub.y) - 20;
        return [start, out, { x: out.x, y: busY }, { x: inStub.x, y: busY }, inStub, end];
      }
      if ((fromSide === "bottom" && toSide === "top") || (fromSide === "top" && toSide === "bottom")) {
        const busX = (out.x + inStub.x) / 2;
        return [start, out, { x: busX, y: out.y }, { x: busX, y: inStub.y }, inStub, end];
      }
      if (fromSide === "right" || fromSide === "left") {
        return [start, out, { x: inStub.x, y: out.y }, inStub, end];
      }
      return [start, out, { x: out.x, y: inStub.y }, inStub, end];
    }

    function semanticRoutePoints(start, end, fromSide, toSide) {
      const laneOffset = 48;
      const out = exitStub(start, fromSide);
      const inStub = entryStub(end, toSide);
      if (fromSide === "bottom") {
        const laneY = start.y + laneOffset;
        return [start, out, { x: out.x, y: laneY }, { x: inStub.x, y: laneY }, inStub, end];
      }
      if (fromSide === "top") {
        const laneY = start.y - laneOffset;
        return [start, out, { x: out.x, y: laneY }, { x: inStub.x, y: laneY }, inStub, end];
      }
      const laneY = out.y + laneOffset;
      return [start, out, { x: out.x, y: laneY }, { x: inStub.x, y: laneY }, inStub, end];
    }

    function orthogonalSegments(points) {
      const segments = [];
      let cursor = points[0];
      for (let i = 1; i < points.length; i += 1) {
        const next = points[i];
        if (cursor.x === next.x && cursor.y === next.y) continue;
        const horizontal = cursor.y === next.y;
        const d = horizontal
          ? `M ${cursor.x} ${cursor.y} H ${next.x}`
          : `M ${cursor.x} ${cursor.y} V ${next.y}`;
        segments.push({
          d,
          horizontal,
          x1: Math.min(cursor.x, next.x),
          x2: Math.max(cursor.x, next.x),
          y: horizontal ? cursor.y : null,
          from: { x: cursor.x, y: cursor.y },
          to: { x: next.x, y: next.y }
        });
        cursor = next;
      }
      return segments;
    }

    function splitHorizontalSegment(segment, labelX, gapWidth) {
      if (!segment.horizontal) return [segment];
      const halfGap = gapWidth / 2;
      const gapStart = labelX - halfGap;
      const gapEnd = labelX + halfGap;
      const parts = [];
      if (gapStart > segment.x1 + 4) {
        parts.push({
          ...segment,
          d: `M ${segment.x1} ${segment.y} H ${gapStart}`,
          x2: gapStart
        });
      }
      if (gapEnd < segment.x2 - 4) {
        parts.push({
          ...segment,
          d: `M ${gapEnd} ${segment.y} H ${segment.x2}`,
          x1: gapEnd
        });
      }
      return parts.length ? parts : [segment];
    }

    function edgeRoute(from, to, edge) {
      const sides = autoAnchorSides(from, to);
      const fromSide = normalizeEdgeSide(edge.fromSide) || sides.from;
      const toSide = normalizeEdgeSide(edge.toSide) || sides.to;
      const start = anchorPoint(from, fromSide);
      const end = anchorPoint(to, toSide);
      const kind = edgeKinds.includes(edge.kind) ? edge.kind : "flow";
      const semantic = isSemanticEdgeKind(kind);
      const points = semantic
        ? semanticRoutePoints(start, end, fromSide, toSide)
        : movementRoutePoints(start, end, fromSide, toSide);
      const segments = orthogonalSegments(points);
      const horizontals = segments.filter(segment => segment.horizontal);
      const labelSegment = horizontals.sort((a, b) => (b.x2 - b.x1) - (a.x2 - a.x1))[0]
        || segments[Math.floor(segments.length / 2)]
        || null;
      const labelX = labelSegment ? (labelSegment.from.x + labelSegment.to.x) / 2 : (start.x + end.x) / 2;
      const labelY = labelSegment
        ? (labelSegment.horizontal ? labelSegment.y - 6 : (labelSegment.from.y + labelSegment.to.y) / 2)
        : (start.y + end.y) / 2 - 6;
      return {
        segments,
        labelSegment,
        labelX,
        labelY,
        end,
        start,
        semantic,
        lastSegment: segments[segments.length - 1] || null
      };
    }

    function unitVectorForSegment(segment, reverse = false) {
      if (!segment) return { x: reverse ? -1 : 1, y: 0 };
      const dx = reverse ? segment.from.x - segment.to.x : segment.to.x - segment.from.x;
      const dy = reverse ? segment.from.y - segment.to.y : segment.to.y - segment.from.y;
      const length = Math.hypot(dx, dy);
      if (!length) return { x: reverse ? -1 : 1, y: 0 };
      return { x: dx / length, y: dy / length };
    }

    function appendDirectionChevron(svg, point, vector, className, edgeId) {
      const angle = Math.atan2(vector.y, vector.x) * (180 / Math.PI);
      const transform = `translate(${point.x}, ${point.y}) rotate(${angle})`;
      const d = "M -4 -5 L 4 0 L -4 5";
      const halo = document.createElementNS("http://www.w3.org/2000/svg", "path");
      halo.setAttribute("d", d);
      halo.setAttribute("class", `e-dir-marker-halo${className.replace("e-dir-marker", "")}`);
      halo.setAttribute("transform", transform);
      svg.appendChild(halo);

      const marker = document.createElementNS("http://www.w3.org/2000/svg", "path");
      marker.setAttribute("d", d);
      marker.setAttribute("class", className);
      marker.setAttribute("transform", transform);
      marker.dataset.edgeId = edgeId;
      marker.style.pointerEvents = "stroke";
      svg.appendChild(marker);
    }

    function appendEdgeDirectionMarkers(svg, route, label, direction, isSemantic, stateClass, edgeId) {
      if (direction === "none") return;
      const segment = route.labelSegment || route.lastSegment || route.segments[0] || null;
      const markerClass = `e-dir-marker${isSemantic ? " e-dir-marker-meta" : ""}${stateClass}`;
      const forward = unitVectorForSegment(segment);
      const halfLabel = label ? labelWidth(label, isSemantic) / 2 : 0;
      const offset = halfLabel + (label ? 13 : direction === "both" ? 12 : 0);
      const markerPoint = vector => ({
        x: route.labelX + vector.x * offset,
        y: route.labelY + vector.y * offset
      });

      if (direction === "both") {
        const backward = unitVectorForSegment(segment, true);
        appendDirectionChevron(svg, markerPoint(backward), backward, markerClass, edgeId);
      }
      appendDirectionChevron(svg, markerPoint(forward), forward, markerClass, edgeId);
    }

    function visibleEdgeLabel(edge, selected = false) {
      const label = String(edge.label || "").trim();
      if (!label) return "";
      if (selected) return label;
      const priority = normalizeEdgeLabelPriority(edge.labelPriority);
      const mode = normalizeLabelDisplay(state.ui.labelDisplay);
      if (priority === "none") return "";
      if (mode === "hidden" || mode === "selected") return "";
      if (mode === "important" && priority !== "important") return "";
      if (state.ui.density === "presentation" && priority !== "important") return "";
      if (state.ui.density === "balanced" && mode !== "all" && priority !== "important") return "";
      return label;
    }

    function labelWidth(label, isMeta = false) {
      const key = `${isMeta ? "meta" : "flow"}:${label}`;
      const cached = labelMeasureCache.get(key);
      if (cached) return cached;
      const width = Math.max(label.length * (isMeta ? 6.2 : 6.5) + 22, isMeta ? 44 : 36);
      labelMeasureCache.set(key, width);
      return width;
    }

    function sizeLabelHalos(root = edgesSvg) {
      root.querySelectorAll(".e-lbl-wrap").forEach(wrap => {
        const isMeta = wrap.getAttribute("data-lbl") === "meta";
        const PAD_X = isMeta ? 11 : 9;
        const HEIGHT = isMeta ? 22 : 18;
        const text = wrap.querySelector("text");
        const halo = wrap.querySelector(".e-lbl-halo");
        if (!text || !halo) return;
        const cacheKey = `${isMeta ? "meta" : "flow"}:${text.textContent || ""}`;
        let width = labelMeasureCache.get(cacheKey) || HEIGHT + PAD_X * 2;
        try {
          const bbox = text.getBBox();
          width = Math.max(Math.ceil(bbox.width) + PAD_X * 2, HEIGHT + 4);
          labelMeasureCache.set(cacheKey, width);
        } catch {
          const fallback = parseFloat(wrap.getAttribute("data-w"));
          if (!Number.isNaN(fallback)) width = fallback;
        }
        const height = HEIGHT;
        const rx = height / 2;
        halo.setAttribute("x", String(-(width / 2)));
        halo.setAttribute("y", String(-(height / 2)));
        halo.setAttribute("width", String(width));
        halo.setAttribute("height", String(height));
        halo.setAttribute("rx", String(rx));
        halo.setAttribute("ry", String(rx));
      });
    }

    function appendEdgePath(svg, piece, className, edgeId) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", piece.d);
      path.setAttribute("class", className);
      path.dataset.edgeId = edgeId;
      path.style.pointerEvents = "stroke";
      svg.appendChild(path);
    }

    function renderEdges() {
      return perfTime("renderEdges", () => {
        edgesSvg.innerHTML = "";
        const selectedEdge = state.edges.find(item => item.id === state.selectedEdgeId);
        const selectedSemantic = selectedEdge && isSemanticEdgeKind(selectedEdge.kind || "flow");
        const neighborhood = selectedNeighborhood();
        edgesSvg.classList.toggle("has-sel", Boolean(state.selectedEdgeId));
        edgesSvg.classList.toggle("has-sel-semantic", Boolean(selectedSemantic));
        const nodeById = new Map(state.nodes.map(node => [node.id, node]));

        state.edges.forEach(edge => {
        const from = nodeById.get(edge.from);
        const to = nodeById.get(edge.to);
        if (!from || !to) return;

        const kind = edgeKinds.includes(edge.kind) ? edge.kind : "flow";
        const direction = normalizeEdgeDirection(edge.direction);
        const selected = edge.id === state.selectedEdgeId;
        const preview = edge.id === state.previewEdgeId && !selected;
        const related = neighborhood.edges.has(edge.id);
        const displayLabel = visibleEdgeLabel(edge, selected);
        const route = edgeRoute(from, to, edge);
        const pathClass = route.semantic ? "e-ortho-meta" : "e-ortho";
        const stateClass = `${selected ? " is-sel" : ""}${preview ? " is-preview" : ""}${related ? " is-related" : " is-unrelated"}`;
        const gapWidth = displayLabel ? labelWidth(displayLabel, route.semantic) : 0;
        const segmentPieces = [];

        route.segments.forEach(segment => {
          const pieces = displayLabel && segment === route.labelSegment
            ? splitHorizontalSegment(segment, route.labelX, gapWidth)
            : [segment];
          pieces.forEach(piece => segmentPieces.push(piece));
        });

        if (selected && route.semantic) {
          segmentPieces.forEach(piece => {
            appendEdgePath(edgesSvg, piece, "e-trace-glow-outer", edge.id);
            appendEdgePath(edgesSvg, piece, "e-trace-glow", edge.id);
          });
        }

        segmentPieces.forEach(piece => {
          appendEdgePath(edgesSvg, piece, `${pathClass}${stateClass}`, edge.id);
        });

        if (displayLabel) {
          const wrap = document.createElementNS("http://www.w3.org/2000/svg", "g");
          wrap.setAttribute("class", `e-lbl-wrap${stateClass}`);
          wrap.setAttribute("data-lbl", route.semantic ? "meta" : "flow");
          wrap.setAttribute("data-priority", normalizeEdgeLabelPriority(edge.labelPriority));
          wrap.setAttribute("transform", `translate(${route.labelX}, ${route.labelY})`);
          const halo = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          halo.setAttribute("class", "e-lbl-halo");
          const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
          text.setAttribute("class", `e-lbl ${route.semantic ? "e-lbl-meta" : "e-lbl-flow"}`);
          text.textContent = displayLabel;
          wrap.appendChild(halo);
          wrap.appendChild(text);
          edgesSvg.appendChild(wrap);
        }

        appendEdgeDirectionMarkers(edgesSvg, route, displayLabel, direction, route.semantic, stateClass, edge.id);
      });
        sizeLabelHalos();
      });
    }

    function autoAnchorSides(from, to) {
      const fromBounds = nodeBounds(from);
      const toBounds = nodeBounds(to);
      const dx = toBounds.cx - fromBounds.cx;
      const dy = toBounds.cy - fromBounds.cy;
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx >= 0 ? { from: "right", to: "left" } : { from: "left", to: "right" };
      }
      return dy >= 0 ? { from: "bottom", to: "top" } : { from: "top", to: "bottom" };
    }

    function nodeBounds(node) {
      const key = `${node.id}:${node.x}:${node.y}:${nodeWidth(node)}:${nodeHeight(node)}`;
      const cached = nodeBoundsCache.get(key);
      if (cached) return cached;
      const width = nodeWidth(node);
      const height = nodeHeight(node);
      const bounds = {
        left: node.x,
        right: node.x + width,
        top: node.y,
        bottom: node.y + height,
        cx: node.x + width / 2,
        cy: node.y + height / 2
      };
      nodeBoundsCache.set(key, bounds);
      if (nodeBoundsCache.size > 2000) nodeBoundsCache.clear();
      return bounds;
    }

    function anchorPoint(node, side) {
      const bounds = nodeBounds(node);
      if (side === "left") return { x: bounds.left, y: bounds.cy };
      if (side === "right") return { x: bounds.right, y: bounds.cy };
      if (side === "top") return { x: bounds.cx, y: bounds.top };
      if (side === "bottom") return { x: bounds.cx, y: bounds.bottom };
      return { x: bounds.cx, y: bounds.cy };
    }

    function scheduleEdgesRender() {
      if (edgeFrame) return;
      edgeFrame = window.requestAnimationFrame(() => {
        edgeFrame = null;
        renderEdges();
        sizeLabelHalos();
        scheduleMinimapRender();
      });
    }

    function renderMinimap() {
      return perfTime("minimap", () => {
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
      });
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

    function applySidebarTab(tabId) {
      const tab = ["build", "library", "session"].includes(tabId) ? tabId : "build";
      state.ui.sidebarTab = tab;
      saveUiState();
      syncTabUi();
    }

    function applyInspectorTab(tabId) {
      const tab = ["props", "conn", "export"].includes(tabId) ? tabId : "props";
      state.ui.inspectorTab = tab;
      saveUiState();
      syncTabUi();
      if (tab === "export" && !state.ui.rightCollapsed && !state.ui.focusCanvas) updateExports();
    }

    function syncTabUi() {
      document.querySelectorAll("[data-sidebar-tab]").forEach(button => {
        const active = button.dataset.sidebarTab === state.ui.sidebarTab;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll(".sidebar .tab-panel").forEach(panel => {
        panel.classList.toggle("active", panel.id === `sidebar-tab-${state.ui.sidebarTab}`);
      });
      document.querySelectorAll("[data-inspector-tab]").forEach(button => {
        const active = button.dataset.inspectorTab === state.ui.inspectorTab;
        button.classList.toggle("active", active);
        button.setAttribute("aria-selected", active ? "true" : "false");
      });
      document.querySelectorAll(".inspector .itab-panel").forEach(panel => {
        panel.classList.toggle("active", panel.id === `inspector-tab-${state.ui.inspectorTab}`);
      });
    }

    function renderInspectorContext() {
      const container = document.getElementById("inspectorContext");
      if (!container) return;
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      if (node) {
        const kind = shortKindLabel(node);
        const iconClass = node.type === "area" ? "area" : (node.type || "store");
        container.innerHTML = `
          <div class="context-icon ${escapeAttr(iconClass)}">${escapeHtml(kind.slice(0, 2))}</div>
          <div class="context-meta">
            <h3>${escapeHtml(node.label)}</h3>
            <p>${escapeHtml(kind)} · ${node.id === state.selectedNodeId ? "selected" : "card"}</p>
          </div>
        `;
        return;
      }
      if (edge) {
        const from = state.nodes.find(item => item.id === edge.from);
        const to = state.nodes.find(item => item.id === edge.to);
        const kind = edge.kind || "flow";
        container.innerHTML = `
          <div class="context-icon edge">↗</div>
          <div class="context-meta">
            <h3>${escapeHtml(edge.label || kind)}</h3>
            <p>${escapeHtml(from?.label || edge.from)} → ${escapeHtml(to?.label || edge.to)}</p>
          </div>
        `;
        return;
      }
      container.innerHTML = `
        <div class="context-icon empty">—</div>
        <div class="context-meta">
          <h3>Nothing selected</h3>
          <p>Select a card or edge on the canvas</p>
        </div>
      `;
    }

    function edgeKindBadgeClass(kind) {
      return isSemanticEdgeKind(kind) ? "semantic" : "movement";
    }

    function nodeLabel(nodeId) {
      const node = state.nodes.find(item => item.id === nodeId);
      return node?.label || nodeId;
    }

    function edgeDirectionGlyph(edge) {
      const direction = normalizeEdgeDirection(edge.direction);
      if (direction === "both") return "<->";
      if (direction === "none") return "--";
      return "->";
    }

    function edgeDirectionSummary(edge) {
      const direction = normalizeEdgeDirection(edge.direction);
      const from = nodeLabel(edge.from);
      const to = nodeLabel(edge.to);
      if (direction === "both") return `${from} <-> ${to}`;
      if (direction === "none") return "No arrow";
      return `${from} -> ${to}`;
    }

    function edgeEndpointSummary(edge) {
      return `${nodeLabel(edge.from)} ${edgeDirectionGlyph(edge)} ${nodeLabel(edge.to)}`;
    }

    function setPreviewEdge(edgeId) {
      const nextId = edgeId || null;
      if (state.previewEdgeId === nextId) return;
      state.previewEdgeId = nextId;
      renderEdges();
    }

    function selectEdgeFromConnection(edgeId, originNodeId = null) {
      state.selectedEdgeId = edgeId;
      state.selectedNodeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = originNodeId || null;
      applyInspectorTab("props");
      render();
    }

    function selectNodeFromConnectionContext(nodeId) {
      state.selectedNodeId = nodeId;
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      applyInspectorTab("conn");
      render();
    }

    function renderConnectionItem(direction, edge, peerLabel, options = {}) {
      const kind = edge.kind || "flow";
      const label = edge.label || kind;
      const originAttr = options.originNodeId ? ` data-origin-node="${escapeAttr(options.originNodeId)}"` : "";
      const selectedClass = edge.id === state.selectedEdgeId ? " selected" : "";
      return `
        <button type="button" class="conn-item${selectedClass}" data-select-edge="${escapeAttr(edge.id)}"${originAttr}>
          <span class="conn-dir">${direction}</span>
          <span>${escapeHtml(peerLabel)} <span class="conn-kind ${edgeKindBadgeClass(kind)}">${escapeHtml(label)}</span></span>
          <span class="conn-flow">${escapeHtml(edgeDirectionGlyph(edge))}</span>
        </button>
      `;
    }

    function renderEndpointCard(role, nodeId) {
      const node = state.nodes.find(item => item.id === nodeId);
      if (!node) return "";
      return `
        <button type="button" class="endpoint-card" data-select-node="${escapeAttr(node.id)}">
          <span>${role}</span>
          <strong>${escapeHtml(node.label)}</strong>
          <em>${escapeHtml(shortKindLabel(node))}</em>
        </button>
      `;
    }

    function renderEdgeSideControl(control, label, selectedSide) {
      const selected = selectedSide || "auto";
      const options = [
        ["auto", "Auto"],
        ["left", "L"],
        ["right", "R"],
        ["top", "T"],
        ["bottom", "B"]
      ];
      return `
        <fieldset class="edge-side-control">
          <legend>${label}</legend>
          <div class="edge-side-options">
            ${options.map(([side, shortLabel]) => `
              <button type="button" class="${selected === side ? "active" : ""}" data-edge-side-control="${control}" data-edge-side="${side}" aria-pressed="${selected === side ? "true" : "false"}" title="${label}: ${optionLabel(side)}">
                ${shortLabel}
              </button>
            `).join("")}
          </div>
        </fieldset>
      `;
    }

    function wireConnectionPanelActions(panel) {
      panel.querySelectorAll("[data-select-edge]").forEach(button => {
        button.addEventListener("mouseenter", () => setPreviewEdge(button.dataset.selectEdge));
        button.addEventListener("mouseleave", () => setPreviewEdge(null));
        button.addEventListener("focus", () => setPreviewEdge(button.dataset.selectEdge));
        button.addEventListener("blur", () => setPreviewEdge(null));
        button.addEventListener("click", () => {
          selectEdgeFromConnection(button.dataset.selectEdge, button.dataset.originNode || null);
        });
      });
      panel.querySelectorAll("[data-select-node]").forEach(button => {
        button.addEventListener("click", () => selectNodeFromConnectionContext(button.dataset.selectNode));
      });
    }

    function renderConnectionsPanel() {
      const panel = document.getElementById("connectionsPanel");
      if (!panel) return;
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      if (edge) {
        const kind = edge.kind || "flow";
        const related = state.edges
          .filter(item => item.id !== edge.id && [edge.from, edge.to].some(nodeId => item.from === nodeId || item.to === nodeId));
        const relatedHtml = related.length
          ? related.map(item => renderConnectionItem("edge", item, edgeEndpointSummary(item))).join("")
          : '<p class="hint">No adjacent edges from either endpoint.</p>';
        panel.innerHTML = `
          <p class="tool-group-title">Selected edge context</p>
          <div class="summary-panel edge-summary">
            <div class="summary-row"><span>Direction</span><strong>${escapeHtml(edgeDirectionSummary(edge))}</strong></div>
            <div class="summary-row"><span>Type</span><strong>${escapeHtml(kind)}</strong></div>
          </div>
          <div class="endpoint-grid">
            ${renderEndpointCard("From", edge.from)}
            ${renderEndpointCard("To", edge.to)}
          </div>
          <p class="tool-group-title" style="margin-top:12px">Adjacent edges</p>
          <div class="conn-list">${relatedHtml}</div>
          <p class="hint" style="margin-top:10px">Edit the selected edge in Properties.</p>
        `;
        wireConnectionPanelActions(panel);
        return;
      }
      if (node) {
        const inbound = state.edges.filter(item => item.to === node.id);
        const outbound = state.edges.filter(item => item.from === node.id);
        const inboundHtml = inbound.length
          ? inbound.map(item => {
            const peer = state.nodes.find(n => n.id === item.from);
            return renderConnectionItem("in", item, peer?.label || item.from, { originNodeId: node.id });
          }).join("")
          : '<p class="hint">No inbound edges.</p>';
        const outboundHtml = outbound.length
          ? outbound.map(item => {
            const peer = state.nodes.find(n => n.id === item.to);
            return renderConnectionItem("out", item, peer?.label || item.to, { originNodeId: node.id });
          }).join("")
          : '<p class="hint">No outbound edges.</p>';
        panel.innerHTML = `
          <p class="tool-group-title">Inbound</p>
          <div class="conn-list">${inboundHtml}</div>
          <p class="tool-group-title" style="margin-top:12px">Outbound</p>
          <div class="conn-list">${outboundHtml}</div>
        `;
        wireConnectionPanelActions(panel);
        return;
      }
      panel.innerHTML = '<p class="hint">Select a card or edge to see connections.</p>';
    }

    function renderEditor() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);

      if (node) {
        nodeEditor.innerHTML = `
          <label class="stack">Label<input id="editLabel" value="${escapeAttr(node.label)}"></label>
          <label class="stack">${node.type === "area" ? "Object" : "Card role"}
            <select id="editType">
              ${nodeTypes.map(type => `<option value="${type}" ${node.type === type ? "selected" : ""}>${optionLabel(type)}</option>`).join("")}
            </select>
          </label>
          ${renderIdentityEditor(node)}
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
          ${shouldShowDetailEditor(node) ? renderDetailSummaryEditor(node) : ""}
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
          if (node.type === "area") {
            node.details.boundaryKind = node.details.boundaryKind || "generic";
            node.details.scope = node.details.scope || "";
          } else {
            node.details.objectKind = node.details.objectKind || "";
          }
          syncDerivedSubtype(node);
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
          if (["contract", "quality", "catalog", "compute", "orchestrate"].includes(node.type)) {
            node.width = node.width || 300;
            node.height = node.height || 190;
          }
          render();
          save();
        });
        bindIdentityEditor(node);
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
        const openDetailButton = document.getElementById("openDetailBoard");
        if (openDetailButton) {
          openDetailButton.addEventListener("click", () => enterDetailBoard(node.id));
        }
        return;
      }

      if (edge) {
        const fromNode = state.nodes.find(item => item.id === edge.from);
        const toNode = state.nodes.find(item => item.id === edge.to);
        const originNode = state.connectionOriginNodeId
          ? state.nodes.find(item => item.id === state.connectionOriginNodeId)
          : null;
        const fromLabel = fromNode?.label || edge.from;
        const toLabel = toNode?.label || edge.to;
        nodeEditor.innerHTML = `
          ${originNode ? `<button type="button" class="edge-back-button" id="backToConnectionOrigin">Back to ${escapeHtml(originNode.label)}</button>` : ""}
          <div class="summary-panel edge-summary">
            <div class="summary-row"><span>From</span><strong>${escapeHtml(fromLabel)}</strong></div>
            <div class="summary-row"><span>To</span><strong>${escapeHtml(toLabel)}</strong></div>
          </div>
          <label class="stack">Edge type
            <select id="editEdgeKind">
              ${renderEdgeKindOptions(edge.kind)}
            </select>
          </label>
          <label class="stack">Direction
            <select id="editEdgeDirection">
              <option value="forward" ${normalizeEdgeDirection(edge.direction) === "forward" ? "selected" : ""}>${escapeHtml(fromLabel)} -> ${escapeHtml(toLabel)}</option>
              <option value="both" ${normalizeEdgeDirection(edge.direction) === "both" ? "selected" : ""}>${escapeHtml(fromLabel)} &lt;-&gt; ${escapeHtml(toLabel)}</option>
              <option value="none" ${normalizeEdgeDirection(edge.direction) === "none" ? "selected" : ""}>No arrow</option>
            </select>
          </label>
          <div class="edge-side-grid">
            ${renderEdgeSideControl("from", "From side", edge.fromSide || "auto")}
            ${renderEdgeSideControl("to", "To side", edge.toSide || "auto")}
          </div>
          <label class="stack">Optional annotation<input id="editEdgeLabel" value="${escapeAttr(edge.label || "")}" placeholder="Short label shown on the edge"></label>
          <label class="stack">Label priority
            <select id="editEdgeLabelPriority">
              ${edgeLabelPriorities.map(priority => `<option value="${priority}" ${normalizeEdgeLabelPriority(edge.labelPriority) === priority ? "selected" : ""}>${optionLabel(priority)}</option>`).join("")}
            </select>
          </label>
          <div class="object-actions">
            <button data-edge-action="duplicate">Duplicate</button>
            <button data-edge-action="copy-json">Copy JSON</button>
            <button data-edge-action="copy-quick-add">Copy Quick Add</button>
          </div>
          <p class="hint">Selected edge id: <span class="kbd">${edge.id}</span></p>
        `;
        const backButton = document.getElementById("backToConnectionOrigin");
        if (backButton && originNode) {
          backButton.addEventListener("click", () => {
            selectNodeFromConnectionContext(originNode.id);
          });
        }
        document.getElementById("editEdgeKind").addEventListener("change", event => {
          edge.kind = event.target.value;
          renderEdges();
          updateExports();
          save();
        });
        document.getElementById("editEdgeDirection").addEventListener("change", event => {
          edge.direction = normalizeEdgeDirection(event.target.value);
          renderEdges();
          updateExports();
          save();
        });
        nodeEditor.querySelectorAll("[data-edge-side-control]").forEach(button => {
          button.addEventListener("click", () => {
            if (button.dataset.edgeSideControl === "from") edge.fromSide = normalizeEdgeSide(button.dataset.edgeSide);
            if (button.dataset.edgeSideControl === "to") edge.toSide = normalizeEdgeSide(button.dataset.edgeSide);
            render();
            updateExports();
            save();
          });
        });
        document.getElementById("editEdgeLabel").addEventListener("input", event => {
          edge.label = event.target.value;
          renderEdges();
          updateExports();
          save();
        });
        document.getElementById("editEdgeLabelPriority").addEventListener("change", event => {
          edge.labelPriority = normalizeEdgeLabelPriority(event.target.value);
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

    function renderIdentityEditor(node) {
      const details = normalizeDetails(node.type, node.details);
      if (node.type === "area") {
        return `
          <div class="editor-section identity-section">
            <div class="editor-section-title">Identity</div>
            <div class="field-grid compact">
              <label class="stack">Boundary
                <select id="editBoundaryKind">
                  ${selectOptions(boundaryKinds, details.boundaryKind || "generic")}
                </select>
              </label>
              <label class="stack">Platform
                <select id="editPlatform">
                  ${selectOptions(platformOptions, details.platform || "", "none")}
                </select>
              </label>
              <label class="stack">Scope
                <select id="editScope">
                  ${selectOptions(objectKindOptionsForNode({ ...node, details }), details.scope || "", "none")}
                </select>
              </label>
              <label class="stack">Owner
                <input id="editIdentityOwner" value="${escapeAttr(details.owner || "")}">
              </label>
            </div>
          </div>
        `;
      }
      return `
        <div class="editor-section identity-section">
          <div class="editor-section-title">Identity</div>
          <div class="field-grid compact">
            <label class="stack">Platform
              <select id="editPlatform">
                ${selectOptions(platformOptions, details.platform || "", "none")}
              </select>
            </label>
            <label class="stack">Object kind
              <select id="editObjectKind">
                ${selectOptions(objectKindOptionsForNode({ ...node, details }), details.objectKind || "", "none")}
              </select>
            </label>
            <label class="stack">Owner
              <input id="editIdentityOwner" value="${escapeAttr(details.owner || "")}">
            </label>
          </div>
        </div>
      `;
    }

    function bindIdentityEditor(node) {
      const boundaryInput = document.getElementById("editBoundaryKind");
      if (boundaryInput) {
        boundaryInput.addEventListener("change", event => {
          node.details = normalizeDetails(node.type, node.details);
          node.details.boundaryKind = event.target.value;
          syncDerivedSubtype(node);
          render();
          save();
        });
      }
      const platformInput = document.getElementById("editPlatform");
      if (platformInput) {
        platformInput.addEventListener("change", event => {
          node.details = normalizeDetails(node.type, node.details);
          node.details.platform = event.target.value;
          if (node.type === "area" && node.details.scope && !objectKindOptionsForNode(node).includes(node.details.scope)) node.details.scope = "";
          if (node.type !== "area" && node.details.objectKind && !objectKindOptionsForNode(node).includes(node.details.objectKind)) node.details.objectKind = "";
          syncDerivedSubtype(node);
          applyClassificationDefaults(node);
          render();
          save();
        });
      }
      const scopeInput = document.getElementById("editScope");
      if (scopeInput) {
        scopeInput.addEventListener("change", event => {
          node.details = normalizeDetails(node.type, node.details);
          node.details.scope = event.target.value;
          syncDerivedSubtype(node);
          applyClassificationDefaults(node);
          render();
          save();
        });
      }
      const objectKindInput = document.getElementById("editObjectKind");
      if (objectKindInput) {
        objectKindInput.addEventListener("change", event => {
          node.details = normalizeDetails(node.type, node.details);
          node.details.objectKind = event.target.value;
          syncDerivedSubtype(node);
          applyClassificationDefaults(node);
          render();
          save();
        });
      }
      const ownerInput = document.getElementById("editIdentityOwner");
      if (ownerInput) {
        ownerInput.addEventListener("input", event => {
          node.details = normalizeDetails(node.type, node.details);
          node.details.owner = event.target.value;
          updateNodeDom(node);
          updateExports();
          save();
        });
      }
    }

    function renderDetailSummaryEditor(owner) {
      const stats = areaStats(owner.id);
      return `
        <div class="summary-panel">
          <div class="summary-row"><span>Detail board</span><strong>${owner.type === "area" ? "area" : "card"}</strong></div>
          <div class="summary-row"><span>Detail nodes</span><strong>${stats.nodes}</strong></div>
          <div class="summary-row"><span>Tables</span><strong>${stats.tables}</strong></div>
          <div class="summary-row"><span>Metrics</span><strong>${stats.metrics}</strong></div>
          <div class="summary-row"><span>Contracts</span><strong>${stats.contracts}</strong></div>
          <div class="summary-row"><span>DAGs</span><strong>${stats.orchestration}</strong></div>
          <div class="summary-row"><span>Catalog</span><strong>${stats.catalogs}</strong></div>
          <div class="summary-row"><span>Checks</span><strong>${stats.monitors}</strong></div>
          <div class="summary-row"><span>Links</span><strong>${stats.edges}</strong></div>
          <button id="openDetailBoard">Open Detail Board</button>
        </div>
      `;
    }

    function shouldShowDetailEditor(node) {
      if (state.activeAreaId || !isDetailCapableNode(node)) return false;
      return node.type !== "table" || Boolean(state.boards[node.id]);
    }

    function renderDetailsEditor(node) {
      const fields = detailFieldsForNode(node).filter(([key]) => !identityDetailKeys.has(key) && key !== "owner");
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
      if (key === "layer") {
        return `<label class="stack">${escapeHtml(label)}<input data-detail-key="${key}" value="${escapeAttr(value)}" list="store-layer-options"></label>`;
      }
      return `<label class="stack">${escapeHtml(label)}<input data-detail-key="${key}" value="${escapeAttr(value)}"></label>`;
    }

    function applyClassificationDefaults(node) {
      const templateByClassification = {
        "aws.s3-bucket": "aws-s3",
        "aws.lambda-function": "aws-lambda",
        "s3.bucket": "aws-s3",
        "aws.glue-job": "aws-glue",
        "dbt.project": "dbt-project",
        "dbt.model": "dbt-model",
        "dbt.snapshot": "dbt-snapshot",
        "dbt.metric": "dbt-metric",
        "dbt.test": "dbt-tests",
        "iceberg.table": "iceberg-table",
        "snowflake.table": "snowflake-table",
        "snowflake.snowpipe": "snowpipe",
        "airflow.dag": "airflow-dag",
        "airflow.task-group": "airflow-task-group",
        "airflow.task": "airflow-task",
        "airflow.sensor": "airflow-sensor"
      };
      const template = specialTemplateDefaults(templateByClassification[classificationKey(node)]);
      if (!template) return;
      node.details = normalizeDetails(node.type, { ...template.details, ...node.details });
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
      el.className = nodeClassList(node);
      el.style.width = `${nodeWidth(node)}px`;
      if (isResizableNode(node)) {
        el.style.height = `${nodeHeight(node)}px`;
      } else {
        el.style.height = "";
      }
      if (node.type === "area") {
        const label = el.querySelector(".area-label");
        const desc = el.querySelector(".area-desc");
        const details = normalizeDetails("area", node.details);
        const scopeLabel = optionLabel(details.boundaryKind || "generic");
        if (label) label.innerHTML = `${escapeHtml(node.label)} <span>${escapeHtml(scopeLabel)}</span>`;
        if (desc) desc.innerHTML = areaDescText(node);
        return;
      }
      const title = el.querySelector(".node-title");
      const type = el.querySelector(".node-type");
      const body = el.querySelector(".node-body");
      if (title) title.textContent = node.label;
      if (type) type.textContent = shortKindLabel(node);
      if (body) {
        if (node.type === "table") {
          body.innerHTML = renderSchemaBody(node);
        } else {
          body.innerHTML = renderNodeBody(node);
        }
      }
    }

    function updateExports(options = {}) {
      if (!options.force && !shouldUpdateExports()) return;
      const run = () => {
        perfTime("export", () => {
          exportTimer = null;
          if (state.exportMode === "json") {
            exportText.value = toBoardJson();
          } else if (state.exportMode === "debrief") {
            exportText.value = toDebriefMarkdown();
          } else if (state.exportMode === "docs") {
            exportText.value = toDocumentationMarkdown();
          } else {
            exportText.value = toMermaid();
          }
        });
      };
      if (options.immediate) {
        if (exportTimer) window.clearTimeout(exportTimer);
        run();
        return;
      }
      if (exportTimer) window.clearTimeout(exportTimer);
      exportTimer = window.setTimeout(run, 120);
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
        state.edges.length ? "| From | Type | Direction | To | Label |" : "_No edges captured._",
        state.edges.length ? "|---|---|---|---|---|" : "",
        ...state.edges.map(edge => {
          const from = state.nodes.find(node => node.id === edge.from);
          const to = state.nodes.find(node => node.id === edge.to);
          return `| ${mdCell(from?.label || edge.from)} | ${mdCell(edge.kind || "flow")} | ${mdCell(normalizeEdgeDirection(edge.direction))} | ${mdCell(to?.label || edge.to)} | ${mdCell(edge.label || "")} |`;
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
      const computes = state.nodes.filter(node => node.type === "compute");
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
        return {
          from: from?.label || edge.from,
          to: to?.label || edge.to,
          kind: edge.kind || "flow",
          direction: normalizeEdgeDirection(edge.direction),
          anchors: [edge.fromSide || "auto", edge.toSide || "auto"].join(" -> "),
          label: edge.label || ""
        };
      });

      const lines = [
        `# ${state.title || "Data Pipeline Design"}`,
        "",
        "## Overview",
        "",
        `This design captures ${sources.length} source${sources.length === 1 ? "" : "s"}, ${ingests.length + computes.length + orchestrators.length} movement/control/compute card${ingests.length + computes.length + orchestrators.length === 1 ? "" : "s"}, ${tables.length} table/model card${tables.length === 1 ? "" : "s"}, ${qualityGates.length + monitors.length} quality/monitoring card${qualityGates.length + monitors.length === 1 ? "" : "s"}, and ${consumers.length} serving surface${consumers.length === 1 ? "" : "s"}.`,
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
        "## Compute and Processing",
        "",
        computes.length ? "| Compute | Notes | Runtime | Trigger | Schedule | Retry | SLA | Criticality | Owner |" : "_No compute cards captured._",
        computes.length ? "|---|---|---|---|---|---|---|---|---|" : "",
        ...computes.map(compute => {
          const details = normalizeDetails(compute.type, compute.details);
          return `| ${mdCell(compute.label)} | ${mdCell(compute.notes)} | ${mdCell(details.runtime)} | ${mdCell(details.trigger)} | ${mdCell(details.schedule)} | ${mdCell(details.retryPolicy)} | ${mdCell(details.sla)} | ${mdCell(details.criticality)} | ${mdCell(details.owner)} |`;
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
        edgeRows.length ? "| From | Movement | Direction | Anchors | To | Notes |" : "_No data movement captured._",
        edgeRows.length ? "|---|---|---|---|---|---|" : "",
        ...edgeRows.map(edge => `| ${mdCell(edge.from)} | ${mdCell(edge.kind)} | ${mdCell(edge.direction)} | ${mdCell(edge.anchors)} | ${mdCell(edge.to)} | ${mdCell(edge.label)} |`),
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

      appendDetailBoardDocs(lines);

      lines.push("", "## Board JSON", "", "```json", toBoardJson(), "```");
      return lines.filter((line, index, arr) => !(line === "" && arr[index - 1] === "" && arr[index - 2] === "")).join("\n");
    }

    function appendDetailBoardDocs(lines) {
      const overview = overviewBoard();
      const ownersWithDetails = overview.nodes.filter(owner => {
        const detail = state.boards[owner.id];
        return detail && ((detail.nodes || []).length || (detail.edges || []).length);
      });
      if (!ownersWithDetails.length) return;

      lines.push("", "## Detail Boards", "");
      ownersWithDetails.forEach(owner => {
        const detail = state.boards[owner.id];
        const stats = areaStats(owner.id);
        const ownerDetails = normalizeDetails(owner.type, owner.details);
        const identity = owner.type === "area"
          ? [ownerDetails.boundaryKind, ownerDetails.platform, ownerDetails.scope].filter(Boolean).join(" / ")
          : [owner.type, ownerDetails.platform, ownerDetails.objectKind].filter(Boolean).join(" / ");
        lines.push(`### ${owner.label}`, "");
        lines.push(`Owner identity: ${identity || owner.type}.`, "");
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
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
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
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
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
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      render();
      historyPaused = previousHistoryPaused;
      save();
      fitBoard();
      setStatus(`Cleaned ${movable} card${movable === 1 ? "" : "s"} into ${laneCount || 0} area-aware stage${laneCount === 1 ? "" : "s"}. Undo is available.`);
    }

    function cleanLayoutLanes() {
      return [
        { label: "Sources", types: ["source", "contract"], width: 360, boundaryKind: "source" },
        { label: "Extract & Load", types: ["ingest", "orchestrate"], width: 420, boundaryKind: "ingestion" },
        { label: "Storage", types: ["store"], width: 360, boundaryKind: "warehouse" },
        { label: "Transform", types: ["transform", "table"], width: 520, boundaryKind: "transformation" },
        { label: "Quality", types: ["quality", "monitor"], width: 380, boundaryKind: "quality" },
        { label: "Metrics", types: ["metric", "catalog"], width: 380, boundaryKind: "semantic" },
        { label: "Serve", types: ["serve"], width: 360, boundaryKind: "serving" }
      ];
    }

    function cleanLaneForNode(node) {
      const lanes = cleanLayoutLanes();
      const key = specificDetailKey(node);
      if (key.startsWith("airflow.")) return lanes[1];
      if (key.startsWith("dbt.") && node.type !== "metric" && node.type !== "quality") return lanes[3];
      if (key === "dbt.test") return lanes[4];
      if (key === "dbt.metric") return lanes[5];
      return lanes.find(lane => lane.types.includes(node.type)) || lanes[3];
    }

    function stageRank(node) {
      const details = normalizeDetails(node.type, node.details);
      const label = `${node.label} ${details.boundaryKind || ""} ${details.platform || ""} ${details.scope || ""} ${details.objectKind || ""}`.toLowerCase();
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
            details: normalizeDetails("area", { boundaryKind: lane.boundaryKind, scope: "layer", layoutManaged: "stage-lane" })
          };
          syncDerivedSubtype(area);
          state.nodes.push(area);
        }
        area.x = cursorX;
        area.y = startY;
        area.width = lane.width;
        area.details = normalizeDetails("area", { ...area.details, boundaryKind: lane.boundaryKind, scope: area.details?.scope || "layer", layoutManaged: "stage-lane" });
        syncDerivedSubtype(area);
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
                details: quickAddDetails(part)
              });
              byName.set(key, node);
            } else if (part.type || part.platform || part.objectKind || part.boundaryKind || part.scope) {
              node.type = part.type || node.type;
              node.details = normalizeDetails(node.type, { ...node.details, ...quickAddDetails(part) });
              syncDerivedSubtype(node);
            }
            if (previous) addEdge(previous.id, node.id, "", parsed.edges[partIndex - 1] || { kind: "flow" });
            previous = node;
          });
        });

        document.getElementById("quickAddText").value = "";
        autoLayout();
      });
      setStatus("Quick Add applied. Undo is available.");
    }

    function parseFlowLine(line) {
      const edgeKindPattern = edgeKinds.map(escapeRegex).join("|");
      const edgeRegex = new RegExp(`\\s*(<-\\s*(?:${edgeKindPattern})\\s*->|<->|-\\s*(?:${edgeKindPattern})\\s*->|-\\s*(?:${edgeKindPattern})\\s*-|->|--)\\s*`, "gi");
      const nodes = [];
      const edges = [];
      let lastIndex = 0;
      let match;
      while ((match = edgeRegex.exec(line)) !== null) {
        const token = line.slice(lastIndex, match.index).trim();
        if (token) nodes.push(parseNodeToken(token));
        edges.push(parseQuickAddEdge(match[1]));
        lastIndex = edgeRegex.lastIndex;
      }
      const finalToken = line.slice(lastIndex).trim();
      if (finalToken) nodes.push(parseNodeToken(finalToken));

      if (!nodes.length) {
        return { nodes: [parseNodeToken(line)], edges: [] };
      }
      return { nodes, edges };
    }

    function parseQuickAddEdge(token) {
      const compact = String(token || "->").replace(/\s+/g, "").toLowerCase();
      const kind = edgeKinds.find(item => compact.includes(item)) || "flow";
      const direction = compact.startsWith("<-") || compact === "<->"
        ? "both"
        : compact === "--" || (compact.startsWith("-") && compact.endsWith("-") && !compact.endsWith("->"))
          ? "none"
          : "forward";
      return { kind, direction };
    }

    function escapeRegex(text) {
      return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function parseNodeToken(token) {
      const match = token.match(/^(.*?)\s*\[([^\]]+)\]\s*$/i);
      if (!match) return { label: token.trim(), type: null };
      const parts = match[2].split("|").map(part => part.trim().toLowerCase());
      const type = nodeTypes.includes(parts[0]) ? parts[0] : null;
      if (!type) return { label: match[1].trim(), type: null };
      if (type === "area") {
        return {
          label: match[1].trim(),
          type,
          boundaryKind: boundaryKinds.includes(parts[1]) ? parts[1] : "generic",
          platform: platformOptions.includes(parts[2]) ? parts[2] : "",
          scope: areaScopeOptions.includes(parts[3]) ? parts[3] : ""
        };
      }
      return {
        label: match[1].trim(),
        type,
        platform: platformOptions.includes(parts[1]) ? parts[1] : "",
        objectKind: parts[2] || ""
      };
    }

    function quickAddDetails(part) {
      if (!part || !part.type) return {};
      if (part.type === "area") {
        return {
          boundaryKind: part.boundaryKind || "generic",
          platform: part.platform || "",
          scope: part.scope || ""
        };
      }
      return {
        platform: part.platform || "",
        objectKind: part.objectKind || ""
      };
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
        state.selectedEdgeId = null;
        state.previewEdgeId = null;
        state.connectionOriginNodeId = null;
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
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      layoutStarModel(fact.id);
      setStatus("Star model added.");
    }

    function addDbtMedallionPattern() {
      const area = addNode("dbt Project", "area", "dbt owns staging, intermediate, mart, tests, snapshots, and metrics.", 120, 80, {
        width: 1540,
        height: 700,
        details: { boundaryKind: "transformation", platform: "dbt", scope: "project", projectName: "analytics", targetSchema: "analytics", owner: "data-platform" }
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
        grain: "one row per order",
        primaryKey: "order_id",
        timestamps: "updated_at",
        tests: "not_null: order_id; unique: order_id",
        details: { platform: "dbt", objectKind: "model", layer: "staging", materialization: "view", modelLayer: "staging", uniqueKey: "order_id" }
      });
      const snapshot = addNode("snapshot_customer", "table", "customer history", 860, 130, {
        width: 310,
        height: 220,
        grain: "one row per customer version",
        primaryKey: "customer_id, dbt_valid_from",
        details: { platform: "dbt", objectKind: "snapshot", layer: "snapshot", strategy: "timestamp", uniqueKey: "customer_id", updatedAt: "updated_at" }
      });
      const intModel = addNode("int_orders_enriched", "table", "reusable business logic", 860, 420, {
        width: 310,
        height: 230,
        grain: "one row per order",
        primaryKey: "order_id",
        details: { platform: "dbt", objectKind: "model", layer: "intermediate", materialization: "table", modelLayer: "intermediate" }
      });
      const mart = addNode("mart_daily_sales", "table", "analytics-ready model", 1230, 250, {
        width: 320,
        height: 230,
        grain: "one row per day",
        primaryKey: "date_key",
        tests: "not_null: date_key; unique: date_key",
        details: { platform: "dbt", objectKind: "model", layer: "mart", materialization: "table", modelLayer: "mart" }
      });
      const tests = addNode("dbt Tests", "area", "test groups for critical models", 520, 510, {
        width: 300,
        height: 170,
        details: { boundaryKind: "quality", platform: "dbt", scope: "project", testKind: "generic + source freshness", targetModel: "dbt Project", severity: "warn/fail", storeFailures: "true" }
      });
      const metric = addNode("Gross Revenue", "metric", "business metric", 1230, 535, {
        width: 300,
        height: 170,
        details: { platform: "dbt", objectKind: "metric", definition: "Sum of order_total.", metricName: "gross_revenue", measure: "order_total", calculationMethod: "sum", timeGrain: "day", dimensions: "date, customer" }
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
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      setStatus("dbt medallion pattern added.");
    }

    function addAirflowDagPattern() {
      const dag = addNode("Airflow DAG", "orchestrate", "DAG schedule and task dependency owner.", 120, 90, {
        width: 340,
        height: 210,
        details: { platform: "airflow", objectKind: "dag", dagId: "daily_extract_load", schedule: "0 6 * * *", catchup: "false", maxActiveRuns: "1", defaultRetries: "2", owner: "data-platform" }
      });
      const extractGroup = addNode("Extract Task Group", "area", "source-specific extraction", 180, 190, {
        width: 520,
        height: 420,
        details: { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "extract", triggerRule: "all_success" }
      });
      const loadGroup = addNode("Load Task Group", "area", "warehouse raw loading", 770, 190, {
        width: 520,
        height: 420,
        details: { boundaryKind: "orchestration", platform: "airflow", scope: "task-group", taskGroupId: "load", triggerRule: "all_success" }
      });
      const sensor = addNode("wait_for_source", "orchestrate", "source readiness sensor", 230, 300, {
        width: 220,
        height: 150,
        details: { platform: "airflow", objectKind: "sensor", taskId: "wait_for_source", sensorType: "ExternalTaskSensor", pokeInterval: "300s", timeout: "2h", mode: "reschedule" }
      });
      const extract = addNode("extract_source", "orchestrate", "watermark plus lookback extract", 500, 300, {
        width: 220,
        height: 160,
        details: { platform: "airflow", objectKind: "task", taskId: "extract_source", operator: "PythonOperator", taskGroup: "extract", retries: "2", pool: "source_extracts", triggerRule: "all_success" }
      });
      const load = addNode("load_raw_table", "orchestrate", "load staged records", 830, 300, {
        width: 230,
        height: 160,
        details: { platform: "airflow", objectKind: "task", taskId: "load_raw_table", operator: "SnowflakeOperator", taskGroup: "load", retries: "2", pool: "warehouse_loads", triggerRule: "all_success" }
      });
      const gate = addNode("all_extracts_loaded", "orchestrate", "gate downstream dbt build", 1110, 320, {
        width: 220,
        height: 130,
        details: { platform: "airflow", objectKind: "task", taskId: "all_extracts_loaded", operator: "EmptyOperator", taskGroup: "load", triggerRule: "all_success" }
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
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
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
      if (customPatternsCache) return customPatternsCache;
      try {
        customPatternsCache = JSON.parse(localStorage.getItem("pipeflowCustomPatterns") || "[]");
      } catch {
        localStorage.removeItem("pipeflowCustomPatterns");
        customPatternsCache = [];
      }
      return customPatternsCache;
    }

    function writeCustomPatterns(patterns) {
      customPatternsCache = patterns.slice(0, 24);
      localStorage.setItem("pipeflowCustomPatterns", JSON.stringify(customPatternsCache));
      customPatternsDirty = true;
      renderCustomPatterns();
    }

    function publicNode(node) {
      const clone = JSON.parse(JSON.stringify(node));
      delete clone.subtype;
      clone.details = normalizeDetails(clone.type, clone.details);
      return clone;
    }

    function publicEdge(edge) {
      const clone = { ...edge };
      clone.labelPriority = normalizeEdgeLabelPriority(edge.labelPriority);
      if (clone.labelPriority === "normal") delete clone.labelPriority;
      return clone;
    }

    function publicBoardData(boardData) {
      const nodeIds = new Set((boardData.nodes || []).map(node => node.id));
      return {
        title: boardData.title || "Detail Board",
        nodes: (boardData.nodes || []).map(publicNode),
        edges: (boardData.edges || []).map(publicEdge),
        relationships: normalizeRelationships(boardData.relationships || [], nodeIds)
      };
    }

    function toCompactBoardJson() {
      syncAllPromotedOverviewNodes();
      persistActiveBoard();
      const overview = overviewBoard();
      const detailBoards = {};
      Object.entries(state.boards).forEach(([key, boardData]) => {
        if (key === "__overview__") return;
        detailBoards[key] = compactBoardData({
          title: boardData.title || overviewNode(key)?.label || "Detail Board",
          nodes: boardData.nodes || [],
          edges: boardData.edges || [],
          relationships: boardData.relationships || []
        }, { includeTitle: true });
      });
      return JSON.stringify({
        schemaVersion: 2,
        title: state.title,
        nodes: (overview.nodes || []).map(compactNode),
        edges: (overview.edges || []).map(compactEdge),
        relationships: compactRelationships(overview.relationships || [], new Set((overview.nodes || []).map(node => node.id))),
        boards: detailBoards
      });
    }

    function compactBoardData(boardData, options = {}) {
      const nodeIds = new Set((boardData.nodes || []).map(node => node.id));
      const compact = {
        nodes: (boardData.nodes || []).map(compactNode),
        edges: (boardData.edges || []).map(compactEdge),
        relationships: compactRelationships(boardData.relationships || [], nodeIds)
      };
      if (options.includeTitle && boardData.title) compact.title = boardData.title;
      if (!compact.relationships.length) delete compact.relationships;
      return compact;
    }

    function compactNode(node) {
      const compact = {
        id: node.id,
        label: node.label,
        type: node.type,
        x: node.x,
        y: node.y
      };
      addCompactField(compact, "width", node.width);
      addCompactField(compact, "height", node.height);
      addCompactField(compact, "parentId", node.parentId);
      addCompactField(compact, "notes", node.notes);
      ["columns", "grain", "primaryKey", "foreignKeys", "timestamps", "tests"].forEach(key => addCompactField(compact, key, node[key]));
      const details = compactDetails(normalizeDetails(node.type, node.details), node.type);
      if (Object.keys(details).length) compact.details = details;
      return compact;
    }

    function compactDetails(details, nodeType) {
      const compact = {};
      Object.entries(details || {}).forEach(([key, value]) => {
        if (nodeType === "area" && key === "boundaryKind" && value === "generic") return;
        addCompactField(compact, key, value);
      });
      return compact;
    }

    function compactEdge(edge) {
      const compact = {
        id: edge.id,
        from: edge.from,
        to: edge.to
      };
      const kind = edgeKinds.includes(edge.kind) ? edge.kind : "flow";
      const direction = normalizeEdgeDirection(edge.direction);
      const labelPriority = normalizeEdgeLabelPriority(edge.labelPriority);
      if (kind !== "flow") compact.kind = kind;
      addCompactField(compact, "label", edge.label);
      if (direction !== "forward") compact.direction = direction;
      if (edge.fromSide && edge.fromSide !== "auto") compact.fromSide = normalizeEdgeSide(edge.fromSide);
      if (edge.toSide && edge.toSide !== "auto") compact.toSide = normalizeEdgeSide(edge.toSide);
      if (labelPriority !== "normal") compact.labelPriority = labelPriority;
      return compact;
    }

    function compactRelationships(relationships, nodeIds) {
      return normalizeRelationships(relationships || [], nodeIds).map(relationship => {
        const compact = {
          id: relationship.id,
          kind: relationship.kind,
          from: relationship.from,
          targets: relationship.targets.map(compactRelationshipTarget)
        };
        addCompactField(compact, "label", relationship.label);
        addCompactField(compact, "notes", relationship.notes);
        return compact;
      });
    }

    function compactRelationshipTarget(target) {
      const compact = {};
      addCompactField(compact, "nodeId", target.nodeId);
      addCompactField(compact, "areaId", target.areaId);
      if (target.selector && typeof target.selector === "object") compact.selector = target.selector;
      return compact;
    }

    function addCompactField(target, key, value) {
      if (value === undefined || value === null || value === "" || value === false) return;
      if (Array.isArray(value) && !value.length) return;
      target[key] = value;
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
          if (currentNode.parentId) enqueue(currentNode.parentId);
          containingAreas(currentNode).forEach(area => enqueue(area.id));
        }
        normalizeRelationships(state.relationships).forEach(relationship => {
          const targetIds = relationshipTargetIds(relationship);
          if (relationship.from === current) targetIds.forEach(enqueue);
          if (targetIds.includes(current)) enqueue(relationship.from);
        });
      }
      const nodes = state.nodes.filter(node => seen.has(node.id)).map(publicNode);
      const ids = new Set(nodes.map(node => node.id));
      const edges = state.edges.filter(edge => ids.has(edge.from) && ids.has(edge.to));
      const boards = {};
      nodes.filter(node => state.boards[node.id]).forEach(owner => {
        boards[owner.id] = publicBoardData(state.boards[owner.id]);
      });
      const relationships = normalizeRelationships(state.relationships).filter(relationship => relationshipWithinIds(relationship, ids));
      return { nodes, edges: edges.map(publicEdge), boards, relationships };
    }

    function relationshipTargetIds(relationship) {
      return (relationship.targets || []).flatMap(target => [target.nodeId, target.areaId].filter(Boolean));
    }

    function relationshipWithinIds(relationship, ids) {
      return ids.has(relationship.from) && relationshipTargetIds(relationship).every(id => ids.has(id));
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
        relationships: component.relationships || []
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
        (pattern.nodes || []).forEach(patternNode => idMap.set(patternNode.id, uid("node")));
        (pattern.nodes || []).forEach(patternNode => {
          const cloned = JSON.parse(JSON.stringify(patternNode));
          const oldId = cloned.id;
          cloned.id = idMap.get(oldId);
          if (cloned.parentId && idMap.has(cloned.parentId)) cloned.parentId = idMap.get(cloned.parentId);
          cloned.x = startX + (Number.isFinite(cloned.x) ? cloned.x : 0);
          cloned.y = startY + (Number.isFinite(cloned.y) ? cloned.y : 0);
          cloned.details = normalizeDetails(cloned.type, cloned.details);
          syncDerivedSubtype(cloned);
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
        normalizeRelationships(pattern.relationships || []).forEach(relationship => {
          const cloned = cloneRelationshipWithNewIds(relationship, idMap);
          if (cloned) state.relationships.push(cloned);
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
      customPatternsDirty = false;
    }

    function cloneBoardWithNewIds(boardData) {
      const idMap = new Map();
      (boardData.nodes || []).forEach(node => idMap.set(node.id, uid("node")));
      const nodes = (boardData.nodes || []).map(node => {
        const cloned = JSON.parse(JSON.stringify(node));
        cloned.id = idMap.get(node.id);
        if (cloned.parentId && idMap.has(cloned.parentId)) cloned.parentId = idMap.get(cloned.parentId);
        cloned.details = normalizeDetails(cloned.type, cloned.details);
        syncDerivedSubtype(cloned);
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
        edges,
        relationships: normalizeRelationships(boardData.relationships || [])
          .map(relationship => cloneRelationshipWithNewIds(relationship, idMap))
          .filter(Boolean)
      };
    }

    function cloneRelationshipWithNewIds(relationship, idMap) {
      const cloned = JSON.parse(JSON.stringify(relationship));
      const mappedFrom = idMap.get(cloned.from);
      if (!mappedFrom) return null;
      cloned.id = uid("rel");
      cloned.from = mappedFrom;
      cloned.targets = (cloned.targets || []).map(target => {
        const mapped = { ...target };
        if (mapped.nodeId) {
          if (!idMap.has(mapped.nodeId)) return null;
          mapped.nodeId = idMap.get(mapped.nodeId);
        }
        if (mapped.areaId) {
          if (!idMap.has(mapped.areaId)) return null;
          mapped.areaId = idMap.get(mapped.areaId);
        }
        return mapped;
      }).filter(Boolean);
      return cloned.targets.length ? cloned : null;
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
        boards: state.boards[selected.id] ? { [selected.id]: state.boards[selected.id] } : {}
      };
      const idMap = new Map();
      component.nodes.forEach(node => idMap.set(node.id, uid("node")));
      component.nodes.forEach(node => {
        const cloned = JSON.parse(JSON.stringify(node));
        cloned.id = idMap.get(node.id);
        if (cloned.parentId && idMap.has(cloned.parentId)) cloned.parentId = idMap.get(cloned.parentId);
        cloned.x += 46;
        cloned.y += 46;
        cloned.details = normalizeDetails(cloned.type, cloned.details);
        syncDerivedSubtype(cloned);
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
      (component.relationships || []).forEach(relationship => {
        const cloned = cloneRelationshipWithNewIds(relationship, idMap);
        if (cloned) state.relationships.push(cloned);
      });
      Object.entries(component.boards || {}).forEach(([oldAreaId, boardData]) => {
        if (!idMap.has(oldAreaId)) return;
        state.boards[idMap.get(oldAreaId)] = cloneBoardWithNewIds(boardData);
      });
      state.selectedNodeId = idMap.get(selected.id) || null;
      state.selectedEdgeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      render();
      save();
      setStatus(selected.type === "area" ? "Duplicated area with contained context." : "Duplicated object.");
    }

    function selectedObjectPayload() {
      const node = state.nodes.find(item => item.id === state.selectedNodeId);
      if (node) {
        const payload = { node: publicNode(node) };
        if (state.boards[node.id]) payload.board = publicBoardData(state.boards[node.id]);
        return payload;
      }
      const edge = state.edges.find(item => item.id === state.selectedEdgeId);
      return edge ? { edge: publicEdge(edge) } : null;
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
      const details = normalizeDetails(node.type, node.details);
      if (node.type === "area") {
        const tokens = ["area", details.boundaryKind || "generic", details.platform || "", details.scope || ""];
        while (tokens.length > 1 && !tokens[tokens.length - 1]) tokens.pop();
        return `${node.label}[${tokens.join("|")}]`;
      }
      const tokens = [node.type || "store", details.platform || "", details.objectKind || ""];
      while (tokens.length > 1 && !tokens[tokens.length - 1]) tokens.pop();
      return `${node.label}[${tokens.join("|")}]`;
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
      const arrow = quickAddEdgeToken(edge);
      copyText(`${quickAddToken(from)}${arrow}${quickAddToken(to)}`);
    }

    function quickAddEdgeToken(edge) {
      const kind = edge.kind && edge.kind !== "flow" ? edge.kind : "";
      const direction = normalizeEdgeDirection(edge.direction);
      if (direction === "both") return kind ? ` <-${kind}-> ` : " <-> ";
      if (direction === "none") return kind ? ` -${kind}- ` : " -- ";
      return kind ? ` -${kind}-> ` : " -> ";
    }

    function toBoardJson() {
      syncAllPromotedOverviewNodes();
      persistActiveBoard();
      const overview = overviewBoard();
      const detailBoards = {};
      Object.entries(state.boards).forEach(([key, boardData]) => {
        if (key === "__overview__") return;
        detailBoards[key] = publicBoardData({
          title: boardData.title || overviewNode(key)?.label || "Detail Board",
          nodes: boardData.nodes || [],
          edges: boardData.edges || [],
          relationships: boardData.relationships || []
        });
      });
      return JSON.stringify({
        schemaVersion: 2,
        title: state.title,
        nodes: (overview.nodes || []).map(publicNode),
        edges: (overview.edges || []).map(publicEdge),
        relationships: normalizeRelationships(overview.relationships || [], new Set((overview.nodes || []).map(node => node.id))),
        boards: detailBoards
      }, null, 2);
    }

    function buildImportCandidate(text) {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error("JSON must include nodes and edges arrays.");
      }
      validateRawImportBundle(parsed);
      const importedOverview = normalizeBoard({ ...parsed, relationships: parsed.relationships || [] });
      const importedBoards = {
        __overview__: {
          title: "Pipeline Overview",
          nodes: importedOverview.nodes,
          edges: importedOverview.edges,
          relationships: importedOverview.relationships
        }
      };
      if (parsed.boards && typeof parsed.boards === "object") {
        Object.entries(parsed.boards).forEach(([key, boardData]) => {
          const normalized = normalizeBoard(boardData || {});
          importedBoards[key] = {
            title: String(boardData?.title || importedOverview.nodes.find(node => node.id === key)?.label || "Detail Board"),
            nodes: normalized.nodes,
            edges: normalized.edges,
            relationships: normalized.relationships
          };
        });
      }
      validateImportedBoards(importedBoards);
      return {
        text,
        parsed,
        importedBoards,
        summary: importSummary(parsed, importedBoards)
      };
    }

    function importSummary(parsed, importedBoards) {
      const detailBoards = Object.entries(importedBoards).filter(([key]) => key !== "__overview__");
      const overview = importedBoards.__overview__ || { nodes: [], edges: [], relationships: [] };
      const detailNodeCount = detailBoards.reduce((total, [, boardData]) => total + (boardData.nodes || []).length, 0);
      const detailEdgeCount = detailBoards.reduce((total, [, boardData]) => total + (boardData.edges || []).length, 0);
      const detailRelationshipCount = detailBoards.reduce((total, [, boardData]) => total + (boardData.relationships || []).length, 0);
      return {
        title: String(parsed.title || "Untitled import"),
        nodes: (overview.nodes || []).length + detailNodeCount,
        overviewNodes: (overview.nodes || []).length,
        edges: (overview.edges || []).length + detailEdgeCount,
        relationships: (overview.relationships || []).length + detailRelationshipCount,
        detailBoards: detailBoards.length
      };
    }

    function validateRawImportBundle(parsed) {
      if (!schema.validateBoardBundle) return;
      schema.validateBoardBundle("import", {
        schemaVersion: Number.isFinite(parsed.schemaVersion) ? parsed.schemaVersion : 2,
        title: parsed.title || "Import",
        nodes: parsed.nodes || [],
        edges: parsed.edges || [],
        relationships: parsed.relationships || [],
        boards: parsed.boards || {}
      });
    }

    function importBoardJson(text, options = {}) {
      clearImportErrors();
      const candidate = buildImportCandidate(text);
      if (!options.skipHistory) pushHistory("Import");
      state.schemaVersion = Number.isFinite(candidate.parsed.schemaVersion) ? candidate.parsed.schemaVersion : 1;
      state.title = candidate.parsed.title || "Mock system design board";
      state.activeAreaId = null;
      state.boards = candidate.importedBoards;
      state.nodes = state.boards.__overview__.nodes;
      state.edges = state.boards.__overview__.edges;
      state.relationships = state.boards.__overview__.relationships;
      state.selectedNodeId = null;
      state.selectedEdgeId = null;
      state.pendingLinkFrom = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      resetDisplayState();
      render();
      if (!options.skipSave) save();
    }

    function reviewImportJson() {
      const importText = document.getElementById("importText").value;
      if (pendingImportReview?.text === importText) {
        importBoardJson(importText);
        pendingImportReview = null;
        clearImportErrors();
        setStatus("Imported reviewed board JSON.");
        return;
      }
      pendingImportReview = buildImportCandidate(importText);
      showImportReview(pendingImportReview.summary);
      setStatus("Import validated. Review counts, then click Import Reviewed to replace the board.");
    }

    function normalizeBoard(boardData) {
      const rawNodes = Array.isArray(boardData.nodes) ? boardData.nodes : [];
      const rawEdges = Array.isArray(boardData.edges) ? boardData.edges : [];
      const nodes = rawNodes.map((node, index) => ({
        id: node.id || uid("node"),
        label: String(node.label || `Node ${index + 1}`),
        type: nodeTypes.includes(node.type) ? node.type : inferType(node.label || "", index),
        subtype: "",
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
        details: normalizeDetails(nodeTypes.includes(node.type) ? node.type : inferType(node.label || "", index), node.details)
      }));
      nodes.forEach(node => {
        node.details = normalizeDetails(node.type, node.details);
        syncDerivedSubtype(node);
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
          kind: edgeKinds.includes(edge.kind) ? edge.kind : "flow",
          labelPriority: normalizeEdgeLabelPriority(edge.labelPriority),
          direction: normalizeEdgeDirection(edge.direction),
          fromSide: normalizeEdgeSide(edge.fromSide),
          toSide: normalizeEdgeSide(edge.toSide)
        }));
      const relationships = normalizeRelationships(boardData.relationships || []);
      return { nodes, edges, relationships };
    }

    function normalizeRelationships(relationships = [], nodeIds = null) {
      if (!Array.isArray(relationships)) return [];
      const seen = new Set();
      return relationships
        .filter(item => item && typeof item === "object")
        .map(item => {
          const kind = relationshipKinds.includes(item.kind) ? item.kind : "relates";
          const label = String(item.label || "");
          const targets = normalizeRelationshipTargets(item);
          return {
            id: String(item.id || uid("rel")),
            kind,
            from: String(item.from || ""),
            targets,
            label,
            notes: String(item.notes || ""),
            display: {
              mode: String(item.display?.mode || "rollup"),
              label
            }
          };
        })
        .filter(item => {
          if (!item.from || !item.targets.length) return false;
          if (nodeIds && !nodeIds.has(item.from)) return false;
          if (nodeIds && !item.targets.every(target => validRelationshipTarget(target, nodeIds))) return false;
          if (seen.has(item.id)) item.id = uid("rel");
          seen.add(item.id);
          return true;
        });
    }

    function normalizeRelationshipTargets(item) {
      const rawTargets = Array.isArray(item.targets) ? item.targets : [];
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

    function validRelationshipTarget(target, nodeIds) {
      if (target.nodeId) return nodeIds.has(target.nodeId);
      if (target.areaId) return nodeIds.has(target.areaId);
      return Boolean(target.selector);
    }

    function validateImportedBoards(boards) {
      const overview = boards.__overview__;
      if (!overview) throw new Error("import missing overview board.");
      const bundle = {
        schemaVersion: 2,
        title: state.title,
        nodes: overview.nodes,
        edges: overview.edges,
        relationships: overview.relationships,
        boards: Object.fromEntries(Object.entries(boards).filter(([key]) => key !== "__overview__").map(([key, boardData]) => [key, {
          title: boardData.title,
          nodes: boardData.nodes,
          edges: boardData.edges,
          relationships: boardData.relationships
        }]))
      };
      if (schema.validateBoardBundle) {
        schema.validateBoardBundle("import", bundle);
        return;
      }
      Object.entries(boards).forEach(([key, boardData]) => validateImportedBoard(key, boardData));
    }

    function validateImportedBoard(key, boardData) {
      const ids = new Set();
      (boardData.nodes || []).forEach(node => {
        if (ids.has(node.id)) throw new Error(`${key} has duplicate node id ${node.id}.`);
        ids.add(node.id);
      });
      const badEdges = (boardData.edges || []).filter(edge => !ids.has(edge.from) || !ids.has(edge.to));
      if (badEdges.length) throw new Error(`${key} has ${badEdges.length} edge(s) pointing at missing nodes.`);
      const badEdgeOptions = (boardData.edges || []).filter(edge => !edgeKinds.includes(edge.kind) || !edgeDirections.includes(edge.direction) || (edge.fromSide && !edgeSides.includes(edge.fromSide)) || (edge.toSide && !edgeSides.includes(edge.toSide)));
      if (badEdgeOptions.length) throw new Error(`${key} has ${badEdgeOptions.length} edge(s) with invalid kind, direction, or anchor side.`);
      const badParents = (boardData.nodes || []).filter(node => node.parentId && !ids.has(node.parentId));
      if (badParents.length) throw new Error(`${key} has ${badParents.length} node(s) with missing parentId.`);
      const badRelationships = (boardData.relationships || []).filter(relationship => {
        if (!ids.has(relationship.from)) return true;
        return !relationship.targets.every(target => validRelationshipTarget(target, ids));
      });
      if (badRelationships.length) throw new Error(`${key} has ${badRelationships.length} relationship(s) pointing at missing nodes.`);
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
        const connector = mermaidConnector(edge);
        if (label) {
          lines.push(`    ${from} ${connector}|"${escapeMermaid(label)}"| ${to}`);
        } else {
          lines.push(`    ${from} ${connector} ${to}`);
        }
      });
      return lines.join("\n");
    }

    function mermaidConnector(edge) {
      const direction = normalizeEdgeDirection(edge.direction);
      if (direction === "both") return "<-->";
      if (direction === "none") return "---";
      return "-->";
    }

    function buildHandoffPrompt() {
      const instruction = document.getElementById("aiInstruction").value.trim() || "Clean up this diagram into a clearer mock system design whiteboard. Preserve my design intent. Add only nodes or edges that I explicitly ask for. Return updated board JSON first, then a short explanation.";
      return `${instruction}

Rules:
- Preserve node labels unless a cleanup is obvious.
- Keep the board JSON schema exactly: schemaVersion, title, nodes, edges, relationships, boards.
- Valid node types: ${nodeTypes.join(", ")}.
- Cards use broad type values plus details.platform and details.objectKind. Areas use type "area" plus details.boundaryKind, details.platform, and details.scope.
- Common card roles: source, contract, ingest, store, compute, orchestrate, transform, quality, table, metric, catalog, serve, monitor.
- Common area boundary kinds: ${boundaryKinds.join(", ")}.
- Common platforms: ${platformOptions.filter(Boolean).join(", ")}.
- Table nodes may include a columns string with one column per line, such as "order_id string".
- Table nodes may include grain, primaryKey, foreignKeys, timestamps, and tests.
- Nodes may include optional details for documentation fields. Preserve existing details unless asked to clean them up.
- Areas represent visual/system boundaries such as domains, layers, platforms, warehouses, lakehouses, orchestration scopes, governance scopes, or ownership scopes.
- Semantic/tooling nodes can own nested detail boards in the top-level boards object, keyed by node id. Use this for contracts, catalogs, governance, quality, Airflow DAGs, metrics, or Snowflake/dbt/AWS objects. Keep ordinary table schema/grain on the table card unless a table detail board already exists.
- Detail-board nodes may include details.promotedToOverview. Promoted nodes can roll up as compact overview summary cards with promotedFromArea and promotedFromNode.
- Edges may include kind, direction, fromSide, toSide, and labelPriority. Valid edge kinds: ${edgeKinds.join(", ")}. Valid direction values: ${edgeDirections.join(", ")}. Valid side values: ${edgeSides.join(", ")}. Valid labelPriority values: ${edgeLabelPriorities.join(", ")}.
- Use visual edges for flow, lineage, and execution. Use semantic edge kinds or relationships for ownership, tests, monitors, and governance instead of drawing misleading data-flow arrows.
- Use x/y coordinates for a left-to-right layout.
- Do not add design assumptions that are not in my instruction or current board.

Current board JSON:

${toBoardJson()}`;
    }

    function buildCompactHandoffPrompt() {
      const instruction = document.getElementById("aiInstruction").value.trim() || "Clean up this PipeFlow board. Preserve my design intent. Add only nodes or edges that I explicitly ask for. Return updated board JSON first, then a short explanation.";
      return `${instruction}

Return sparse canonical PipeFlow JSON that the app can import. Keep schemaVersion, title, nodes, edges, relationships, and boards. Omit empty strings and default edge fields. Missing edge kind is flow, missing direction is forward, and missing labelPriority is normal. Valid labelPriority values: ${edgeLabelPriorities.join(", ")}. Valid edge kinds: ${edgeKinds.join(", ")}. Do not add assumptions that are not in my instruction or current board.

Current sparse board JSON:

${toCompactBoardJson()}`;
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
      return perfTime("save", () => {
        if (saveTimer) {
          window.clearTimeout(saveTimer);
          saveTimer = null;
        }
        try {
          localStorage.setItem("mockSystemDesignWhiteboard", toBoardJson());
          saveUiState();
        } catch (error) {
          setStatus(`Autosave failed: ${error.message}`);
        }
      });
    }

    function saveUiState() {
      const { density, labelDisplay, showSemanticEdges, showAreaTint, focusNeighborhood, ...persistedUi } = state.ui;
      localStorage.setItem("mockSystemDesignWhiteboardUi", JSON.stringify({
        checklist: state.checklist,
        ui: persistedUi,
        theme: state.ui.theme
      }));
    }

    function loadUiState() {
      try {
        const saved = JSON.parse(localStorage.getItem("mockSystemDesignWhiteboardUi") || "{}");
        if (saved.checklist && typeof saved.checklist === "object") state.checklist = saved.checklist;
        if (saved.ui && typeof saved.ui === "object") {
          state.ui = {
            ...state.ui,
            leftCollapsed: Boolean(saved.ui.leftCollapsed),
            rightCollapsed: Boolean(saved.ui.rightCollapsed),
            focusCanvas: Boolean(saved.ui.focusCanvas),
            coachingMode: ["quiet", "full", "off"].includes(saved.ui.coachingMode) ? saved.ui.coachingMode : state.ui.coachingMode,
            theme: themeOptions.some(item => item.id === saved.ui.theme) ? saved.ui.theme : state.ui.theme,
            sidebarTab: ["build", "library", "session"].includes(saved.ui.sidebarTab) ? saved.ui.sidebarTab : state.ui.sidebarTab,
            inspectorTab: ["props", "conn", "export"].includes(saved.ui.inspectorTab) ? saved.ui.inspectorTab : state.ui.inspectorTab,
            density: "full",
            labelDisplay: "all",
            showSemanticEdges: true,
            showAreaTint: true,
            focusNeighborhood: false
          };
        }
        if (themeOptions.some(item => item.id === saved.theme)) {
          state.ui.theme = saved.theme;
        }
      } catch {
        localStorage.removeItem("mockSystemDesignWhiteboardUi");
      }
    }

    function savedBoards() {
      if (savedBoardsCache) return savedBoardsCache;
      try {
        savedBoardsCache = JSON.parse(localStorage.getItem("mockSystemDesignWhiteboardSnapshots") || "[]");
      } catch {
        savedBoardsCache = [];
      }
      return savedBoardsCache;
    }

    function writeSavedBoards(items) {
      savedBoardsCache = items;
      try {
        localStorage.setItem("mockSystemDesignWhiteboardSnapshots", JSON.stringify(items));
        savedBoardsDirty = true;
        renderSavedBoards();
      } catch (error) {
        setStatus(`Saved board write failed: ${error.message}`);
      }
    }

    function seedStarterSnapshots() {
      if (isPortableMode()) return;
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
      savedBoardsDirty = false;
    }

    function load() {
      const embedded = embeddedBoardJsonText();
      if (embedded) {
        try {
          importBoardJson(embedded, { skipHistory: true, skipSave: true });
          setStatus("Loaded portable embedded board. Download a new bundle to persist file changes.");
        } catch (error) {
          setStatus(`Portable embedded board failed to load: ${error.message}`);
        }
        return;
      }
      const saved = localStorage.getItem("mockSystemDesignWhiteboard");
      if (!saved) return;
      try {
        importBoardJson(saved, { skipHistory: true });
      } catch (error) {
        setStatus(`Saved board failed to load: ${error.message}`);
      }
    }

    async function copyText(text) {
      await navigator.clipboard.writeText(text);
      setStatus("Copied.");
    }

    function downloadJson() {
      const isMarkdown = state.exportMode === "debrief" || state.exportMode === "docs";
      const content = currentExportContent();
      downloadFile(content, `${slugify(state.title || "whiteboard")}.${isMarkdown ? "md" : "json"}`, isMarkdown ? "text/markdown" : "application/json");
    }

    function downloadHtmlBundle() {
      const title = state.title || "whiteboard";
      const slug = slugify(title);
      const boardJson = toBoardJson();
      const html = portableHtml(boardJson);
      downloadFile(boardJson, `${slug}.pipeflow.json`, "application/json");
      window.setTimeout(() => {
        downloadFile(html, `${slug}.pipeflow.html`, "text/html");
      }, 120);
      setStatus("Downloaded portable HTML bundle.");
    }

    function downloadFile(content, filename, type) {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    }

    function portableHtml(boardJson) {
      const clone = document.documentElement.cloneNode(true);
      clone.dataset.pipeflowPortable = "true";
      const titleEl = clone.querySelector("title");
      if (titleEl) titleEl.textContent = `${state.title || "PipeFlow"} - PipeFlow`;
      clone.querySelector(`#${starterScriptId}`)?.remove();
      clone.querySelector(`#${embeddedBoardScriptId}`)?.remove();
      clearPortableDynamicState(clone);

      const embedded = document.createElement("script");
      embedded.id = embeddedBoardScriptId;
      embedded.type = "application/json";
      embedded.textContent = `\n${escapeEmbeddedJson(boardJson)}\n  `;
      const appScript = clone.querySelector(`#${appScriptId}`);
      if (!appScript) throw new Error("Portable export failed: app script marker missing.");
      appScript.before(embedded);
      return `<!doctype html>\n${clone.outerHTML.replace(/[ \t]+$/gm, "")}\n`;
    }

    function clearPortableDynamicState(clone) {
      clone.querySelectorAll("textarea").forEach(textarea => {
        textarea.textContent = "";
        textarea.value = "";
      });
      clone.querySelectorAll("input").forEach(input => {
        if (input.type === "checkbox" || input.type === "radio") {
          input.removeAttribute("checked");
          return;
        }
        input.removeAttribute("value");
      });
      clone.querySelectorAll(".node").forEach(node => node.remove());
      const edgeClone = clone.querySelector("#edges");
      if (edgeClone) {
        [...edgeClone.children].forEach(child => {
          if (child.tagName.toLowerCase() !== "defs") child.remove();
        });
      }
      const minimapClone = clone.querySelector("#minimapSvg");
      if (minimapClone) minimapClone.textContent = "";
      const importErrorsClone = clone.querySelector("#importErrors");
      if (importErrorsClone) {
        importErrorsClone.hidden = true;
        importErrorsClone.textContent = "";
      }
      const statusClone = clone.querySelector("#status");
      if (statusClone) statusClone.textContent = "";
    }

    function currentExportContent() {
      if (state.exportMode === "debrief") return toDebriefMarkdown();
      if (state.exportMode === "docs") return toDocumentationMarkdown();
      if (state.exportMode === "json") return toBoardJson();
      return toMermaid();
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

    function setExportMode(mode) {
      state.exportMode = mode;
      updateExports({ immediate: true, force: true });
    }

    function setCoachingMode(mode) {
      state.ui.coachingMode = ["quiet", "full", "off"].includes(mode) ? mode : "quiet";
      renderNudges();
      saveUiState();
      setStatus(`Coaching ${state.ui.coachingMode}.`);
    }

    function setDensity(value) {
      state.ui.density = normalizeDensity(value);
      updateChromeUi();
      renderEdges();
      setStatus(`Density: ${optionLabel(state.ui.density)}.`);
    }

    function setLabelDisplay(value) {
      state.ui.labelDisplay = normalizeLabelDisplay(value);
      updateChromeUi();
      renderEdges();
      setStatus(`Labels: ${optionLabel(state.ui.labelDisplay)}.`);
    }

    function toggleSemanticEdges() {
      state.ui.showSemanticEdges = !state.ui.showSemanticEdges;
      updateChromeUi();
      setStatus(state.ui.showSemanticEdges ? "Semantic edges shown." : "Semantic edges hidden.");
    }

    function toggleAreaTint() {
      state.ui.showAreaTint = !state.ui.showAreaTint;
      updateChromeUi();
      setStatus(state.ui.showAreaTint ? "Area tint shown." : "Area tint hidden.");
    }

    function toggleFocusNeighborhood() {
      state.ui.focusNeighborhood = !state.ui.focusNeighborhood;
      render();
      setStatus(state.ui.focusNeighborhood ? "Focus path enabled." : "Focus path disabled.");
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

Postgres[source|postgres|replica] -batch-> Airflow DAG[orchestrate|airflow|dag] -batch-> raw_orders[table|snowflake|table] -> dbt Project[area|transformation|dbt|project] -> Dashboard[serve|looker|dashboard]

S3 Bucket[store|aws|s3-bucket] -event-> Snowpipe[ingest|snowflake|snowpipe] -loads-> Raw Orders[table|snowflake|table]

## Identity Syntax

Cards: Name[role|platform|object-kind]

Areas: Name[area|boundary-kind|platform|scope]

dbt Project[area|transformation|dbt|project] -builds-> stg_orders[table|dbt|model] -batch-> fct_orders[table|dbt|model]

Airflow DAG[orchestrate|airflow|dag] -runs-> extract_source[orchestrate|airflow|task] -runs-> load_raw[orchestrate|airflow|task]

Iceberg Orders[table|iceberg|table] -catalogs-> Glue Catalog[catalog|glue|catalog]

## Rich Data Engineering Flow

Producer API[source] -> Data Contract[contract] -> Contract Check[quality] -> Raw Landing[table] -> Catalog[catalog] -> BI Dashboard[serve]

## Edge Direction

Owner[catalog] -- Dataset[table]
Service A[compute] <-> Service B[compute]

## Orchestration Flow

Airflow DAG[orchestrate|airflow|dag] -> Extract Job[ingest] -batch-> raw_orders[table|snowflake|table] -> dbt Tests[quality|dbt|test] -> mart_orders[table|dbt|model]

## Node Types

- source
- contract
- ingest
- store
- compute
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
- -loads-> load/write responsibility
- -publishes-> publish boundary
- -materializes-> materialized model/table
- -queries-> query/read path
- -triggers-> trigger/event control
- -depends-> dependency
- -owns-> ownership or containment
- -runs-> orchestration execution
- -builds-> build responsibility, often dbt
- -tests-> test coverage or gating
- -monitors-> operational monitoring
- -governs-> governance/catalog/control
- -catalogs-> catalog registration or discovery
- -secures-> access control or masking
- -documents-> documentation or lineage
- -contracts-> contract obligation
- -belongs-> membership without implying flow
- <-> creates a bidirectional edge
- -- creates a no-arrow edge

## Tips

- Put one flow per line.
- Reuse the same node label to connect more edges to an existing card.
- Use table cards for schemas and grain once the design moves into modeling.
- Use areas for visual/system boundaries: domains, layers, platforms, warehouses, lakehouses, and ownership scopes.
- Use card detail boards for semantic objects: contracts, governance, catalogs, DAGs, metrics, and quality suites.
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
    document.getElementById("addArea").addEventListener("click", () => addNode("Area", "area", "", 70, 100, { width: 340, height: 280, details: { boundaryKind: "generic" } }));
    document.getElementById("addSourceArea").addEventListener("click", () => addNode("Source", "area", "", 50, 90, { width: 240, height: 520, details: { boundaryKind: "source", scope: "domain" } }));
    document.getElementById("addCloudArea").addEventListener("click", () => addNode("Cloud", "area", "", 310, 90, { width: 620, height: 520, details: { boundaryKind: "cloud", platform: "aws", scope: "account" } }));
    document.getElementById("addWarehouseArea").addEventListener("click", () => addNode("Data Warehouse", "area", "", 950, 90, { width: 560, height: 520, details: { boundaryKind: "warehouse", platform: "snowflake", scope: "database" } }));
    document.getElementById("autoLayout").addEventListener("click", autoLayout);
    document.getElementById("layoutSwimlanes").addEventListener("click", layoutSwimlanes);
    document.getElementById("layoutStar").addEventListener("click", layoutStarModel);
    document.getElementById("saveComponentPattern").addEventListener("click", saveSelectedComponentPattern);
    document.getElementById("showQuickAddDocs").addEventListener("click", showQuickAddDocs);
    document.getElementById("goOverview").addEventListener("click", exitToOverview);
    document.getElementById("toggleLeftPanel").addEventListener("click", toggleLeftPanel);
    document.getElementById("densitySelect").addEventListener("change", event => setDensity(event.target.value));
    document.getElementById("labelDisplaySelect").addEventListener("change", event => setLabelDisplay(event.target.value));
    document.getElementById("toggleSemanticEdges").addEventListener("click", toggleSemanticEdges);
    document.getElementById("toggleAreaTint").addEventListener("click", toggleAreaTint);
    document.getElementById("toggleFocusNeighborhood").addEventListener("click", toggleFocusNeighborhood);
    document.getElementById("toggleRightPanel").addEventListener("click", toggleRightPanel);
    document.getElementById("focusCanvas").addEventListener("click", toggleFocusCanvas);
    document.getElementById("fitBoard").addEventListener("click", fitBoard);
    document.getElementById("fitSelected").addEventListener("click", fitSelected);
    document.getElementById("undoAction").addEventListener("click", undoLastAction);
    document.getElementById("openPalette").addEventListener("click", openPalette);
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
              edges: state.edges,
              relationships: []
            }
          };
        } else {
          state.boards[state.activeAreaId] = {
            title: overviewNode(state.activeAreaId)?.label || "Detail Board",
            nodes: state.nodes,
            edges: state.edges,
            relationships: []
          };
        }
        state.relationships = [];
        state.selectedNodeId = null;
        state.selectedEdgeId = null;
        state.previewEdgeId = null;
        state.connectionOriginNodeId = null;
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
    document.getElementById("copyExport").addEventListener("click", () => copyText(currentExportContent()));
    document.getElementById("copyMermaid").addEventListener("click", () => copyText(toMermaid()));
    document.getElementById("copyHandoff").addEventListener("click", () => copyText(buildHandoffPrompt()));
    document.getElementById("copyCompactHandoff").addEventListener("click", () => copyText(buildCompactHandoffPrompt()));
    document.getElementById("presentationMode").addEventListener("click", togglePresentation);
    document.getElementById("buildHandoff").addEventListener("click", () => {
      exportText.value = buildHandoffPrompt();
      copyText(exportText.value);
    });
    document.getElementById("downloadJson").addEventListener("click", downloadJson);
    document.getElementById("downloadHtmlBundle").addEventListener("click", () => {
      try {
        downloadHtmlBundle();
      } catch (error) {
        setStatus(error.message || "Portable bundle export failed.");
      }
    });
    document.getElementById("themeSelect")?.addEventListener("change", event => applyTheme(event.target.value));

    document.getElementById("importJson").addEventListener("click", () => {
      try {
        reviewImportJson();
      } catch (error) {
        showImportErrors(error);
        setStatus("Import failed. See errors below.");
      }
    });
    document.getElementById("importText").addEventListener("input", () => {
      pendingImportReview = null;
      clearImportErrors();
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
    document.getElementById("paletteResults").addEventListener("click", event => {
      const button = event.target.closest("[data-command]");
      if (!button) return;
      const action = commandActions.find(item => item.id === button.dataset.command);
      if (!action) return;
      closePalette();
      action.run();
    });
    document.getElementById("paletteBackdrop").addEventListener("click", event => {
      if (event.target.id === "paletteBackdrop") closePalette();
    });
    document.getElementById("savedBoards").addEventListener("click", event => {
      const loadButton = event.target.closest("[data-load-saved]");
      if (loadButton) {
        const selected = savedBoards().find(item => item.id === loadButton.dataset.loadSaved);
        if (!selected) return;
        importBoardJson(JSON.stringify(selected.board));
        setStatus("Loaded saved board.");
        return;
      }
      const deleteButton = event.target.closest("[data-delete-saved]");
      if (deleteButton) {
        writeSavedBoards(savedBoards().filter(item => item.id !== deleteButton.dataset.deleteSaved));
        setStatus("Deleted saved board.");
      }
    });
    document.getElementById("customPatterns").addEventListener("click", event => {
      const patternButton = event.target.closest("[data-custom-pattern]");
      if (patternButton) {
        addCustomPattern(patternButton.dataset.customPattern);
        return;
      }
      const deleteButton = event.target.closest("[data-delete-pattern]");
      if (deleteButton) deleteCustomPattern(deleteButton.dataset.deletePattern);
    });

    edgesSvg.addEventListener("click", event => {
      const path = event.target.closest("[data-edge-id]");
      if (!path) return;
      event.stopPropagation();
      state.selectedEdgeId = path.dataset.edgeId;
      state.selectedNodeId = null;
      state.previewEdgeId = null;
      state.connectionOriginNodeId = null;
      render();
    });

    board.addEventListener("dblclick", event => {
      const nodeEl = event.target.closest(".node");
      if (!nodeEl || state.activeAreaId) return;
      const node = state.nodes.find(item => item.id === nodeEl.dataset.id);
      if (!isDetailCapableNode(node)) return;
      event.preventDefault();
      event.stopPropagation();
      enterDetailBoard(node.id);
    });

    board.addEventListener("mousedown", event => {
      if (event.button !== 0) return;
      const nodeEl = event.target.closest(".node");
      if (!nodeEl) return;
      const node = state.nodes.find(item => item.id === nodeEl.dataset.id);
      if (!node) return;
      if (event.detail > 1 && isDetailCapableNode(node) && !state.activeAreaId && !event.target.closest(".connect-handle") && !event.target.closest(".resize-handle")) {
        event.preventDefault();
        event.stopPropagation();
        enterDetailBoard(node.id);
        return;
      }
      if (event.target.closest(".connect-handle")) {
        event.preventDefault();
        event.stopPropagation();
        state.selectedNodeId = node.id;
        state.selectedEdgeId = null;
        state.previewEdgeId = null;
        state.connectionOriginNodeId = null;
        connectDrag = { from: node.id };
        render();
        return;
      }
      if (event.target.closest(".resize-handle")) {
        event.preventDefault();
        event.stopPropagation();
        state.selectedNodeId = node.id;
        state.selectedEdgeId = null;
        state.previewEdgeId = null;
        state.connectionOriginNodeId = null;
        resize = {
          id: node.id,
          startX: event.clientX,
          startY: event.clientY,
          width: nodeWidth(node),
          height: nodeHeight(node)
        };
        render();
        return;
      }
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

    document.addEventListener("mousemove", event => {
      if (resize) {
        const node = state.nodes.find(item => item.id === resize.id);
        if (!node) return;
        node.width = Math.max(minNodeWidth(node), resize.width + (event.clientX - resize.startX) / state.zoom);
        node.height = Math.max(minNodeHeight(node), resize.height + (event.clientY - resize.startY) / state.zoom);
        updateNodeDom(node);
        scheduleEdgesRender();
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
      scheduleEdgesRender();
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
      if (drag || resize) {
        if (edgeFrame) {
          window.cancelAnimationFrame(edgeFrame);
          edgeFrame = null;
        }
        const movedId = drag?.id || resize?.id;
        const moved = movedId ? state.nodes.find(item => item.id === movedId) : null;
        if (moved?.type === "area") {
          containedNodes(moved).forEach(child => updateNodeDom(child));
        } else if (moved) {
          updateNodeDom(moved);
        }
        renderEdges();
        scheduleMinimapRender();
        save();
      }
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
        state.previewEdgeId = null;
        state.connectionOriginNodeId = null;
        render();
      }
    });

    document.querySelectorAll("[data-sidebar-tab]").forEach(button => {
      button.addEventListener("click", () => applySidebarTab(button.dataset.sidebarTab));
    });
    document.querySelectorAll("[data-inspector-tab]").forEach(button => {
      button.addEventListener("click", () => applyInspectorTab(button.dataset.inspectorTab));
    });

    seedStarterSnapshots();
    loadUiState();
    syncTabUi();
    applyTheme(state.ui.theme || "campus-paper");
    renderCardLegend();
    renderInterviewTemplates();
    load();
    render();
    if (!state.nodes.length) {
      canvas.scrollLeft = 0;
      canvas.scrollTop = 0;
    }
