window.WHITEBOARD_STARTERS = {
  "sample-etl-lakehouse": {
    "label": "Sample ETL Pipeline (Lakehouse)",
    "board": {
      "title": "Sample ETL Pipeline (Lakehouse)",
      "nodes": [
        {
          "id": "area_source",
          "label": "Source",
          "type": "area",
          "notes": "",
          "x": 50,
          "y": 90,
          "width": 320,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "source",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_ingest",
          "label": "Extract + Landing",
          "type": "area",
          "notes": "",
          "x": 410,
          "y": 90,
          "width": 360,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "ingestion",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_aws",
          "label": "Cloud Lakehouse",
          "type": "area",
          "notes": "",
          "x": 810,
          "y": 90,
          "width": 980,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "warehouse",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_consumers",
          "label": "Consumers",
          "type": "area",
          "notes": "",
          "x": 1830,
          "y": 90,
          "width": 360,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "serving",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "src_operational_db",
          "label": "Operational DB",
          "type": "source",
          "notes": "OLTP tables or CDC export",
          "x": 100,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "CDC or batch SQL",
            "volume": "medium",
            "freshness": "daily/hourly",
            "schemaDrift": "",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "src_api_files",
          "label": "APIs / Files",
          "type": "source",
          "notes": "SaaS exports, CSV, JSON",
          "x": 100,
          "y": 420,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "API/file export",
            "volume": "low-medium",
            "freshness": "daily",
            "schemaDrift": "",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "ingest_batch",
          "label": "Batch Extract Jobs",
          "type": "ingest",
          "notes": "Scheduled pulls and landed files",
          "x": 455,
          "y": 260,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "scheduled",
            "retryPolicy": "retry with backoff",
            "replay": "reprocess landed files",
            "idempotencyKey": "",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "store_landing",
          "label": "S3 Landing Zone",
          "type": "store",
          "notes": "Raw immutable files by ingest date",
          "x": 860,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "raw landing",
            "loadPattern": "",
            "partitioning": "ingest_date",
            "retention": "long-term",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "transform_spark",
          "label": "Spark / Glue ETL",
          "type": "transform",
          "notes": "Clean, validate, write Iceberg",
          "x": 1080,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "framework": "Spark/Glue",
            "buildMode": "batch ETL",
            "dependencies": "",
            "freshness": "",
            "owner": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "catalog_glue",
          "label": "Glue Catalog",
          "type": "catalog",
          "notes": "Iceberg catalog and governance",
          "x": 1450,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "system": "Glue Catalog",
            "coverage": "Iceberg catalog and governance",
            "lineage": "curated lineage",
            "classification": "",
            "retention": "governed",
            "accessPolicy": "role-based access",
            "promotedToOverview": false
          }
        },
        {
          "id": "consumer_sql",
          "label": "Athena / Trino",
          "type": "serve",
          "notes": "SQL engines over Iceberg tables",
          "x": 1870,
          "y": 300,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "audience": "analysts/engineers",
            "access": "SQL",
            "refreshSla": "daily/hourly",
            "criticality": "",
            "owner": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "consumer_bi",
          "label": "BI / ML Consumers",
          "type": "serve",
          "notes": "Dashboards, notebooks, feature jobs",
          "x": 1870,
          "y": 500,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "audience": "BI and ML teams",
            "access": "BI/notebooks",
            "refreshSla": "daily",
            "criticality": "",
            "owner": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "promo_area_aws_lake_dw_bronze",
          "label": "bronze_raw",
          "type": "table",
          "notes": "raw source records or events",
          "x": 900,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per raw source record",
          "primaryKey": "record_id",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "bronze",
            "loadPattern": "append",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_aws",
            "promotedFromNode": "lake_dw_bronze"
          }
        },
        {
          "id": "promo_area_aws_lake_dw_silver",
          "label": "silver_clean",
          "type": "table",
          "notes": "deduped business entity or event",
          "x": 1125,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per clean entity/event",
          "primaryKey": "business_key",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "silver",
            "loadPattern": "merge or full refresh",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_aws",
            "promotedFromNode": "lake_dw_silver"
          }
        },
        {
          "id": "promo_area_aws_lake_dw_gold",
          "label": "gold_marts",
          "type": "table",
          "notes": "curated facts, dims, and aggregates",
          "x": 1350,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per business metric grain",
          "primaryKey": "date_key, metric_name",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "gold",
            "loadPattern": "batch",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_aws",
            "promotedFromNode": "lake_dw_gold"
          }
        },
        {
          "id": "promo_area_aws_lake_dw_metric",
          "label": "Gold Metrics",
          "type": "metric",
          "notes": "curated business metric definitions",
          "x": 1575,
          "y": 500,
          "width": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "definition": "Metrics over gold marts.",
            "numerator": "",
            "denominator": "",
            "dimensions": "date, dimensions",
            "owner": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_aws",
            "promotedFromNode": "lake_dw_metric"
          }
        }
      ],
      "edges": [
        {
          "id": "edge_db_extract",
          "from": "src_operational_db",
          "to": "ingest_batch",
          "label": "",
          "kind": "batch"
        },
        {
          "id": "edge_files_extract",
          "from": "src_api_files",
          "to": "ingest_batch",
          "label": "",
          "kind": "file"
        },
        {
          "id": "edge_extract_landing",
          "from": "ingest_batch",
          "to": "store_landing",
          "label": "load",
          "kind": "batch"
        },
        {
          "id": "edge_landing_spark",
          "from": "store_landing",
          "to": "transform_spark",
          "label": "",
          "kind": "batch"
        },
        {
          "id": "edge_spark_catalog",
          "from": "transform_spark",
          "to": "catalog_glue",
          "label": "register",
          "kind": "batch"
        },
        {
          "id": "edge_catalog_sql",
          "from": "catalog_glue",
          "to": "consumer_sql",
          "label": "serves",
          "kind": "flow"
        },
        {
          "id": "edge_catalog_bi",
          "from": "catalog_glue",
          "to": "consumer_bi",
          "label": "serves",
          "kind": "flow"
        },
        {
          "id": "edge_spark_bronze",
          "from": "transform_spark",
          "to": "promo_area_aws_lake_dw_bronze",
          "label": "write",
          "kind": "batch"
        },
        {
          "id": "edge_bronze_silver",
          "from": "promo_area_aws_lake_dw_bronze",
          "to": "promo_area_aws_lake_dw_silver",
          "label": "clean",
          "kind": "batch"
        },
        {
          "id": "edge_silver_gold",
          "from": "promo_area_aws_lake_dw_silver",
          "to": "promo_area_aws_lake_dw_gold",
          "label": "curate",
          "kind": "batch"
        },
        {
          "id": "edge_gold_metric",
          "from": "promo_area_aws_lake_dw_gold",
          "to": "promo_area_aws_lake_dw_metric",
          "label": "defines",
          "kind": "flow"
        },
        {
          "id": "edge_gold_catalog",
          "from": "promo_area_aws_lake_dw_gold",
          "to": "catalog_glue",
          "label": "register",
          "kind": "flow"
        }
      ],
      "boards": {
        "area_source": {
          "title": "Source Detail",
          "nodes": [
            {
              "id": "lake_src_tables_area",
              "label": "Source Tables",
              "type": "area",
              "notes": "Operational entities.",
              "x": 70,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "source",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_src_orders",
              "label": "Orders",
              "type": "table",
              "notes": "source order table",
              "x": 110,
              "y": 170,
              "width": 320,
              "height": 220,
              "columns": "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_src_products",
              "label": "Products",
              "type": "table",
              "notes": "source product table",
              "x": 110,
              "y": 430,
              "width": 320,
              "height": 210,
              "columns": "product_id string\nproduct_name string\nupdated_at timestamp",
              "grain": "one row per product",
              "primaryKey": "product_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_src_access",
              "label": "Access Pattern",
              "type": "source",
              "notes": "read replica, CDC, file export, API, or queue",
              "x": 670,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "backend/data",
                "access": "read replica",
                "volume": "small-medium",
                "freshness": "daily/hourly",
                "schemaDrift": "managed by migrations",
                "sensitivity": "customer identifiers",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_src_contract",
              "label": "Extract Contract",
              "type": "contract",
              "notes": "watermark, keys, schema drift, replay",
              "x": 970,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "keys, watermarks, required fields",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "daily/hourly",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "lake_src_e_orders_access",
              "from": "lake_src_orders",
              "to": "lake_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "lake_src_e_products_access",
              "from": "lake_src_products",
              "to": "lake_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "lake_src_e_access_contract",
              "from": "lake_src_access",
              "to": "lake_src_contract",
              "label": "",
              "kind": "batch"
            }
          ]
        },
        "area_ingest": {
          "title": "Batch Ingestion Detail",
          "nodes": [
            {
              "id": "lake_ingest_contract_area",
              "label": "Ingestion Contract",
              "type": "contract",
              "notes": "What the source must provide.",
              "x": 70,
              "y": 90,
              "width": 430,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_ingest_runtime_area",
              "label": "Runtime",
              "type": "area",
              "notes": "How movement is triggered and retried.",
              "x": 540,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "ingestion",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_ingest_ops_area",
              "label": "Failure + Replay",
              "type": "area",
              "notes": "Operational recovery paths.",
              "x": 1100,
              "y": 90,
              "width": 500,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "observability",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_ingest_source_contract",
              "label": "Source Contract",
              "type": "contract",
              "notes": "keys, watermarks, file naming",
              "x": 120,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "scheduled",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_ingest_runner",
              "label": "Extract Job",
              "type": "ingest",
              "notes": "extract, land, record run state",
              "x": 610,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "schedule": "scheduled",
                "retryPolicy": "retry with backoff",
                "replay": "backfill by date or watermark",
                "idempotencyKey": "run_id + source key",
                "failureMode": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_ingest_state",
              "label": "Run Metadata",
              "type": "table",
              "notes": "watermarks and run history",
              "x": 610,
              "y": 410,
              "width": 330,
              "height": 220,
              "columns": "run_id string\nsource_name string\nwatermark_from timestamp\nwatermark_to timestamp\nstatus string",
              "grain": "one row per extract run",
              "primaryKey": "run_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "metadata",
                "loadPattern": "append/update",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_ingest_failure",
              "label": "Failure Policy",
              "type": "monitor",
              "notes": "alert, retry, backfill, or quarantine",
              "x": 1160,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "job failure, stale source, row-count anomaly",
                "severity": "warn/fail",
                "owner": "",
                "action": "notify owner and preserve replay path",
                "channel": "Slack or incident channel",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "lake_ingest_e_contract_runner",
              "from": "lake_ingest_source_contract",
              "to": "lake_ingest_runner",
              "label": "batch",
              "kind": "batch"
            },
            {
              "id": "lake_ingest_e_runner_state",
              "from": "lake_ingest_runner",
              "to": "lake_ingest_state",
              "label": "run state",
              "kind": "batch"
            },
            {
              "id": "lake_ingest_e_failure_runner",
              "from": "lake_ingest_failure",
              "to": "lake_ingest_runner",
              "label": "monitors",
              "kind": "flow"
            }
          ]
        },
        "area_aws": {
          "title": "Lakehouse Medallion Detail",
          "nodes": [
            {
              "id": "lake_dw_bronze_area",
              "label": "Bronze",
              "type": "area",
              "notes": "Raw immutable or lightly parsed records.",
              "x": 60,
              "y": 80,
              "width": 430,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_dw_silver_area",
              "label": "Silver",
              "type": "area",
              "notes": "Clean, validated, deduplicated entities.",
              "x": 530,
              "y": 80,
              "width": 430,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_dw_gold_area",
              "label": "Gold",
              "type": "area",
              "notes": "Business-facing marts and metrics.",
              "x": 1000,
              "y": 80,
              "width": 520,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "lake_dw_ops_area",
              "label": "Governance + Quality",
              "type": "catalog",
              "notes": "Catalog, permissions, tests.",
              "x": 1560,
              "y": 80,
              "width": 480,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "system": "Governance + Quality",
                "coverage": "Catalog, permissions, tests.",
                "lineage": "curated lineage",
                "classification": "",
                "retention": "governed",
                "accessPolicy": "role-based access",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_dw_bronze",
              "label": "bronze_raw",
              "type": "table",
              "notes": "raw source records or events",
              "x": 110,
              "y": 210,
              "width": 330,
              "height": 260,
              "columns": "record_id string\nsource_name string\npayload variant\n_ingested_at timestamp\n_batch_id string",
              "grain": "one row per raw source record",
              "primaryKey": "record_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: record_id",
              "details": {
                "owner": "",
                "layer": "bronze",
                "loadPattern": "append",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_dw_silver",
              "label": "silver_clean",
              "type": "table",
              "notes": "deduped business entity or event",
              "x": 580,
              "y": 210,
              "width": 340,
              "height": 260,
              "columns": "business_key string\nevent_time timestamp\nis_valid boolean\nupdated_at timestamp",
              "grain": "one row per clean entity/event",
              "primaryKey": "business_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: business_key; unique: business_key",
              "details": {
                "owner": "",
                "layer": "silver",
                "loadPattern": "merge or full refresh",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_dw_gold",
              "label": "gold_marts",
              "type": "table",
              "notes": "curated facts, dims, and aggregates",
              "x": 1060,
              "y": 190,
              "width": 360,
              "height": 270,
              "columns": "date_key date\nmetric_name string\nmetric_value number\n_dimension_keys string",
              "grain": "one row per business metric grain",
              "primaryKey": "date_key, metric_name",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: date_key; not_null: metric_name",
              "details": {
                "owner": "",
                "layer": "gold",
                "loadPattern": "batch",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_dw_metric",
              "label": "Gold Metrics",
              "type": "metric",
              "notes": "curated business metric definitions",
              "x": 1080,
              "y": 510,
              "width": 300,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Metrics over gold marts.",
                "numerator": "",
                "denominator": "",
                "dimensions": "date, dimensions",
                "owner": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_dw_catalog",
              "label": "Catalog + Governance",
              "type": "catalog",
              "notes": "table discovery and access control",
              "x": 1620,
              "y": 210,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "system": "Catalog + Governance",
                "coverage": "table discovery and access control",
                "lineage": "curated lineage",
                "classification": "",
                "retention": "governed",
                "accessPolicy": "role-based access",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_dw_monitor",
              "label": "Quality + Freshness",
              "type": "quality",
              "notes": "freshness, uniqueness, volume checks",
              "x": 1620,
              "y": 430,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "checks": "freshness or quality failure",
                "gate": "warn/fail based on criticality",
                "severity": "warn/fail",
                "targetScope": "tables/models",
                "owner": "",
                "action": "notify owner",
                "channel": "Slack",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "lake_dw_e_bronze_silver",
              "from": "lake_dw_bronze",
              "to": "lake_dw_silver",
              "label": "clean",
              "kind": "batch"
            },
            {
              "id": "lake_dw_e_silver_gold",
              "from": "lake_dw_silver",
              "to": "lake_dw_gold",
              "label": "curate",
              "kind": "batch"
            },
            {
              "id": "lake_dw_e_gold_metric",
              "from": "lake_dw_gold",
              "to": "lake_dw_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "lake_dw_e_gold_catalog",
              "from": "lake_dw_gold",
              "to": "lake_dw_catalog",
              "label": "register",
              "kind": "flow"
            },
            {
              "id": "lake_dw_e_tests_gold",
              "from": "lake_dw_monitor",
              "to": "lake_dw_gold",
              "label": "tests",
              "kind": "flow"
            }
          ]
        },
        "area_consumers": {
          "title": "Serving Detail",
          "nodes": [
            {
              "id": "lake_serve_mart",
              "label": "Gold Mart",
              "type": "table",
              "notes": "analytics-ready table",
              "x": 110,
              "y": 240,
              "width": 330,
              "height": 230,
              "columns": "date_key date\nmetric_value number",
              "grain": "one row per reporting grain",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "daily by 8am",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_serve_metric",
              "label": "Metric Definition",
              "type": "metric",
              "notes": "business metric",
              "x": 520,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Business-approved metric.",
                "numerator": "metric_value",
                "denominator": "",
                "dimensions": "date, product",
                "owner": "analytics",
                "promotedToOverview": true
              }
            },
            {
              "id": "lake_serve_dashboard",
              "label": "BI Dashboard",
              "type": "serve",
              "notes": "BI consumer surface",
              "x": 860,
              "y": 220,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "audience": "business analysts",
                "access": "BI",
                "refreshSla": "daily by 8am",
                "criticality": "medium",
                "owner": "analytics",
                "promotedToOverview": false
              }
            },
            {
              "id": "lake_serve_status",
              "label": "Freshness Status",
              "type": "monitor",
              "notes": "user-visible stale data policy",
              "x": 860,
              "y": 450,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "stale source or failed build",
                "severity": "warn",
                "owner": "",
                "action": "label dashboard freshness",
                "channel": "dashboard status",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "lake_serve_e_mart_metric",
              "from": "lake_serve_mart",
              "to": "lake_serve_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "lake_serve_e_metric_dash",
              "from": "lake_serve_metric",
              "to": "lake_serve_dashboard",
              "label": "exposes",
              "kind": "flow"
            },
            {
              "id": "lake_serve_e_status_dash",
              "from": "lake_serve_status",
              "to": "lake_serve_dashboard",
              "label": "labels",
              "kind": "flow"
            }
          ]
        }
      }
    }
  },
  "sample-elt-pipeline": {
    "label": "Sample ELT Pipeline",
    "board": {
      "title": "Sample ELT Pipeline",
      "nodes": [
        {
          "id": "area_source",
          "label": "Source",
          "type": "area",
          "notes": "",
          "x": 50,
          "y": 90,
          "width": 320,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "source",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_ingest",
          "label": "Extract + Load",
          "type": "area",
          "notes": "",
          "x": 410,
          "y": 90,
          "width": 360,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "ingestion",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_snowflake",
          "label": "Data Warehouse",
          "type": "area",
          "notes": "",
          "x": 810,
          "y": 90,
          "width": 920,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "warehouse",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_consumers",
          "label": "Consumers",
          "type": "area",
          "notes": "",
          "x": 1770,
          "y": 90,
          "width": 340,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "serving",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "src_postgres",
          "label": "PostgreSQL",
          "type": "source",
          "notes": "OLTP source with updated_at",
          "x": 100,
          "y": 180,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "read replica",
            "volume": "small-medium",
            "freshness": "daily/hourly",
            "schemaDrift": "migration-managed",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "src_saas",
          "label": "SaaS APIs",
          "type": "source",
          "notes": "Managed connector candidate",
          "x": 100,
          "y": 340,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "API connector",
            "volume": "low",
            "freshness": "daily",
            "schemaDrift": "vendor-controlled",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "src_s3",
          "label": "S3 / CSV Files",
          "type": "source",
          "notes": "Small file exports",
          "x": 100,
          "y": 500,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "S3 file events",
            "volume": "low",
            "freshness": "daily",
            "schemaDrift": "",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "ingest_airflow",
          "label": "Airflow Extract",
          "type": "ingest",
          "notes": "watermark + look-back window",
          "x": 455,
          "y": 180,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "daily/hourly",
            "retryPolicy": "retry with backoff",
            "replay": "rerun watermark window",
            "idempotencyKey": "business key + updated_at",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "ingest_fivetran",
          "label": "Fivetran / Connector",
          "type": "ingest",
          "notes": "API pagination, retries, schema drift",
          "x": 455,
          "y": 340,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "managed sync",
            "retryPolicy": "managed",
            "replay": "connector resync",
            "idempotencyKey": "",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "ingest_snowpipe",
          "label": "Snowpipe",
          "type": "ingest",
          "notes": "S3 event notification -> SQS",
          "x": 455,
          "y": 500,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "event-triggered",
            "retryPolicy": "managed",
            "replay": "reload file",
            "idempotencyKey": "",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "warehouse_platform",
          "label": "Snowflake Warehouse",
          "type": "store",
          "notes": "raw, modeled, and serving layers",
          "x": 870,
          "y": 180,
          "width": 230,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "warehouse",
            "loadPattern": "ELT",
            "partitioning": "",
            "retention": "",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "serve_bi",
          "label": "BI Dashboard",
          "type": "serve",
          "notes": "SQL-first consumer surface",
          "x": 1825,
          "y": 340,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "audience": "business analysts",
            "access": "BI/SQL",
            "refreshSla": "daily by 8am",
            "criticality": "",
            "owner": "analytics",
            "promotedToOverview": false
          }
        },
        {
          "id": "promo_area_snowflake_elt_dw_raw_orders",
          "label": "raw_orders",
          "type": "table",
          "notes": "append-only source records",
          "x": 920,
          "y": 430,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per source record loaded",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "raw",
            "loadPattern": "append",
            "freshness": "daily or hourly",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "elt_dw_raw_orders"
          }
        },
        {
          "id": "promo_area_snowflake_elt_dw_fct_orders",
          "label": "fct_orders",
          "type": "table",
          "notes": "order fact",
          "x": 1145,
          "y": 430,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per order",
          "primaryKey": "order_id",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "fact",
            "loadPattern": "full refresh from staging",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "elt_dw_fct_orders"
          }
        },
        {
          "id": "promo_area_snowflake_elt_dw_mart_daily_sales",
          "label": "mart_daily_sales",
          "type": "table",
          "notes": "business-facing sales mart",
          "x": 1370,
          "y": 430,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per day",
          "primaryKey": "date_key",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "mart",
            "loadPattern": "",
            "freshness": "daily by reporting SLA",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "elt_dw_mart_daily_sales"
          }
        },
        {
          "id": "promo_area_snowflake_elt_dw_metric_revenue",
          "label": "Gross Revenue",
          "type": "metric",
          "notes": "sum of order revenue",
          "x": 1370,
          "y": 610,
          "width": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "definition": "Sum of order_total.",
            "numerator": "sum(order_total)",
            "denominator": "",
            "dimensions": "date, product",
            "owner": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "elt_dw_metric_revenue"
          }
        }
      ],
      "edges": [
        {
          "id": "edge_pg_airflow",
          "from": "src_postgres",
          "to": "ingest_airflow",
          "label": "",
          "kind": "batch"
        },
        {
          "id": "edge_api_fivetran",
          "from": "src_saas",
          "to": "ingest_fivetran",
          "label": "",
          "kind": "api"
        },
        {
          "id": "edge_s3_snowpipe",
          "from": "src_s3",
          "to": "ingest_snowpipe",
          "label": "",
          "kind": "file"
        },
        {
          "id": "edge_airflow_wh",
          "from": "ingest_airflow",
          "to": "warehouse_platform",
          "label": "append",
          "kind": "batch"
        },
        {
          "id": "edge_fivetran_wh",
          "from": "ingest_fivetran",
          "to": "warehouse_platform",
          "label": "load",
          "kind": "api"
        },
        {
          "id": "edge_snowpipe_wh",
          "from": "ingest_snowpipe",
          "to": "warehouse_platform",
          "label": "copy",
          "kind": "event"
        },
        {
          "id": "edge_wh_raw",
          "from": "warehouse_platform",
          "to": "promo_area_snowflake_elt_dw_raw_orders",
          "label": "lands",
          "kind": "batch"
        },
        {
          "id": "edge_raw_fact",
          "from": "promo_area_snowflake_elt_dw_raw_orders",
          "to": "promo_area_snowflake_elt_dw_fct_orders",
          "label": "model",
          "kind": "batch"
        },
        {
          "id": "edge_fact_mart",
          "from": "promo_area_snowflake_elt_dw_fct_orders",
          "to": "promo_area_snowflake_elt_dw_mart_daily_sales",
          "label": "aggregate",
          "kind": "batch"
        },
        {
          "id": "edge_mart_metric",
          "from": "promo_area_snowflake_elt_dw_mart_daily_sales",
          "to": "promo_area_snowflake_elt_dw_metric_revenue",
          "label": "defines",
          "kind": "flow"
        },
        {
          "id": "edge_metric_bi",
          "from": "promo_area_snowflake_elt_dw_metric_revenue",
          "to": "serve_bi",
          "label": "serves",
          "kind": "flow"
        }
      ],
      "boards": {
        "area_source": {
          "title": "Source Detail",
          "nodes": [
            {
              "id": "elt_src_tables_area",
              "label": "Source Tables",
              "type": "area",
              "notes": "Operational entities.",
              "x": 70,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "source",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_src_orders",
              "label": "Orders",
              "type": "table",
              "notes": "source order table",
              "x": 110,
              "y": 170,
              "width": 320,
              "height": 220,
              "columns": "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_src_products",
              "label": "Products",
              "type": "table",
              "notes": "source product table",
              "x": 110,
              "y": 430,
              "width": 320,
              "height": 210,
              "columns": "product_id string\nproduct_name string\nupdated_at timestamp",
              "grain": "one row per product",
              "primaryKey": "product_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_src_access",
              "label": "Access Pattern",
              "type": "source",
              "notes": "read replica, CDC, file export, API, or queue",
              "x": 670,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "backend/data",
                "access": "read replica",
                "volume": "small-medium",
                "freshness": "daily/hourly",
                "schemaDrift": "managed by migrations",
                "sensitivity": "customer identifiers",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_src_contract",
              "label": "Extract Contract",
              "type": "contract",
              "notes": "watermark, keys, schema drift, replay",
              "x": 970,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "keys, watermarks, required fields",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "daily/hourly",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "elt_src_e_orders_access",
              "from": "elt_src_orders",
              "to": "elt_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "elt_src_e_products_access",
              "from": "elt_src_products",
              "to": "elt_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "elt_src_e_access_contract",
              "from": "elt_src_access",
              "to": "elt_src_contract",
              "label": "",
              "kind": "batch"
            }
          ]
        },
        "area_ingest": {
          "title": "Batch Ingestion Detail",
          "nodes": [
            {
              "id": "elt_ingest_contract_area",
              "label": "Ingestion Contract",
              "type": "contract",
              "notes": "What the source must provide.",
              "x": 70,
              "y": 90,
              "width": 430,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_ingest_runtime_area",
              "label": "Runtime",
              "type": "area",
              "notes": "How movement is triggered and retried.",
              "x": 540,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "ingestion",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_ingest_ops_area",
              "label": "Failure + Replay",
              "type": "area",
              "notes": "Operational recovery paths.",
              "x": 1100,
              "y": 90,
              "width": 500,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "observability",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_ingest_source_contract",
              "label": "Source Contract",
              "type": "contract",
              "notes": "keys, watermarks, file naming",
              "x": 120,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "scheduled",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_ingest_runner",
              "label": "Extract Job",
              "type": "ingest",
              "notes": "extract, land, record run state",
              "x": 610,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "schedule": "scheduled",
                "retryPolicy": "retry with backoff",
                "replay": "backfill by date or watermark",
                "idempotencyKey": "run_id + source key",
                "failureMode": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_ingest_state",
              "label": "Run Metadata",
              "type": "table",
              "notes": "watermarks and run history",
              "x": 610,
              "y": 410,
              "width": 330,
              "height": 220,
              "columns": "run_id string\nsource_name string\nwatermark_from timestamp\nwatermark_to timestamp\nstatus string",
              "grain": "one row per extract run",
              "primaryKey": "run_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "metadata",
                "loadPattern": "append/update",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_ingest_failure",
              "label": "Failure Policy",
              "type": "monitor",
              "notes": "alert, retry, backfill, or quarantine",
              "x": 1160,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "job failure, stale source, row-count anomaly",
                "severity": "warn/fail",
                "owner": "",
                "action": "notify owner and preserve replay path",
                "channel": "Slack or incident channel",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "elt_ingest_e_contract_runner",
              "from": "elt_ingest_source_contract",
              "to": "elt_ingest_runner",
              "label": "batch",
              "kind": "batch"
            },
            {
              "id": "elt_ingest_e_runner_state",
              "from": "elt_ingest_runner",
              "to": "elt_ingest_state",
              "label": "run state",
              "kind": "batch"
            },
            {
              "id": "elt_ingest_e_failure_runner",
              "from": "elt_ingest_failure",
              "to": "elt_ingest_runner",
              "label": "monitors",
              "kind": "flow"
            }
          ]
        },
        "area_snowflake": {
          "title": "Data Warehouse Detail",
          "nodes": [
            {
              "id": "elt_dw_raw_area",
              "label": "Raw",
              "type": "area",
              "notes": "Source records as loaded.",
              "x": 60,
              "y": 80,
              "width": 360,
              "height": 680,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_dw_stg_area",
              "label": "Staging",
              "type": "area",
              "notes": "Rename, cast, deduplicate.",
              "x": 460,
              "y": 80,
              "width": 360,
              "height": 680,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_dw_star_area",
              "label": "Dimensional Model",
              "type": "area",
              "notes": "Facts and dimensions.",
              "x": 860,
              "y": 80,
              "width": 760,
              "height": 680,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_dw_mart_area",
              "label": "Metrics + Marts",
              "type": "area",
              "notes": "Business-facing outputs.",
              "x": 1660,
              "y": 80,
              "width": 500,
              "height": 680,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "elt_dw_raw_orders",
              "label": "raw_orders",
              "type": "table",
              "notes": "append-only source records",
              "x": 100,
              "y": 180,
              "width": 300,
              "height": 230,
              "columns": "order_id string\ncustomer_id string\norder_total number\nupdated_at timestamp\n_ingested_at timestamp",
              "grain": "one row per source record loaded",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "updated_at, _ingested_at",
              "tests": "not_null: order_id; not_null: _ingested_at",
              "details": {
                "owner": "",
                "layer": "raw",
                "loadPattern": "append",
                "freshness": "daily or hourly",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_dw_stg_orders",
              "label": "stg_orders",
              "type": "table",
              "notes": "clean latest order state",
              "x": 500,
              "y": 180,
              "width": 310,
              "height": 240,
              "columns": "order_id string\ncustomer_id string\norder_total number\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "customer_id",
              "timestamps": "created_at, updated_at",
              "tests": "not_null: order_id; unique: order_id",
              "details": {
                "owner": "",
                "layer": "staging",
                "loadPattern": "dedup latest from raw",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_dw_fct_orders",
              "label": "fct_orders",
              "type": "table",
              "notes": "order fact",
              "x": 1060,
              "y": 290,
              "width": 360,
              "height": 270,
              "columns": "order_id string\ndate_key date\ncustomer_key string\nproduct_key string\norder_total number",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "date_key, customer_key, product_key",
              "timestamps": "",
              "tests": "not_null: order_id; unique: order_id; relationships: date_key, customer_key, product_key",
              "details": {
                "owner": "",
                "layer": "fact",
                "loadPattern": "full refresh from staging",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_dw_dim_date",
              "label": "dim_date",
              "type": "table",
              "notes": "calendar dimension",
              "x": 900,
              "y": 140,
              "width": 280,
              "height": 210,
              "columns": "date_key date\nmonth_start_date date\nyear number",
              "grain": "one row per calendar date",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: date_key; unique: date_key",
              "details": {
                "owner": "",
                "layer": "dimension",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_dw_dim_product",
              "label": "dim_product",
              "type": "table",
              "notes": "product dimension",
              "x": 1260,
              "y": 140,
              "width": 300,
              "height": 220,
              "columns": "product_key string\nproduct_id string\nproduct_name string\ncategory string",
              "grain": "one row per product",
              "primaryKey": "product_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: product_key; unique: product_key",
              "details": {
                "owner": "",
                "layer": "dimension",
                "loadPattern": "snapshot or full refresh",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_dw_mart_daily_sales",
              "label": "mart_daily_sales",
              "type": "table",
              "notes": "business-facing sales mart",
              "x": 1700,
              "y": 210,
              "width": 330,
              "height": 230,
              "columns": "date_key date\norder_count number\ngross_revenue number",
              "grain": "one row per day",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: date_key; unique: date_key",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "daily by reporting SLA",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_dw_metric_revenue",
              "label": "Gross Revenue",
              "type": "metric",
              "notes": "sum of order revenue",
              "x": 1700,
              "y": 520,
              "width": 280,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Sum of order_total.",
                "numerator": "sum(order_total)",
                "denominator": "",
                "dimensions": "date, product",
                "owner": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_dw_monitor",
              "label": "dbt Tests + Freshness",
              "type": "quality",
              "notes": "freshness, unique, relationships",
              "x": 980,
              "y": 610,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "checks": "freshness or dbt test failure",
                "gate": "warn/fail based on criticality",
                "severity": "warn or fail",
                "targetScope": "tables/models",
                "owner": "",
                "action": "investigate load or model",
                "channel": "Slack",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "elt_dw_e_raw_stg",
              "from": "elt_dw_raw_orders",
              "to": "elt_dw_stg_orders",
              "label": "dedup/cast",
              "kind": "batch"
            },
            {
              "id": "elt_dw_e_stg_fact",
              "from": "elt_dw_stg_orders",
              "to": "elt_dw_fct_orders",
              "label": "model",
              "kind": "batch"
            },
            {
              "id": "elt_dw_e_date_fact",
              "from": "elt_dw_dim_date",
              "to": "elt_dw_fct_orders",
              "label": "date_key",
              "kind": "flow"
            },
            {
              "id": "elt_dw_e_product_fact",
              "from": "elt_dw_dim_product",
              "to": "elt_dw_fct_orders",
              "label": "product_key",
              "kind": "flow"
            },
            {
              "id": "elt_dw_e_fact_mart",
              "from": "elt_dw_fct_orders",
              "to": "elt_dw_mart_daily_sales",
              "label": "aggregate",
              "kind": "batch"
            },
            {
              "id": "elt_dw_e_mart_metric",
              "from": "elt_dw_mart_daily_sales",
              "to": "elt_dw_metric_revenue",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "elt_dw_e_tests_fact",
              "from": "elt_dw_monitor",
              "to": "elt_dw_fct_orders",
              "label": "tests",
              "kind": "flow"
            }
          ]
        },
        "area_consumers": {
          "title": "Serving Detail",
          "nodes": [
            {
              "id": "elt_serve_mart",
              "label": "Gold Mart",
              "type": "table",
              "notes": "analytics-ready table",
              "x": 110,
              "y": 240,
              "width": 330,
              "height": 230,
              "columns": "date_key date\nmetric_value number",
              "grain": "one row per reporting grain",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "daily by 8am",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_serve_metric",
              "label": "Metric Definition",
              "type": "metric",
              "notes": "business metric",
              "x": 520,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Business-approved metric.",
                "numerator": "metric_value",
                "denominator": "",
                "dimensions": "date, product",
                "owner": "analytics",
                "promotedToOverview": true
              }
            },
            {
              "id": "elt_serve_dashboard",
              "label": "BI Dashboard",
              "type": "serve",
              "notes": "BI consumer surface",
              "x": 860,
              "y": 220,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "audience": "business analysts",
                "access": "BI",
                "refreshSla": "daily by 8am",
                "criticality": "medium",
                "owner": "analytics",
                "promotedToOverview": false
              }
            },
            {
              "id": "elt_serve_status",
              "label": "Freshness Status",
              "type": "monitor",
              "notes": "user-visible stale data policy",
              "x": 860,
              "y": 450,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "stale source or failed build",
                "severity": "warn",
                "owner": "",
                "action": "label dashboard freshness",
                "channel": "dashboard status",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "elt_serve_e_mart_metric",
              "from": "elt_serve_mart",
              "to": "elt_serve_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "elt_serve_e_metric_dash",
              "from": "elt_serve_metric",
              "to": "elt_serve_dashboard",
              "label": "exposes",
              "kind": "flow"
            },
            {
              "id": "elt_serve_e_status_dash",
              "from": "elt_serve_status",
              "to": "elt_serve_dashboard",
              "label": "labels",
              "kind": "flow"
            }
          ]
        }
      }
    }
  },
  "sample-streaming-snowflake": {
    "label": "Sample Streaming Pipeline Snowflake",
    "board": {
      "title": "Sample Streaming Pipeline Snowflake",
      "nodes": [
        {
          "id": "area_source",
          "label": "Source",
          "type": "area",
          "notes": "",
          "x": 50,
          "y": 90,
          "width": 330,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "source",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_stream",
          "label": "Cloud / Stream",
          "type": "area",
          "notes": "",
          "x": 420,
          "y": 90,
          "width": 700,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "ingestion",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_snowflake",
          "label": "Data Warehouse",
          "type": "area",
          "notes": "",
          "x": 1160,
          "y": 90,
          "width": 980,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "warehouse",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_consumers",
          "label": "Consumers",
          "type": "area",
          "notes": "",
          "x": 2180,
          "y": 90,
          "width": 340,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "serving",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "src_app",
          "label": "Application Events",
          "type": "source",
          "notes": "JSON user and product events",
          "x": 100,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "HTTP event producer",
            "volume": "streaming",
            "freshness": "near real-time",
            "schemaDrift": "versioned events",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "src_service",
          "label": "Backend Service",
          "type": "source",
          "notes": "subscription and account events",
          "x": 100,
          "y": 430,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "event emitter",
            "volume": "streaming",
            "freshness": "near real-time",
            "schemaDrift": "",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "stream_kinesis",
          "label": "Kinesis Data Streams",
          "type": "ingest",
          "notes": "managed event buffer",
          "x": 470,
          "y": 260,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "continuous",
            "retryPolicy": "",
            "replay": "retention window",
            "idempotencyKey": "event_id",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "stream_snowpipe",
          "label": "Snowpipe Streaming",
          "type": "ingest",
          "notes": "continuous Snowflake ingest",
          "x": 760,
          "y": 260,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "continuous",
            "retryPolicy": "managed",
            "replay": "stream replay by offset",
            "idempotencyKey": "",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "store_dlq",
          "label": "DLQ / Error Events",
          "type": "store",
          "notes": "invalid payloads and retry failures",
          "x": 760,
          "y": 500,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "error landing",
            "loadPattern": "",
            "partitioning": "",
            "retention": "short-medium",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "warehouse_stream",
          "label": "Snowflake Event Models",
          "type": "store",
          "notes": "raw events, tasks, event marts",
          "x": 1220,
          "y": 210,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "warehouse",
            "loadPattern": "streaming ingest + warehouse models",
            "partitioning": "",
            "retention": "",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "serve_realtime",
          "label": "Operational Dashboard",
          "type": "serve",
          "notes": "near-real-time event reporting",
          "x": 2230,
          "y": 330,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "audience": "ops and analysts",
            "access": "BI",
            "refreshSla": "near real-time",
            "criticality": "",
            "owner": "data",
            "promotedToOverview": false
          }
        },
        {
          "id": "promo_area_snowflake_stream_dw_raw_events",
          "label": "raw_events",
          "type": "table",
          "notes": "events as received",
          "x": 1260,
          "y": 440,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per received event",
          "primaryKey": "event_id",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "raw",
            "loadPattern": "streaming append",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "stream_dw_raw_events"
          }
        },
        {
          "id": "promo_area_snowflake_stream_dw_stg_events",
          "label": "stg_events",
          "type": "table",
          "notes": "typed and deduped valid events",
          "x": 1485,
          "y": 440,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per valid event",
          "primaryKey": "event_id",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "staging",
            "loadPattern": "streams/tasks or batch micro-model",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "stream_dw_stg_events"
          }
        },
        {
          "id": "promo_area_snowflake_stream_dw_event_metrics",
          "label": "event_metrics",
          "type": "table",
          "notes": "event aggregates for analysis",
          "x": 1710,
          "y": 440,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per event type per day",
          "primaryKey": "event_date, event_type",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "mart",
            "loadPattern": "",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "stream_dw_event_metrics"
          }
        },
        {
          "id": "promo_area_snowflake_stream_dw_metric",
          "label": "Engagement Metrics",
          "type": "metric",
          "notes": "counts and rates over valid events",
          "x": 1710,
          "y": 620,
          "width": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "definition": "Event counts and engagement rates.",
            "numerator": "event_count",
            "denominator": "",
            "dimensions": "event_type, date",
            "owner": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_snowflake",
            "promotedFromNode": "stream_dw_metric"
          }
        }
      ],
      "edges": [
        {
          "id": "edge_app_kinesis",
          "from": "src_app",
          "to": "stream_kinesis",
          "label": "",
          "kind": "stream"
        },
        {
          "id": "edge_service_kinesis",
          "from": "src_service",
          "to": "stream_kinesis",
          "label": "",
          "kind": "stream"
        },
        {
          "id": "edge_kinesis_snowpipe",
          "from": "stream_kinesis",
          "to": "stream_snowpipe",
          "label": "",
          "kind": "stream"
        },
        {
          "id": "edge_snowpipe_wh",
          "from": "stream_snowpipe",
          "to": "warehouse_stream",
          "label": "load",
          "kind": "stream"
        },
        {
          "id": "edge_snowpipe_dlq",
          "from": "stream_snowpipe",
          "to": "store_dlq",
          "label": "errors",
          "kind": "stream"
        },
        {
          "id": "edge_wh_raw_events",
          "from": "warehouse_stream",
          "to": "promo_area_snowflake_stream_dw_raw_events",
          "label": "lands",
          "kind": "stream"
        },
        {
          "id": "edge_raw_stg_events",
          "from": "promo_area_snowflake_stream_dw_raw_events",
          "to": "promo_area_snowflake_stream_dw_stg_events",
          "label": "dedup/cast",
          "kind": "batch"
        },
        {
          "id": "edge_stg_event_metrics",
          "from": "promo_area_snowflake_stream_dw_stg_events",
          "to": "promo_area_snowflake_stream_dw_event_metrics",
          "label": "aggregate",
          "kind": "batch"
        },
        {
          "id": "edge_event_metrics_metric",
          "from": "promo_area_snowflake_stream_dw_event_metrics",
          "to": "promo_area_snowflake_stream_dw_metric",
          "label": "defines",
          "kind": "flow"
        },
        {
          "id": "edge_metric_dash",
          "from": "promo_area_snowflake_stream_dw_metric",
          "to": "serve_realtime",
          "label": "exposes",
          "kind": "flow"
        }
      ],
      "boards": {
        "area_source": {
          "title": "Source Detail",
          "nodes": [
            {
              "id": "stream_src_tables_area",
              "label": "Source Tables",
              "type": "area",
              "notes": "Operational entities.",
              "x": 70,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "source",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_src_orders",
              "label": "Orders",
              "type": "table",
              "notes": "source order table",
              "x": 110,
              "y": 170,
              "width": 320,
              "height": 220,
              "columns": "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_src_products",
              "label": "Products",
              "type": "table",
              "notes": "source product table",
              "x": 110,
              "y": 430,
              "width": 320,
              "height": 210,
              "columns": "product_id string\nproduct_name string\nupdated_at timestamp",
              "grain": "one row per product",
              "primaryKey": "product_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_src_access",
              "label": "Access Pattern",
              "type": "source",
              "notes": "read replica, CDC, file export, API, or queue",
              "x": 670,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "backend/data",
                "access": "read replica",
                "volume": "small-medium",
                "freshness": "daily/hourly",
                "schemaDrift": "managed by migrations",
                "sensitivity": "customer identifiers",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_src_contract",
              "label": "Extract Contract",
              "type": "contract",
              "notes": "watermark, keys, schema drift, replay",
              "x": 970,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "keys, watermarks, required fields",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "daily/hourly",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "stream_src_e_orders_access",
              "from": "stream_src_orders",
              "to": "stream_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "stream_src_e_products_access",
              "from": "stream_src_products",
              "to": "stream_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "stream_src_e_access_contract",
              "from": "stream_src_access",
              "to": "stream_src_contract",
              "label": "",
              "kind": "batch"
            }
          ]
        },
        "area_stream": {
          "title": "Streaming Ingestion Detail",
          "nodes": [
            {
              "id": "stream_ingest_contract_area",
              "label": "Ingestion Contract",
              "type": "contract",
              "notes": "What the source must provide.",
              "x": 70,
              "y": 90,
              "width": 430,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_ingest_runtime_area",
              "label": "Runtime",
              "type": "area",
              "notes": "How movement is triggered and retried.",
              "x": 540,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "ingestion",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_ingest_ops_area",
              "label": "Failure + Replay",
              "type": "area",
              "notes": "Operational recovery paths.",
              "x": 1100,
              "y": 90,
              "width": 500,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "observability",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_ingest_source_contract",
              "label": "Source Contract",
              "type": "contract",
              "notes": "event schema, event_id, ordering",
              "x": 120,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "continuous",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_ingest_runner",
              "label": "Stream Consumer",
              "type": "ingest",
              "notes": "consume, validate, deliver",
              "x": 610,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "schedule": "continuous",
                "retryPolicy": "retry with backoff",
                "replay": "offset-based replay",
                "idempotencyKey": "event_id",
                "failureMode": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_ingest_state",
              "label": "Offset / Checkpoint State",
              "type": "table",
              "notes": "consumer offsets and checkpoints",
              "x": 610,
              "y": 410,
              "width": 330,
              "height": 220,
              "columns": "consumer_name string\npartition_id string\noffset number\nupdated_at timestamp",
              "grain": "one row per consumer partition",
              "primaryKey": "consumer_name, partition_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "metadata",
                "loadPattern": "append/update",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_ingest_failure",
              "label": "Failure Policy",
              "type": "monitor",
              "notes": "alert, retry, backfill, or quarantine",
              "x": 1160,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "lag, DLQ growth, malformed event spike",
                "severity": "warn/fail",
                "owner": "",
                "action": "notify owner and preserve replay path",
                "channel": "Slack or incident channel",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "stream_ingest_e_contract_runner",
              "from": "stream_ingest_source_contract",
              "to": "stream_ingest_runner",
              "label": "stream",
              "kind": "stream"
            },
            {
              "id": "stream_ingest_e_runner_state",
              "from": "stream_ingest_runner",
              "to": "stream_ingest_state",
              "label": "run state",
              "kind": "batch"
            },
            {
              "id": "stream_ingest_e_failure_runner",
              "from": "stream_ingest_failure",
              "to": "stream_ingest_runner",
              "label": "monitors",
              "kind": "flow"
            }
          ]
        },
        "area_snowflake": {
          "title": "Event Warehouse Detail",
          "nodes": [
            {
              "id": "stream_dw_raw_area",
              "label": "Raw Events",
              "type": "area",
              "notes": "Received events as loaded.",
              "x": 60,
              "y": 80,
              "width": 420,
              "height": 640,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_dw_stg_area",
              "label": "Typed Events",
              "type": "area",
              "notes": "Validate, cast, deduplicate.",
              "x": 520,
              "y": 80,
              "width": 420,
              "height": 640,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_dw_metric_area",
              "label": "Metrics",
              "type": "area",
              "notes": "Event-derived marts and metrics.",
              "x": 980,
              "y": 80,
              "width": 520,
              "height": 640,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_dw_ops_area",
              "label": "Observability",
              "type": "area",
              "notes": "Lag, DLQ, malformed payloads.",
              "x": 1540,
              "y": 80,
              "width": 460,
              "height": 640,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "observability",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "stream_dw_raw_events",
              "label": "raw_events",
              "type": "table",
              "notes": "events as received",
              "x": 110,
              "y": 190,
              "width": 340,
              "height": 280,
              "columns": "event_id string\nevent_type string\nuser_id string\nevent_ts timestamp\npayload variant\n_ingested_at timestamp",
              "grain": "one row per received event",
              "primaryKey": "event_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: event_id",
              "details": {
                "owner": "",
                "layer": "raw",
                "loadPattern": "streaming append",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_dw_stg_events",
              "label": "stg_events",
              "type": "table",
              "notes": "typed and deduped valid events",
              "x": 570,
              "y": 190,
              "width": 340,
              "height": 270,
              "columns": "event_id string\nevent_type string\nuser_id string\nevent_ts timestamp\nis_valid boolean",
              "grain": "one row per valid event",
              "primaryKey": "event_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: event_id; unique: event_id",
              "details": {
                "owner": "",
                "layer": "staging",
                "loadPattern": "streams/tasks or batch micro-model",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_dw_event_metrics",
              "label": "event_metrics",
              "type": "table",
              "notes": "event aggregates for analysis",
              "x": 1040,
              "y": 190,
              "width": 350,
              "height": 250,
              "columns": "event_date date\nevent_type string\nevent_count number\nunique_users number",
              "grain": "one row per event type per day",
              "primaryKey": "event_date, event_type",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: event_date; not_null: event_type",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_dw_metric",
              "label": "Engagement Metrics",
              "type": "metric",
              "notes": "counts and rates over valid events",
              "x": 1070,
              "y": 500,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Event counts and engagement rates.",
                "numerator": "event_count",
                "denominator": "",
                "dimensions": "event_type, date",
                "owner": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_dw_monitor",
              "label": "Lag + Quality Monitor",
              "type": "monitor",
              "notes": "lag, malformed events, DLQ growth",
              "x": 1600,
              "y": 260,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "lag or invalid event spike",
                "severity": "warn/fail",
                "owner": "",
                "action": "inspect stream and DLQ",
                "channel": "Slack",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "stream_dw_e_raw_stg",
              "from": "stream_dw_raw_events",
              "to": "stream_dw_stg_events",
              "label": "dedup/cast",
              "kind": "batch"
            },
            {
              "id": "stream_dw_e_stg_metrics",
              "from": "stream_dw_stg_events",
              "to": "stream_dw_event_metrics",
              "label": "aggregate",
              "kind": "batch"
            },
            {
              "id": "stream_dw_e_metrics_metric",
              "from": "stream_dw_event_metrics",
              "to": "stream_dw_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "stream_dw_e_monitor_raw",
              "from": "stream_dw_monitor",
              "to": "stream_dw_raw_events",
              "label": "tests",
              "kind": "flow"
            }
          ]
        },
        "area_consumers": {
          "title": "Serving Detail",
          "nodes": [
            {
              "id": "stream_serve_mart",
              "label": "Gold Mart",
              "type": "table",
              "notes": "analytics-ready table",
              "x": 110,
              "y": 240,
              "width": 330,
              "height": 230,
              "columns": "date_key date\nmetric_value number",
              "grain": "one row per reporting grain",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "daily by 8am",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_serve_metric",
              "label": "Metric Definition",
              "type": "metric",
              "notes": "business metric",
              "x": 520,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Business-approved metric.",
                "numerator": "metric_value",
                "denominator": "",
                "dimensions": "date, product",
                "owner": "analytics",
                "promotedToOverview": true
              }
            },
            {
              "id": "stream_serve_dashboard",
              "label": "BI Dashboard",
              "type": "serve",
              "notes": "BI consumer surface",
              "x": 860,
              "y": 220,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "audience": "business analysts",
                "access": "BI",
                "refreshSla": "daily by 8am",
                "criticality": "medium",
                "owner": "analytics",
                "promotedToOverview": false
              }
            },
            {
              "id": "stream_serve_status",
              "label": "Freshness Status",
              "type": "monitor",
              "notes": "user-visible stale data policy",
              "x": 860,
              "y": 450,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "stale source or failed build",
                "severity": "warn",
                "owner": "",
                "action": "label dashboard freshness",
                "channel": "dashboard status",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "stream_serve_e_mart_metric",
              "from": "stream_serve_mart",
              "to": "stream_serve_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "stream_serve_e_metric_dash",
              "from": "stream_serve_metric",
              "to": "stream_serve_dashboard",
              "label": "exposes",
              "kind": "flow"
            },
            {
              "id": "stream_serve_e_status_dash",
              "from": "stream_serve_status",
              "to": "stream_serve_dashboard",
              "label": "labels",
              "kind": "flow"
            }
          ]
        }
      }
    }
  },
  "sample-streaming-lakehouse-aws": {
    "label": "Sample Streaming Pipeline Lakehouse / AWS",
    "board": {
      "title": "Sample Streaming Pipeline Lakehouse / AWS",
      "nodes": [
        {
          "id": "area_source",
          "label": "Source",
          "type": "area",
          "notes": "",
          "x": 50,
          "y": 90,
          "width": 330,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "source",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_stream",
          "label": "Cloud / Stream",
          "type": "area",
          "notes": "",
          "x": 420,
          "y": 90,
          "width": 780,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "ingestion",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_lakehouse",
          "label": "Cloud Lakehouse",
          "type": "area",
          "notes": "",
          "x": 1240,
          "y": 90,
          "width": 980,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "warehouse",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "area_consumers",
          "label": "Consumers",
          "type": "area",
          "notes": "",
          "x": 2260,
          "y": 90,
          "width": 340,
          "height": 700,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "areaKind": "serving",
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": ""
          }
        },
        {
          "id": "src_app",
          "label": "Application Events",
          "type": "source",
          "notes": "JSON events from apps/services",
          "x": 100,
          "y": 300,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "access": "event producer",
            "volume": "streaming",
            "freshness": "near real-time",
            "schemaDrift": "",
            "sensitivity": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "stream_kinesis",
          "label": "Kinesis / MSK",
          "type": "ingest",
          "notes": "managed stream buffer",
          "x": 470,
          "y": 250,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "schedule": "continuous",
            "retryPolicy": "",
            "replay": "retention window",
            "idempotencyKey": "event_id",
            "failureMode": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "stream_flink",
          "label": "Flink / Spark Streaming",
          "type": "transform",
          "notes": "parse, validate, enrich events",
          "x": 780,
          "y": 250,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "framework": "Flink/Spark",
            "buildMode": "streaming",
            "dependencies": "",
            "freshness": "",
            "owner": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "store_s3_raw",
          "label": "S3 Raw Events",
          "type": "store",
          "notes": "durable raw event landing",
          "x": 780,
          "y": 520,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "raw landing",
            "loadPattern": "",
            "partitioning": "event_date",
            "retention": "long-term",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "lakehouse_platform",
          "label": "Iceberg Lakehouse",
          "type": "store",
          "notes": "bronze, silver, gold Iceberg tables",
          "x": 1300,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "layer": "lakehouse",
            "loadPattern": "streaming + batch curation",
            "partitioning": "",
            "retention": "",
            "freshness": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "catalog",
          "label": "Glue Catalog",
          "type": "catalog",
          "notes": "catalog and governance",
          "x": 1840,
          "y": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "system": "Glue Catalog",
            "coverage": "catalog and governance",
            "lineage": "curated lineage",
            "classification": "",
            "retention": "governed",
            "accessPolicy": "role-based access",
            "promotedToOverview": false
          }
        },
        {
          "id": "serve_athena",
          "label": "Athena / Trino",
          "type": "serve",
          "notes": "SQL over Iceberg tables",
          "x": 2310,
          "y": 330,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "audience": "analysts/engineers",
            "access": "SQL",
            "refreshSla": "near real-time/hourly",
            "criticality": "",
            "owner": "",
            "promotedToOverview": false
          }
        },
        {
          "id": "promo_area_lakehouse_sl_dw_bronze",
          "label": "bronze_raw",
          "type": "table",
          "notes": "raw source records or events",
          "x": 1320,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per raw source record",
          "primaryKey": "record_id",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "bronze",
            "loadPattern": "append",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_lakehouse",
            "promotedFromNode": "sl_dw_bronze"
          }
        },
        {
          "id": "promo_area_lakehouse_sl_dw_silver",
          "label": "silver_clean",
          "type": "table",
          "notes": "deduped business entity or event",
          "x": 1545,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per clean entity/event",
          "primaryKey": "business_key",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "silver",
            "loadPattern": "merge or full refresh",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_lakehouse",
            "promotedFromNode": "sl_dw_silver"
          }
        },
        {
          "id": "promo_area_lakehouse_sl_dw_gold",
          "label": "gold_marts",
          "type": "table",
          "notes": "curated facts, dims, and aggregates",
          "x": 1770,
          "y": 500,
          "width": 190,
          "height": 120,
          "columns": "",
          "grain": "one row per business metric grain",
          "primaryKey": "date_key, metric_name",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "owner": "",
            "layer": "gold",
            "loadPattern": "batch",
            "freshness": "",
            "partitioning": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_lakehouse",
            "promotedFromNode": "sl_dw_gold"
          }
        },
        {
          "id": "promo_area_lakehouse_sl_dw_metric",
          "label": "Gold Metrics",
          "type": "metric",
          "notes": "curated business metric definitions",
          "x": 1770,
          "y": 650,
          "width": 220,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "details": {
            "definition": "Metrics over gold marts.",
            "numerator": "",
            "denominator": "",
            "dimensions": "date, dimensions",
            "owner": "",
            "promotedToOverview": true,
            "promotedFromArea": "area_lakehouse",
            "promotedFromNode": "sl_dw_metric"
          }
        }
      ],
      "edges": [
        {
          "id": "edge_app_stream",
          "from": "src_app",
          "to": "stream_kinesis",
          "label": "",
          "kind": "stream"
        },
        {
          "id": "edge_stream_flink",
          "from": "stream_kinesis",
          "to": "stream_flink",
          "label": "",
          "kind": "stream"
        },
        {
          "id": "edge_flink_raw",
          "from": "stream_flink",
          "to": "store_s3_raw",
          "label": "raw copy",
          "kind": "stream"
        },
        {
          "id": "edge_flink_lakehouse",
          "from": "stream_flink",
          "to": "lakehouse_platform",
          "label": "write",
          "kind": "stream"
        },
        {
          "id": "edge_catalog_athena",
          "from": "catalog",
          "to": "serve_athena",
          "label": "serves",
          "kind": "flow"
        },
        {
          "id": "edge_lakehouse_bronze",
          "from": "lakehouse_platform",
          "to": "promo_area_lakehouse_sl_dw_bronze",
          "label": "write",
          "kind": "stream"
        },
        {
          "id": "edge_bronze_silver",
          "from": "promo_area_lakehouse_sl_dw_bronze",
          "to": "promo_area_lakehouse_sl_dw_silver",
          "label": "clean",
          "kind": "batch"
        },
        {
          "id": "edge_silver_gold",
          "from": "promo_area_lakehouse_sl_dw_silver",
          "to": "promo_area_lakehouse_sl_dw_gold",
          "label": "aggregate",
          "kind": "batch"
        },
        {
          "id": "edge_gold_metric",
          "from": "promo_area_lakehouse_sl_dw_gold",
          "to": "promo_area_lakehouse_sl_dw_metric",
          "label": "defines",
          "kind": "flow"
        },
        {
          "id": "edge_gold_catalog",
          "from": "promo_area_lakehouse_sl_dw_gold",
          "to": "catalog",
          "label": "register",
          "kind": "flow"
        }
      ],
      "boards": {
        "area_source": {
          "title": "Source Detail",
          "nodes": [
            {
              "id": "sl_src_tables_area",
              "label": "Source Tables",
              "type": "area",
              "notes": "Operational entities.",
              "x": 70,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "source",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_src_orders",
              "label": "Orders",
              "type": "table",
              "notes": "source order table",
              "x": 110,
              "y": 170,
              "width": 320,
              "height": 220,
              "columns": "order_id string\ncustomer_id string\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_src_products",
              "label": "Products",
              "type": "table",
              "notes": "source product table",
              "x": 110,
              "y": 430,
              "width": 320,
              "height": 210,
              "columns": "product_id string\nproduct_name string\nupdated_at timestamp",
              "grain": "one row per product",
              "primaryKey": "product_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "source",
                "loadPattern": "",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_src_access",
              "label": "Access Pattern",
              "type": "source",
              "notes": "read replica, CDC, file export, API, or queue",
              "x": 670,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "backend/data",
                "access": "read replica",
                "volume": "small-medium",
                "freshness": "daily/hourly",
                "schemaDrift": "managed by migrations",
                "sensitivity": "customer identifiers",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_src_contract",
              "label": "Extract Contract",
              "type": "contract",
              "notes": "watermark, keys, schema drift, replay",
              "x": 970,
              "y": 250,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "keys, watermarks, required fields",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "daily/hourly",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "sl_src_e_orders_access",
              "from": "sl_src_orders",
              "to": "sl_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "sl_src_e_products_access",
              "from": "sl_src_products",
              "to": "sl_src_access",
              "label": "",
              "kind": "flow"
            },
            {
              "id": "sl_src_e_access_contract",
              "from": "sl_src_access",
              "to": "sl_src_contract",
              "label": "",
              "kind": "batch"
            }
          ]
        },
        "area_stream": {
          "title": "Streaming Ingestion Detail",
          "nodes": [
            {
              "id": "sl_ingest_contract_area",
              "label": "Ingestion Contract",
              "type": "contract",
              "notes": "What the source must provide.",
              "x": 70,
              "y": 90,
              "width": 430,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_ingest_runtime_area",
              "label": "Runtime",
              "type": "area",
              "notes": "How movement is triggered and retried.",
              "x": 540,
              "y": 90,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "ingestion",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_ingest_ops_area",
              "label": "Failure + Replay",
              "type": "area",
              "notes": "Operational recovery paths.",
              "x": 1100,
              "y": 90,
              "width": 500,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "observability",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_ingest_source_contract",
              "label": "Source Contract",
              "type": "contract",
              "notes": "event schema, event_id, ordering",
              "x": 120,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "schemaPolicy": "versioned schema or source contract",
                "changePolicy": "breaking changes require review",
                "producer": "source owner",
                "consumer": "data platform",
                "sensitivity": "",
                "sla": "continuous",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_ingest_runner",
              "label": "Stream Consumer",
              "type": "ingest",
              "notes": "consume, validate, deliver",
              "x": 610,
              "y": 190,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "schedule": "continuous",
                "retryPolicy": "retry with backoff",
                "replay": "offset-based replay",
                "idempotencyKey": "event_id",
                "failureMode": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_ingest_state",
              "label": "Offset / Checkpoint State",
              "type": "table",
              "notes": "consumer offsets and checkpoints",
              "x": 610,
              "y": 410,
              "width": 330,
              "height": 220,
              "columns": "consumer_name string\npartition_id string\noffset number\nupdated_at timestamp",
              "grain": "one row per consumer partition",
              "primaryKey": "consumer_name, partition_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "metadata",
                "loadPattern": "append/update",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_ingest_failure",
              "label": "Failure Policy",
              "type": "monitor",
              "notes": "alert, retry, backfill, or quarantine",
              "x": 1160,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "lag, DLQ growth, malformed event spike",
                "severity": "warn/fail",
                "owner": "",
                "action": "notify owner and preserve replay path",
                "channel": "Slack or incident channel",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "sl_ingest_e_contract_runner",
              "from": "sl_ingest_source_contract",
              "to": "sl_ingest_runner",
              "label": "stream",
              "kind": "stream"
            },
            {
              "id": "sl_ingest_e_runner_state",
              "from": "sl_ingest_runner",
              "to": "sl_ingest_state",
              "label": "run state",
              "kind": "batch"
            },
            {
              "id": "sl_ingest_e_failure_runner",
              "from": "sl_ingest_failure",
              "to": "sl_ingest_runner",
              "label": "monitors",
              "kind": "flow"
            }
          ]
        },
        "area_lakehouse": {
          "title": "Lakehouse Medallion Detail",
          "nodes": [
            {
              "id": "sl_dw_bronze_area",
              "label": "Bronze",
              "type": "area",
              "notes": "Raw immutable or lightly parsed records.",
              "x": 60,
              "y": 80,
              "width": 430,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_dw_silver_area",
              "label": "Silver",
              "type": "area",
              "notes": "Clean, validated, deduplicated entities.",
              "x": 530,
              "y": 80,
              "width": 430,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_dw_gold_area",
              "label": "Gold",
              "type": "area",
              "notes": "Business-facing marts and metrics.",
              "x": 1000,
              "y": 80,
              "width": 520,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "areaKind": "warehouse",
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": ""
              }
            },
            {
              "id": "sl_dw_ops_area",
              "label": "Governance + Quality",
              "type": "catalog",
              "notes": "Catalog, permissions, tests.",
              "x": 1560,
              "y": 80,
              "width": 480,
              "height": 660,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "system": "Governance + Quality",
                "coverage": "Catalog, permissions, tests.",
                "lineage": "curated lineage",
                "classification": "",
                "retention": "governed",
                "accessPolicy": "role-based access",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_dw_bronze",
              "label": "bronze_raw",
              "type": "table",
              "notes": "raw source records or events",
              "x": 110,
              "y": 210,
              "width": 330,
              "height": 260,
              "columns": "record_id string\nsource_name string\npayload variant\n_ingested_at timestamp\n_batch_id string",
              "grain": "one row per raw source record",
              "primaryKey": "record_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: record_id",
              "details": {
                "owner": "",
                "layer": "bronze",
                "loadPattern": "append",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_dw_silver",
              "label": "silver_clean",
              "type": "table",
              "notes": "deduped business entity or event",
              "x": 580,
              "y": 210,
              "width": 340,
              "height": 260,
              "columns": "business_key string\nevent_time timestamp\nis_valid boolean\nupdated_at timestamp",
              "grain": "one row per clean entity/event",
              "primaryKey": "business_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: business_key; unique: business_key",
              "details": {
                "owner": "",
                "layer": "silver",
                "loadPattern": "merge or full refresh",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_dw_gold",
              "label": "gold_marts",
              "type": "table",
              "notes": "curated facts, dims, and aggregates",
              "x": 1060,
              "y": 190,
              "width": 360,
              "height": 270,
              "columns": "date_key date\nmetric_name string\nmetric_value number\n_dimension_keys string",
              "grain": "one row per business metric grain",
              "primaryKey": "date_key, metric_name",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "not_null: date_key; not_null: metric_name",
              "details": {
                "owner": "",
                "layer": "gold",
                "loadPattern": "batch",
                "freshness": "",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_dw_metric",
              "label": "Gold Metrics",
              "type": "metric",
              "notes": "curated business metric definitions",
              "x": 1080,
              "y": 510,
              "width": 300,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Metrics over gold marts.",
                "numerator": "",
                "denominator": "",
                "dimensions": "date, dimensions",
                "owner": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_dw_catalog",
              "label": "Catalog + Governance",
              "type": "catalog",
              "notes": "table discovery and access control",
              "x": 1620,
              "y": 210,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "system": "Catalog + Governance",
                "coverage": "table discovery and access control",
                "lineage": "curated lineage",
                "classification": "",
                "retention": "governed",
                "accessPolicy": "role-based access",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_dw_monitor",
              "label": "Quality + Freshness",
              "type": "quality",
              "notes": "freshness, uniqueness, volume checks",
              "x": 1620,
              "y": 430,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "checks": "freshness or quality failure",
                "gate": "warn/fail based on criticality",
                "severity": "warn/fail",
                "targetScope": "tables/models",
                "owner": "",
                "action": "notify owner",
                "channel": "Slack",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "sl_dw_e_bronze_silver",
              "from": "sl_dw_bronze",
              "to": "sl_dw_silver",
              "label": "clean",
              "kind": "batch"
            },
            {
              "id": "sl_dw_e_silver_gold",
              "from": "sl_dw_silver",
              "to": "sl_dw_gold",
              "label": "curate",
              "kind": "batch"
            },
            {
              "id": "sl_dw_e_gold_metric",
              "from": "sl_dw_gold",
              "to": "sl_dw_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "sl_dw_e_gold_catalog",
              "from": "sl_dw_gold",
              "to": "sl_dw_catalog",
              "label": "register",
              "kind": "flow"
            },
            {
              "id": "sl_dw_e_tests_gold",
              "from": "sl_dw_monitor",
              "to": "sl_dw_gold",
              "label": "tests",
              "kind": "flow"
            }
          ]
        },
        "area_consumers": {
          "title": "Serving Detail",
          "nodes": [
            {
              "id": "sl_serve_mart",
              "label": "Gold Mart",
              "type": "table",
              "notes": "analytics-ready table",
              "x": 110,
              "y": 240,
              "width": 330,
              "height": 230,
              "columns": "date_key date\nmetric_value number",
              "grain": "one row per reporting grain",
              "primaryKey": "date_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "owner": "",
                "layer": "mart",
                "loadPattern": "",
                "freshness": "daily by 8am",
                "partitioning": "",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_serve_metric",
              "label": "Metric Definition",
              "type": "metric",
              "notes": "business metric",
              "x": 520,
              "y": 240,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "definition": "Business-approved metric.",
                "numerator": "metric_value",
                "denominator": "",
                "dimensions": "date, product",
                "owner": "analytics",
                "promotedToOverview": true
              }
            },
            {
              "id": "sl_serve_dashboard",
              "label": "BI Dashboard",
              "type": "serve",
              "notes": "BI consumer surface",
              "x": 860,
              "y": 220,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "audience": "business analysts",
                "access": "BI",
                "refreshSla": "daily by 8am",
                "criticality": "medium",
                "owner": "analytics",
                "promotedToOverview": false
              }
            },
            {
              "id": "sl_serve_status",
              "label": "Freshness Status",
              "type": "monitor",
              "notes": "user-visible stale data policy",
              "x": 860,
              "y": 450,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "details": {
                "condition": "stale source or failed build",
                "severity": "warn",
                "owner": "",
                "action": "label dashboard freshness",
                "channel": "dashboard status",
                "promotedToOverview": false
              }
            }
          ],
          "edges": [
            {
              "id": "sl_serve_e_mart_metric",
              "from": "sl_serve_mart",
              "to": "sl_serve_metric",
              "label": "defines",
              "kind": "flow"
            },
            {
              "id": "sl_serve_e_metric_dash",
              "from": "sl_serve_metric",
              "to": "sl_serve_dashboard",
              "label": "exposes",
              "kind": "flow"
            },
            {
              "id": "sl_serve_e_status_dash",
              "from": "sl_serve_status",
              "to": "sl_serve_dashboard",
              "label": "labels",
              "kind": "flow"
            }
          ]
        }
      }
    }
  }
};
