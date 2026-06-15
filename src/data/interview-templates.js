window.PIPEFLOW_INTERVIEW_TEMPLATES = {
  "tpl-warehouse-elt": {
    label: "Warehouse ELT",
    hint: "Sources → ingest → raw → dbt → serve → governance",
    board: {
      schemaVersion: 2,
      title: "Daily Warehouse ELT",
      nodes: [
        { id: "tpl_sources", label: "Source Systems", type: "area", notes: "Product DB, events, billing, CRM", x: 60, y: 90, width: 420, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "source", scope: "domain" } },
        { id: "tpl_ingest", label: "Extract & Load", type: "area", notes: "Connectors, orchestration, publish gate", x: 520, y: 90, width: 420, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "ingestion", platform: "fivetran" } },
        { id: "tpl_raw", label: "RAW Layer", type: "area", notes: "Immutable source-shaped landing", x: 980, y: 90, width: 380, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "warehouse", platform: "snowflake", layer: "raw" } },
        { id: "tpl_dbt", label: "dbt Transform", type: "area", notes: "Staging, intermediate, marts, tests", x: 1400, y: 90, width: 420, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "transformation", platform: "dbt" } },
        { id: "tpl_serve", label: "Serving", type: "area", notes: "Dashboards, metrics, exports", x: 1860, y: 90, width: 360, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "semantic", platform: "looker" } },
        { id: "tpl_gov", label: "Governance & Ops", type: "area", notes: "Catalog, monitors, contracts, backfill", x: 2260, y: 90, width: 360, height: 620, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "governance" } },
        { id: "tpl_contract", label: "Ingestion Contract", type: "contract", notes: "keys, watermarks, SLA", x: 120, y: 760, width: 260, height: 120, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { objectKind: "schema-contract" } }
      ],
      edges: [
        { id: "tpl_e1", from: "tpl_sources", to: "tpl_ingest", label: "extract", kind: "batch", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e2", from: "tpl_ingest", to: "tpl_raw", label: "loads", kind: "loads", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e3", from: "tpl_raw", to: "tpl_dbt", label: "builds", kind: "builds", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e4", from: "tpl_dbt", to: "tpl_serve", label: "serves", kind: "serves", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e5", from: "tpl_contract", to: "tpl_ingest", label: "governs", kind: "contracts", direction: "none", fromSide: "top", toSide: "bottom" }
      ],
      relationships: [],
      boards: {}
    }
  },
  "tpl-file-quarantine": {
    label: "File Ingest + Quarantine",
    hint: "SFTP landing → validate → accepted / quarantine",
    board: {
      schemaVersion: 2,
      title: "Partner File Ingestion",
      nodes: [
        { id: "tpl_sources", label: "Partner Files", type: "area", notes: "SFTP drop, manifest, checksum", x: 60, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "source" } },
        { id: "tpl_landing", label: "Landing & Validation", type: "area", notes: "Immutable landing, schema gate", x: 500, y: 90, width: 440, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "ingestion", layer: "raw-landing" } },
        { id: "tpl_wh", label: "Warehouse", type: "area", notes: "Accepted rows, quarantine audit", x: 980, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "warehouse", platform: "snowflake" } },
        { id: "tpl_transform", label: "Transform", type: "area", notes: "Typed staging and marts", x: 1420, y: 90, width: 380, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "transformation", platform: "dbt" } },
        { id: "tpl_serve", label: "Partner Outputs", type: "area", notes: "Accepted feed + quarantine report", x: 1840, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "serving" } },
        { id: "tpl_ops", label: "Ops & Governance", type: "area", notes: "Late files, re-send, reconciliation", x: 2240, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "governance" } }
      ],
      edges: [
        { id: "tpl_e1", from: "tpl_sources", to: "tpl_landing", label: "file drop", kind: "file", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e2", from: "tpl_landing", to: "tpl_wh", label: "loads", kind: "loads", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e3", from: "tpl_landing", to: "tpl_wh", label: "quarantine", kind: "quarantine", direction: "forward", fromSide: "bottom", toSide: "bottom" },
        { id: "tpl_e4", from: "tpl_wh", to: "tpl_transform", label: "builds", kind: "builds", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e5", from: "tpl_transform", to: "tpl_serve", label: "serves", kind: "serves", direction: "forward", fromSide: "right", toSide: "left" }
      ],
      relationships: [],
      boards: {}
    }
  },
  "tpl-cdc-warehouse": {
    label: "CDC to Warehouse",
    hint: "OLTP CDC → changelog → dedupe → marts",
    board: {
      schemaVersion: 2,
      title: "CDC Pipeline — PostgreSQL to Snowflake",
      nodes: [
        { id: "tpl_sources", label: "OLTP Sources", type: "area", notes: "PostgreSQL replicas, deletes, updates", x: 60, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "source", platform: "postgres" } },
        { id: "tpl_ingest", label: "CDC Ingest", type: "area", notes: "Debezium/DMS, snapshot + log", x: 500, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "ingestion", extractMode: "cdc" } },
        { id: "tpl_changelog", label: "Changelog Layer", type: "area", notes: "Append-only op + offset history", x: 940, y: 90, width: 420, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "warehouse", layer: "changelog" } },
        { id: "tpl_transform", label: "Transform", type: "area", notes: "Dedupe merge, SCD, marts", x: 1400, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "transformation" } },
        { id: "tpl_serve", label: "Serving", type: "area", notes: "Current-state marts and exports", x: 1840, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "semantic" } },
        { id: "tpl_ops", label: "Ops & Governance", type: "area", notes: "Replay, reconciliation, delete policy", x: 2240, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "governance" } }
      ],
      edges: [
        { id: "tpl_e1", from: "tpl_sources", to: "tpl_ingest", label: "cdc", kind: "cdc", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e2", from: "tpl_ingest", to: "tpl_changelog", label: "loads", kind: "loads", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e3", from: "tpl_changelog", to: "tpl_transform", label: "materializes", kind: "materializes", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e4", from: "tpl_transform", to: "tpl_serve", label: "serves", kind: "serves", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e5", from: "tpl_ops", to: "tpl_changelog", label: "replay", kind: "replay", direction: "forward", fromSide: "left", toSide: "bottom" }
      ],
      relationships: [],
      boards: {}
    }
  },
  "tpl-event-analytics": {
    label: "Event Analytics",
    hint: "Stream buffer → staging → sessions → marts",
    board: {
      schemaVersion: 2,
      title: "Clickstream Event Pipeline",
      nodes: [
        { id: "tpl_producers", label: "Event Producers", type: "area", notes: "App, web, mobile telemetry", x: 60, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "source", extractMode: "event" } },
        { id: "tpl_buffer", label: "Stream Buffer", type: "area", notes: "Kafka/MSK, schema registry", x: 500, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "streaming" } },
        { id: "tpl_raw", label: "Raw / Staging", type: "area", notes: "Deduped events, late arrival policy", x: 940, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "warehouse", layer: "staging" } },
        { id: "tpl_model", label: "Modeling", type: "area", notes: "Sessions, funnels, attribution", x: 1380, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "transformation" } },
        { id: "tpl_serve", label: "Analytics Serving", type: "area", notes: "Dashboards, experimentation", x: 1820, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "semantic" } },
        { id: "tpl_ops", label: "Ops & Quality", type: "area", notes: "Late data, volume monitors, restate", x: 2220, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "observability" } }
      ],
      edges: [
        { id: "tpl_e1", from: "tpl_producers", to: "tpl_buffer", label: "stream", kind: "stream", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e2", from: "tpl_buffer", to: "tpl_raw", label: "loads", kind: "loads", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e3", from: "tpl_raw", to: "tpl_model", label: "builds", kind: "builds", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e4", from: "tpl_model", to: "tpl_serve", label: "serves", kind: "serves", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e5", from: "tpl_ops", to: "tpl_model", label: "restate", kind: "restate", direction: "forward", fromSide: "left", toSide: "bottom" }
      ],
      relationships: [],
      boards: {}
    }
  },
  "tpl-lakehouse-ml": {
    label: "Lakehouse + ML",
    hint: "Medallion lakehouse with feature and model consumers",
    board: {
      schemaVersion: 2,
      title: "Lakehouse & ML Platform",
      nodes: [
        { id: "tpl_sources", label: "Source Systems", type: "area", notes: "DB, SaaS, events, files", x: 60, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "source" } },
        { id: "tpl_ingest", label: "Ingest & Landing", type: "area", notes: "CDC, connectors, streaming landing", x: 500, y: 90, width: 420, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "ingestion", platform: "aws" } },
        { id: "tpl_lake", label: "Lakehouse Medallion", type: "area", notes: "Bronze, silver, gold Delta tables", x: 960, y: 90, width: 460, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "lakehouse", platform: "databricks", layer: "bronze" } },
        { id: "tpl_etl", label: "ETL / Features", type: "area", notes: "Spark jobs, feature tables", x: 1460, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "transformation", layer: "features" } },
        { id: "tpl_consumers", label: "Consumers", type: "area", notes: "BI, reverse ETL, ML training/serving", x: 1900, y: 90, width: 400, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "serving" } },
        { id: "tpl_gov", label: "Governance", type: "area", notes: "Unity Catalog, lineage, contracts", x: 2340, y: 90, width: 360, height: 580, columns: "", grain: "", primaryKey: "", foreignKeys: "", timestamps: "", tests: "", details: { boundaryKind: "governance", platform: "unity-catalog" } }
      ],
      edges: [
        { id: "tpl_e1", from: "tpl_sources", to: "tpl_ingest", label: "extract", kind: "batch", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e2", from: "tpl_ingest", to: "tpl_lake", label: "loads", kind: "loads", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e3", from: "tpl_lake", to: "tpl_etl", label: "materializes", kind: "materializes", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e4", from: "tpl_etl", to: "tpl_consumers", label: "serves", kind: "serves", direction: "forward", fromSide: "right", toSide: "left" },
        { id: "tpl_e5", from: "tpl_gov", to: "tpl_lake", label: "governs", kind: "governs", direction: "none", fromSide: "left", toSide: "bottom" }
      ],
      relationships: [],
      boards: {}
    }
  }
};
