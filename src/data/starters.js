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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "source",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "ingestion",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "warehouse",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "serving",
            "platform": "",
            "scope": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "lake_dw_bronze",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "lake_dw_silver",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "lake_dw_gold",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "lake_dw_metric",
            "platform": "",
            "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "source",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "ingestion",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "observability",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
        }
      },
      "relationships": []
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "source",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "ingestion",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "warehouse",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "serving",
            "platform": "",
            "scope": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "elt_dw_raw_orders",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "elt_dw_fct_orders",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "elt_dw_mart_daily_sales",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "elt_dw_metric_revenue",
            "platform": "",
            "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "source",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "ingestion",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "observability",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
        }
      },
      "relationships": []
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "source",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "ingestion",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "warehouse",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "serving",
            "platform": "",
            "scope": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "stream_dw_raw_events",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "stream_dw_stg_events",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "stream_dw_event_metrics",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "stream_dw_metric",
            "platform": "",
            "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "source",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "ingestion",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "observability",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "observability",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
        }
      },
      "relationships": []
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "source",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "ingestion",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "warehouse",
            "platform": "",
            "scope": ""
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
            "owner": "",
            "freshness": "",
            "sla": "",
            "status": "",
            "boundaryKind": "serving",
            "platform": "",
            "scope": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedToOverview": false,
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "sl_dw_bronze",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "sl_dw_silver",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "sl_dw_gold",
            "platform": "",
            "objectKind": ""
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
            "promotedFromNode": "sl_dw_metric",
            "platform": "",
            "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "source",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "ingestion",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "observability",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "owner": "",
                "freshness": "",
                "sla": "",
                "status": "",
                "boundaryKind": "warehouse",
                "platform": "",
                "scope": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": true,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
                "promotedToOverview": false,
                "platform": "",
                "objectKind": ""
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
          ],
          "relationships": [],
          "boards": {}
        }
      },
      "relationships": []
    }
  },
  "sample-elt-industry-pattern": {
    "label": "ELT Industry Pattern",
    "board": {
      "schemaVersion": 2,
      "title": "ELT Industry Pattern - Executive Overview",
      "nodes": [
        {
          "id": "elt_sources",
          "label": "Source Systems",
          "type": "area",
          "notes": "Producer systems, contracts, and access expectations.",
          "x": 60,
          "y": 90,
          "width": 430,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "source",
            "platform": "",
            "scope": "domain",
            "owner": "source owners",
            "freshness": "near-real-time to daily"
          }
        },
        {
          "id": "elt_ingest",
          "label": "Extract & Load",
          "type": "area",
          "notes": "Managed connectors plus Airflow control for replay and audit.",
          "x": 560,
          "y": 90,
          "width": 500,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "ingestion",
            "platform": "airflow",
            "scope": "deployment",
            "owner": "data-platform",
            "sla": "loads complete by 06:30"
          }
        },
        {
          "id": "elt_raw",
          "label": "Raw Warehouse",
          "type": "area",
          "notes": "Immutable source-shaped Snowflake landing and audit layer.",
          "x": 1130,
          "y": 90,
          "width": 430,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "warehouse",
            "platform": "snowflake",
            "scope": "database",
            "owner": "data-platform",
            "freshness": "loaded by source SLA"
          }
        },
        {
          "id": "elt_dbt",
          "label": "Transform & Model",
          "type": "area",
          "notes": "dbt project owns staging, intermediate, marts, snapshots, tests, and metrics.",
          "x": 1630,
          "y": 90,
          "width": 650,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "transformation",
            "platform": "dbt",
            "scope": "project",
            "owner": "analytics-engineering",
            "status": "details contain model docs"
          }
        },
        {
          "id": "elt_serve",
          "label": "Business Serving",
          "type": "area",
          "notes": "Approved marts, semantic metrics, dashboards, and downstream consumers.",
          "x": 2350,
          "y": 90,
          "width": 500,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "semantic",
            "platform": "looker",
            "scope": "workspace",
            "owner": "analytics"
          }
        },
        {
          "id": "elt_governance",
          "label": "Governance & Operations",
          "type": "area",
          "notes": "Catalog, access policy, quality monitors, incidents, and lineage.",
          "x": 2920,
          "y": 90,
          "width": 570,
          "height": 640,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "boundaryKind": "governance",
            "platform": "datahub",
            "scope": "catalog",
            "owner": "data-governance"
          }
        },
        {
          "id": "elt_pg",
          "label": "Operational PostgreSQL",
          "type": "source",
          "notes": "orders, customers, products, inventory",
          "x": 105,
          "y": 200,
          "width": 310,
          "height": 150,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "postgres",
            "objectKind": "replica",
            "owner": "commerce engineering",
            "access": "read replica + logical watermark",
            "volume": "20M rows/day",
            "freshness": "hourly",
            "schemaDrift": "contract-reviewed",
            "sensitivity": "customer PII"
          }
        },
        {
          "id": "elt_saas",
          "label": "Billing + Marketing APIs",
          "type": "source",
          "notes": "Stripe, HubSpot, and campaign APIs",
          "x": 105,
          "y": 395,
          "width": 310,
          "height": 150,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "stripe",
            "objectKind": "api",
            "owner": "revops",
            "access": "managed API connectors",
            "volume": "500k events/day",
            "freshness": "hourly to daily",
            "schemaDrift": "vendor-controlled",
            "sensitivity": "financial + contact data"
          }
        },
        {
          "id": "elt_contract",
          "label": "Ingestion Contract",
          "type": "contract",
          "notes": "keys, watermarks, freshness, schema change policy",
          "x": 130,
          "y": 570,
          "width": 260,
          "height": 125,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "objectKind": "schema-contract",
            "owner": "data-platform",
            "schemaPolicy": "versioned schema with required keys",
            "changePolicy": "breaking changes require review",
            "producer": "source owners",
            "consumer": "analytics platform",
            "sensitivity": "PII classified",
            "sla": "publish by source cadence"
          }
        },
        {
          "id": "elt_sync",
          "label": "Managed EL Sync",
          "type": "ingest",
          "notes": "connector extraction, schema drift handling, raw landing",
          "x": 625,
          "y": 235,
          "width": 330,
          "height": 170,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "fivetran",
            "objectKind": "connector",
            "schedule": "hourly/daily by source",
            "retryPolicy": "managed retry + resync",
            "replay": "connector resync or scoped historical sync",
            "idempotencyKey": "source key + updated_at",
            "failureMode": "stale source alert"
          }
        },
        {
          "id": "elt_airflow",
          "label": "Airflow Load DAG",
          "type": "orchestrate",
          "notes": "coordinates checks, loads, dbt build, and SLA notifications",
          "x": 640,
          "y": 480,
          "width": 310,
          "height": 170,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "airflow",
            "objectKind": "dag",
            "dagId": "elt_daily_publish",
            "schedule": "hourly sources + daily marts",
            "catchup": "false for hourly, true for backfill DAG",
            "maxActiveRuns": "1 per source group",
            "defaultRetries": "2",
            "owner": "data-platform",
            "sla": "06:45 publish gate"
          }
        },
        {
          "id": "elt_raw_db",
          "label": "RAW_DB",
          "type": "store",
          "notes": "source-shaped Snowflake database with audit columns",
          "x": 1185,
          "y": 260,
          "width": 310,
          "height": 185,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "snowflake",
            "objectKind": "database",
            "layer": "raw",
            "loadPattern": "append/merge by source",
            "partitioning": "cluster by _loaded_at where needed",
            "retention": "90 days raw + archive",
            "freshness": "per source SLA",
            "database": "RAW_DB",
            "owner": "data-platform"
          }
        },
        {
          "id": "elt_load_audit",
          "label": "Load Audit",
          "type": "table",
          "notes": "run-level audit and replay ledger",
          "x": 1205,
          "y": 520,
          "width": 280,
          "height": 145,
          "columns": "run_id string\nsource_name string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp",
          "grain": "one row per source load run",
          "primaryKey": "run_id",
          "foreignKeys": "",
          "timestamps": "started_at, finished_at",
          "tests": "not_null: run_id; accepted_values: status",
          "parentId": "",
          "details": {
            "platform": "snowflake",
            "objectKind": "table",
            "layer": "metadata",
            "loadPattern": "append",
            "freshness": "per run",
            "owner": "data-platform"
          }
        },
        {
          "id": "elt_stg",
          "label": "Staging Models",
          "type": "table",
          "notes": "rename, cast, deduplicate, standardize",
          "x": 1695,
          "y": 205,
          "width": 250,
          "height": 150,
          "columns": "",
          "grain": "one row per cleaned source entity/event",
          "primaryKey": "business key",
          "foreignKeys": "",
          "timestamps": "created_at, updated_at",
          "tests": "not_null keys; uniqueness; freshness",
          "parentId": "",
          "details": {
            "platform": "dbt",
            "objectKind": "model",
            "layer": "staging",
            "materialization": "view/incremental",
            "modelLayer": "staging",
            "owner": "analytics-engineering"
          }
        },
        {
          "id": "elt_int",
          "label": "Intermediate Logic",
          "type": "table",
          "notes": "reusable business rules and joins",
          "x": 1695,
          "y": 405,
          "width": 250,
          "height": 150,
          "columns": "",
          "grain": "one row per business entity",
          "primaryKey": "entity key",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "relationship + accepted value tests",
          "parentId": "",
          "details": {
            "platform": "dbt",
            "objectKind": "model",
            "layer": "intermediate",
            "materialization": "table",
            "modelLayer": "intermediate",
            "owner": "analytics-engineering"
          }
        },
        {
          "id": "elt_marts",
          "label": "Business Marts",
          "type": "table",
          "notes": "facts, dimensions, and aggregate marts",
          "x": 1985,
          "y": 285,
          "width": 250,
          "height": 155,
          "columns": "",
          "grain": "facts/dims at declared business grain",
          "primaryKey": "grain keys",
          "foreignKeys": "date_key, customer_key, product_key",
          "timestamps": "",
          "tests": "not_null grain keys; relationships",
          "parentId": "",
          "details": {
            "platform": "dbt",
            "objectKind": "model",
            "layer": "mart",
            "materialization": "incremental/table",
            "modelLayer": "mart",
            "owner": "analytics"
          }
        },
        {
          "id": "elt_tests",
          "label": "dbt Tests",
          "type": "quality",
          "notes": "source freshness, uniqueness, relationships, accepted values",
          "x": 1985,
          "y": 505,
          "width": 250,
          "height": 150,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "dbt",
            "objectKind": "test",
            "checks": "freshness, unique, not_null, relationships",
            "gate": "block critical marts, warn for non-critical",
            "severity": "warn/fail by criticality",
            "targetScope": "dbt project",
            "owner": "analytics-engineering",
            "action": "investigate source, model, or contract"
          }
        },
        {
          "id": "elt_metrics",
          "label": "Semantic Metrics",
          "type": "metric",
          "notes": "approved definitions for revenue, orders, conversion",
          "x": 2410,
          "y": 235,
          "width": 290,
          "height": 160,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "dbt",
            "objectKind": "metric",
            "definition": "business-approved metric layer",
            "metricName": "revenue, orders, conversion",
            "measure": "fact measures",
            "calculationMethod": "sum/count/rate",
            "timeGrain": "day/week/month",
            "dimensions": "date, channel, product, customer segment",
            "owner": "analytics"
          }
        },
        {
          "id": "elt_dashboard",
          "label": "Executive Dashboard",
          "type": "serve",
          "notes": "decision-maker view for revenue and operational health",
          "x": 2410,
          "y": 465,
          "width": 300,
          "height": 150,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "looker",
            "objectKind": "dashboard",
            "audience": "executives + GTM leaders",
            "access": "role-based BI",
            "refreshSla": "daily by 07:00",
            "criticality": "high",
            "owner": "analytics"
          }
        },
        {
          "id": "elt_catalog",
          "label": "DataHub Catalog",
          "type": "catalog",
          "notes": "ownership, lineage, glossary, discovery",
          "x": 2985,
          "y": 195,
          "width": 260,
          "height": 155,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "datahub",
            "objectKind": "catalog",
            "owner": "data-governance",
            "system": "DataHub",
            "coverage": "tables, dbt models, metrics, dashboards",
            "lineage": "source -> raw -> dbt -> BI",
            "classification": "public/internal/restricted",
            "accessPolicy": "request via catalog workflow"
          }
        },
        {
          "id": "elt_policy",
          "label": "Access Policy",
          "type": "catalog",
          "notes": "RBAC, PII classification, masking, retention",
          "x": 3245,
          "y": 350,
          "width": 230,
          "height": 140,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "datahub",
            "objectKind": "policy",
            "owner": "security + governance",
            "system": "catalog policy",
            "coverage": "published marts and PII datasets",
            "classification": "restricted PII fields masked",
            "accessPolicy": "least privilege + owner approval"
          }
        },
        {
          "id": "elt_monitor",
          "label": "Freshness + Volume Monitors",
          "type": "monitor",
          "notes": "source, load, model, and dashboard SLA coverage",
          "x": 2985,
          "y": 540,
          "width": 280,
          "height": 145,
          "columns": "",
          "grain": "",
          "primaryKey": "",
          "foreignKeys": "",
          "timestamps": "",
          "tests": "",
          "parentId": "",
          "details": {
            "platform": "monte-carlo",
            "objectKind": "monitor",
            "condition": "stale, volume anomaly, schema drift, test failure",
            "severity": "warn/fail",
            "owner": "data-platform",
            "action": "page critical owner or label dashboard",
            "channel": "Slack + incident tracker"
          }
        }
      ],
      "edges": [
        {
          "id": "elt_e_pg_sync",
          "from": "elt_pg",
          "to": "elt_sync",
          "label": "cdc extract",
          "kind": "cdc",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_saas_sync",
          "from": "elt_saas",
          "to": "elt_sync",
          "label": "api sync",
          "kind": "api",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_contract_sync",
          "from": "elt_contract",
          "to": "elt_sync",
          "label": "governs",
          "kind": "contracts",
          "direction": "none",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_airflow_sync",
          "from": "elt_airflow",
          "to": "elt_sync",
          "label": "schedules",
          "kind": "schedules",
          "direction": "none",
          "fromSide": "top",
          "toSide": "bottom"
        },
        {
          "id": "elt_e_sync_raw",
          "from": "elt_sync",
          "to": "elt_raw_db",
          "label": "loads",
          "kind": "loads",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_raw_audit",
          "from": "elt_sync",
          "to": "elt_load_audit",
          "label": "writes audit",
          "kind": "write",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_raw_stg",
          "from": "elt_raw_db",
          "to": "elt_stg",
          "label": "read raw",
          "kind": "read",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_stg_int",
          "from": "elt_stg",
          "to": "elt_int",
          "label": "business logic",
          "kind": "builds",
          "direction": "forward",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "id": "elt_e_int_marts",
          "from": "elt_int",
          "to": "elt_marts",
          "label": "materializes",
          "kind": "materializes",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_tests_marts",
          "from": "elt_tests",
          "to": "elt_marts",
          "label": "gates",
          "kind": "tests",
          "direction": "none",
          "fromSide": "top",
          "toSide": "bottom"
        },
        {
          "id": "elt_e_marts_metrics",
          "from": "elt_marts",
          "to": "elt_metrics",
          "label": "defines",
          "kind": "materializes",
          "direction": "forward",
          "fromSide": "right",
          "toSide": "left"
        },
        {
          "id": "elt_e_metrics_dash",
          "from": "elt_metrics",
          "to": "elt_dashboard",
          "label": "serves",
          "kind": "serves",
          "direction": "forward",
          "fromSide": "bottom",
          "toSide": "top"
        },
        {
          "id": "elt_e_catalog_marts",
          "from": "elt_catalog",
          "to": "elt_marts",
          "label": "catalogs",
          "kind": "catalogs",
          "direction": "none",
          "fromSide": "left",
          "toSide": "right"
        },
        {
          "id": "elt_e_policy_dash",
          "from": "elt_policy",
          "to": "elt_dashboard",
          "label": "secures",
          "kind": "secures",
          "direction": "none",
          "fromSide": "left",
          "toSide": "right"
        },
        {
          "id": "elt_e_monitor_raw",
          "from": "elt_monitor",
          "to": "elt_raw_db",
          "label": "monitors",
          "kind": "monitors",
          "direction": "none",
          "fromSide": "left",
          "toSide": "right"
        },
        {
          "id": "elt_e_monitor_tests",
          "from": "elt_monitor",
          "to": "elt_tests",
          "label": "alerts",
          "kind": "alerts",
          "direction": "none",
          "fromSide": "left",
          "toSide": "right"
        }
      ],
      "relationships": [
        {
          "id": "elt_rel_dbt_owns",
          "kind": "owns",
          "from": "elt_dbt",
          "targets": [
            {
              "nodeId": "elt_stg"
            },
            {
              "nodeId": "elt_int"
            },
            {
              "nodeId": "elt_marts"
            },
            {
              "nodeId": "elt_tests"
            },
            {
              "nodeId": "elt_metrics"
            }
          ],
          "label": "dbt owns modeling surface",
          "notes": "",
          "display": {
            "mode": "rollup",
            "label": "dbt owns modeling surface"
          }
        },
        {
          "id": "elt_rel_gov_covers",
          "kind": "governs",
          "from": "elt_governance",
          "targets": [
            {
              "nodeId": "elt_catalog"
            },
            {
              "nodeId": "elt_policy"
            },
            {
              "nodeId": "elt_monitor"
            }
          ],
          "label": "governance covers published data products",
          "notes": "",
          "display": {
            "mode": "rollup",
            "label": "governance covers published data products"
          }
        },
        {
          "id": "elt_rel_contract_sources",
          "kind": "contracts",
          "from": "elt_contract",
          "targets": [
            {
              "nodeId": "elt_pg"
            },
            {
              "nodeId": "elt_saas"
            }
          ],
          "label": "contract covers producers",
          "notes": "",
          "display": {
            "mode": "rollup",
            "label": "contract covers producers"
          }
        }
      ],
      "boards": {
        "elt_sources": {
          "title": "Source Systems Detail",
          "nodes": [
            {
              "id": "src_contracts",
              "label": "Contracts",
              "type": "area",
              "notes": "Producer agreements and consumer expectations.",
              "x": 80,
              "y": 80,
              "width": 520,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "source",
                "platform": "",
                "scope": "domain",
                "owner": "source owners"
              }
            },
            {
              "id": "src_entities",
              "label": "Source Entities",
              "type": "area",
              "notes": "Entities and events available for extraction.",
              "x": 680,
              "y": 80,
              "width": 700,
              "height": 560,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "source",
                "platform": "",
                "scope": "domain",
                "owner": "source owners"
              }
            },
            {
              "id": "src_contract",
              "label": "Source Contract",
              "type": "contract",
              "notes": "keys, watermarks, freshness, schema change rules",
              "x": 120,
              "y": 180,
              "width": 340,
              "height": 210,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "objectKind": "schema-contract",
                "owner": "data-platform",
                "schemaPolicy": "required keys, watermarks, event timestamps",
                "changePolicy": "breaking changes require data platform review",
                "producer": "source owner",
                "consumer": "analytics platform",
                "sensitivity": "PII classified",
                "sla": "publish by agreed cadence"
              }
            },
            {
              "id": "src_freshness",
              "label": "Freshness SLA",
              "type": "contract",
              "notes": "cadence and late-data policy per source",
              "x": 120,
              "y": 440,
              "width": 340,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "objectKind": "freshness-sla",
                "owner": "data-platform",
                "schemaPolicy": "watermark required",
                "changePolicy": "late data documented by source",
                "producer": "source owner",
                "consumer": "warehouse users",
                "sla": "hourly operational, daily SaaS"
              }
            },
            {
              "id": "src_orders",
              "label": "orders",
              "type": "table",
              "notes": "operational order state",
              "x": 740,
              "y": 175,
              "width": 300,
              "height": 220,
              "columns": "order_id string\ncustomer_id string\norder_status string\norder_total number\ncreated_at timestamp\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "created_at, updated_at",
              "tests": "not_null: order_id; not_null: updated_at",
              "parentId": "",
              "details": {
                "platform": "postgres",
                "objectKind": "table",
                "layer": "source",
                "owner": "commerce engineering",
                "sensitivity": "PII"
              }
            },
            {
              "id": "src_payments",
              "label": "payments",
              "type": "table",
              "notes": "external payment events",
              "x": 1080,
              "y": 175,
              "width": 250,
              "height": 210,
              "columns": "payment_id string\norder_id string\nstatus string\namount number\nevent_ts timestamp",
              "grain": "one row per payment event",
              "primaryKey": "payment_id",
              "foreignKeys": "",
              "timestamps": "event_ts",
              "tests": "not_null: payment_id; accepted_values: status",
              "parentId": "",
              "details": {
                "platform": "stripe",
                "objectKind": "api",
                "layer": "source",
                "owner": "revops",
                "sensitivity": "financial"
              }
            },
            {
              "id": "src_campaigns",
              "label": "campaign_events",
              "type": "table",
              "notes": "marketing attribution feed",
              "x": 910,
              "y": 455,
              "width": 300,
              "height": 180,
              "columns": "event_id string\ncampaign_id string\nchannel string\nevent_ts timestamp",
              "grain": "one row per campaign event",
              "primaryKey": "event_id",
              "foreignKeys": "",
              "timestamps": "event_ts",
              "tests": "not_null: event_id; not_null: event_ts",
              "parentId": "",
              "details": {
                "platform": "hubspot",
                "objectKind": "api",
                "layer": "source",
                "owner": "marketing ops"
              }
            }
          ],
          "edges": [
            {
              "id": "src_e_orders_contract",
              "from": "src_orders",
              "to": "src_contract",
              "label": "declares",
              "kind": "contracts",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "src_e_pay_contract",
              "from": "src_payments",
              "to": "src_contract",
              "label": "declares",
              "kind": "contracts",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "src_e_campaign_contract",
              "from": "src_campaigns",
              "to": "src_contract",
              "label": "declares",
              "kind": "contracts",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "src_e_contract_sla",
              "from": "src_contract",
              "to": "src_freshness",
              "label": "sets SLA",
              "kind": "documents",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "src_rel_contract_entities",
              "kind": "contracts",
              "from": "src_contract",
              "targets": [
                {
                  "nodeId": "src_orders"
                },
                {
                  "nodeId": "src_payments"
                },
                {
                  "nodeId": "src_campaigns"
                }
              ],
              "label": "contract covers sources",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "contract covers sources"
              }
            }
          ]
        },
        "elt_ingest": {
          "title": "Extract & Load Detail",
          "nodes": [
            {
              "id": "ing_extract_group",
              "label": "Extract Task Group",
              "type": "area",
              "notes": "Connector extracts and source readiness checks.",
              "x": 300,
              "y": 90,
              "width": 580,
              "height": 510,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "orchestration",
                "platform": "airflow",
                "scope": "task-group",
                "taskGroupId": "extract"
              }
            },
            {
              "id": "ing_load_group",
              "label": "Load Task Group",
              "type": "area",
              "notes": "Raw landing, audit, and publish gate.",
              "x": 950,
              "y": 90,
              "width": 700,
              "height": 510,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "orchestration",
                "platform": "airflow",
                "scope": "task-group",
                "taskGroupId": "load"
              }
            },
            {
              "id": "ing_dag",
              "label": "elt_daily_publish",
              "type": "orchestrate",
              "notes": "DAG owner for load, dbt build, and publish SLA",
              "x": 70,
              "y": 260,
              "width": 240,
              "height": 170,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "airflow",
                "objectKind": "dag",
                "dagId": "elt_daily_publish",
                "schedule": "hourly sources + daily marts",
                "catchup": "false default; backfill DAG for history",
                "maxActiveRuns": "1",
                "defaultRetries": "2",
                "owner": "data-platform",
                "sla": "06:45 publish gate"
              }
            },
            {
              "id": "ing_sensor",
              "label": "wait_for_sources",
              "type": "orchestrate",
              "notes": "source readiness and freshness sensor",
              "x": 350,
              "y": 220,
              "width": 220,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "airflow",
                "objectKind": "sensor",
                "taskId": "wait_for_sources",
                "sensorType": "ExternalTaskSensor / API sensor",
                "pokeInterval": "5m",
                "timeout": "2h",
                "mode": "reschedule",
                "triggerRule": "all_success"
              }
            },
            {
              "id": "ing_sync",
              "label": "run_connectors",
              "type": "orchestrate",
              "notes": "trigger connector syncs with scoped resync support",
              "x": 610,
              "y": 220,
              "width": 220,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "airflow",
                "objectKind": "task",
                "taskId": "run_connectors",
                "operator": "FivetranOperator / API task",
                "taskGroup": "extract",
                "retries": "2",
                "pool": "source_extracts",
                "dependsOnPast": "false"
              }
            },
            {
              "id": "ing_stage",
              "label": "Snowflake Stage",
              "type": "store",
              "notes": "external/internal stage for loaded files where needed",
              "x": 1010,
              "y": 220,
              "width": 240,
              "height": 145,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "snowflake",
                "objectKind": "stage",
                "layer": "raw landing",
                "loadPattern": "append files when connector emits files",
                "retention": "7 day staged file replay",
                "owner": "data-platform"
              }
            },
            {
              "id": "ing_load",
              "label": "load_raw_tables",
              "type": "orchestrate",
              "notes": "copy/merge into raw tables",
              "x": 1290,
              "y": 210,
              "width": 230,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "airflow",
                "objectKind": "task",
                "taskId": "load_raw_tables",
                "operator": "SnowflakeOperator",
                "taskGroup": "load",
                "retries": "2",
                "pool": "warehouse_loads",
                "triggerRule": "all_success"
              }
            },
            {
              "id": "ing_audit",
              "label": "load_run_metadata",
              "type": "table",
              "notes": "audit status and replay ledger",
              "x": 1260,
              "y": 430,
              "width": 300,
              "height": 200,
              "columns": "run_id string\nsource_name string\nstatus string\nrow_count number\nstarted_at timestamp\nfinished_at timestamp",
              "grain": "one row per load run",
              "primaryKey": "run_id",
              "foreignKeys": "",
              "timestamps": "started_at, finished_at",
              "tests": "not_null: run_id; accepted_values: status",
              "parentId": "",
              "details": {
                "platform": "snowflake",
                "objectKind": "table",
                "layer": "metadata",
                "loadPattern": "append",
                "owner": "data-platform"
              }
            }
          ],
          "edges": [
            {
              "id": "ing_e_dag_sensor",
              "from": "ing_dag",
              "to": "ing_sensor",
              "label": "runs",
              "kind": "runs",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "ing_e_sensor_sync",
              "from": "ing_sensor",
              "to": "ing_sync",
              "label": "ready",
              "kind": "runs",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "ing_e_sync_stage",
              "from": "ing_sync",
              "to": "ing_stage",
              "label": "stages",
              "kind": "write",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "ing_e_stage_load",
              "from": "ing_stage",
              "to": "ing_load",
              "label": "loads",
              "kind": "loads",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "ing_e_load_audit",
              "from": "ing_load",
              "to": "ing_audit",
              "label": "writes",
              "kind": "write",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "ing_rel_dag_groups",
              "kind": "owns",
              "from": "ing_dag",
              "targets": [
                {
                  "nodeId": "ing_extract_group"
                },
                {
                  "nodeId": "ing_load_group"
                }
              ],
              "label": "DAG owns task groups",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "DAG owns task groups"
              }
            }
          ]
        },
        "elt_raw": {
          "title": "Raw Warehouse Detail",
          "nodes": [
            {
              "id": "raw_schemas",
              "label": "RAW Schemas",
              "type": "area",
              "notes": "Source-shaped schemas before transformation.",
              "x": 80,
              "y": 80,
              "width": 900,
              "height": 580,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "warehouse",
                "platform": "snowflake",
                "scope": "schema",
                "owner": "data-platform"
              }
            },
            {
              "id": "raw_orders",
              "label": "raw.orders",
              "type": "table",
              "notes": "connector-loaded order records",
              "x": 130,
              "y": 170,
              "width": 330,
              "height": 250,
              "columns": "order_id string\ncustomer_id string\nstatus string\norder_total number\nupdated_at timestamp\n_loaded_at timestamp",
              "grain": "one row per source order version",
              "primaryKey": "order_id, _loaded_at",
              "foreignKeys": "",
              "timestamps": "created_at, updated_at, _loaded_at",
              "tests": "not_null: order_id; not_null: _loaded_at",
              "parentId": "",
              "details": {
                "platform": "snowflake",
                "objectKind": "table",
                "layer": "raw",
                "database": "RAW_DB",
                "schema": "POSTGRES",
                "tableName": "ORDERS",
                "owner": "data-platform"
              }
            },
            {
              "id": "raw_payments",
              "label": "raw.payments",
              "type": "table",
              "notes": "billing/payment events",
              "x": 510,
              "y": 170,
              "width": 330,
              "height": 230,
              "columns": "payment_id string\norder_id string\namount number\nstatus string\nevent_ts timestamp\n_loaded_at timestamp",
              "grain": "one row per payment event",
              "primaryKey": "payment_id",
              "foreignKeys": "",
              "timestamps": "event_ts, _loaded_at",
              "tests": "not_null: payment_id; not_null: event_ts",
              "parentId": "",
              "details": {
                "platform": "snowflake",
                "objectKind": "table",
                "layer": "raw",
                "database": "RAW_DB",
                "schema": "STRIPE",
                "tableName": "PAYMENTS",
                "owner": "data-platform"
              }
            },
            {
              "id": "raw_audit",
              "label": "raw.load_audit",
              "type": "table",
              "notes": "load audit ledger",
              "x": 330,
              "y": 460,
              "width": 330,
              "height": 170,
              "columns": "run_id string\nsource_name string\nstatus string\nrow_count number",
              "grain": "one row per source load run",
              "primaryKey": "run_id",
              "foreignKeys": "",
              "timestamps": "started_at, finished_at",
              "tests": "not_null: run_id",
              "parentId": "",
              "details": {
                "platform": "snowflake",
                "objectKind": "table",
                "layer": "metadata",
                "database": "RAW_DB",
                "schema": "AUDIT",
                "tableName": "LOAD_AUDIT"
              }
            }
          ],
          "edges": [
            {
              "id": "raw_e_orders_audit",
              "from": "raw_audit",
              "to": "raw_orders",
              "label": "audits",
              "kind": "documents",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "raw_e_pay_audit",
              "from": "raw_audit",
              "to": "raw_payments",
              "label": "audits",
              "kind": "documents",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "raw_rel_audit_tables",
              "kind": "documents",
              "from": "raw_audit",
              "targets": [
                {
                  "nodeId": "raw_orders"
                },
                {
                  "nodeId": "raw_payments"
                }
              ],
              "label": "audit covers raw tables",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "audit covers raw tables"
              }
            }
          ]
        },
        "elt_dbt": {
          "title": "dbt Project Detail",
          "nodes": [
            {
              "id": "dbt_sources_area",
              "label": "Sources",
              "type": "area",
              "notes": "dbt source declarations and freshness.",
              "x": 70,
              "y": 90,
              "width": 330,
              "height": 610,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "warehouse",
                "platform": "dbt",
                "scope": "layer",
                "owner": "analytics-engineering"
              }
            },
            {
              "id": "dbt_stg_area",
              "label": "Staging",
              "type": "area",
              "notes": "Cast, rename, deduplicate, declare grain.",
              "x": 450,
              "y": 90,
              "width": 400,
              "height": 610,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "transformation",
                "platform": "dbt",
                "scope": "layer"
              }
            },
            {
              "id": "dbt_int_area",
              "label": "Intermediate",
              "type": "area",
              "notes": "Reusable business logic.",
              "x": 900,
              "y": 90,
              "width": 390,
              "height": 610,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "transformation",
                "platform": "dbt",
                "scope": "layer"
              }
            },
            {
              "id": "dbt_mart_area",
              "label": "Marts + Metrics",
              "type": "area",
              "notes": "Facts, dimensions, metrics, and tests.",
              "x": 1340,
              "y": 90,
              "width": 620,
              "height": 610,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "semantic",
                "platform": "dbt",
                "scope": "project"
              }
            },
            {
              "id": "dbt_src_orders",
              "label": "source_raw_orders",
              "type": "table",
              "notes": "dbt source over RAW_DB.POSTGRES.ORDERS",
              "x": 105,
              "y": 190,
              "width": 250,
              "height": 190,
              "columns": "",
              "grain": "raw source rows",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "source freshness <= 2h",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "source",
                "layer": "source",
                "freshness": "<= 2h",
                "owner": "data-platform"
              }
            },
            {
              "id": "dbt_stg_orders",
              "label": "stg_orders",
              "type": "table",
              "notes": "latest clean order state",
              "x": 490,
              "y": 180,
              "width": 300,
              "height": 250,
              "columns": "order_id string\ncustomer_id string\norder_status string\norder_total number\nupdated_at timestamp",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "created_at, updated_at",
              "tests": "unique: order_id; not_null: order_id",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "model",
                "layer": "staging",
                "materialization": "view",
                "modelLayer": "staging",
                "uniqueKey": "order_id",
                "owner": "analytics-engineering"
              }
            },
            {
              "id": "dbt_snapshot_customer",
              "label": "snapshot_customer",
              "type": "table",
              "notes": "customer SCD history for slowly changing attributes",
              "x": 930,
              "y": 170,
              "width": 310,
              "height": 230,
              "columns": "",
              "grain": "one row per customer version",
              "primaryKey": "customer_id, dbt_valid_from",
              "foreignKeys": "",
              "timestamps": "dbt_valid_from, dbt_valid_to",
              "tests": "not_null: customer_id; not_null: dbt_valid_from",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "snapshot",
                "layer": "snapshot",
                "strategy": "timestamp",
                "uniqueKey": "customer_id",
                "updatedAt": "updated_at",
                "checkCols": "all"
              }
            },
            {
              "id": "dbt_int_orders",
              "label": "int_orders_enriched",
              "type": "table",
              "notes": "order state enriched with customer and payment context",
              "x": 930,
              "y": 455,
              "width": 310,
              "height": 220,
              "columns": "",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "relationships: customer_id; accepted_values: order_status",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "model",
                "layer": "intermediate",
                "materialization": "table",
                "modelLayer": "intermediate"
              }
            },
            {
              "id": "dbt_dim_customer",
              "label": "dim_customer",
              "type": "table",
              "notes": "customer dimension",
              "x": 1385,
              "y": 160,
              "width": 250,
              "height": 210,
              "columns": "",
              "grain": "one row per customer",
              "primaryKey": "customer_key",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "unique: customer_key; not_null: customer_key",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "model",
                "layer": "dimension",
                "materialization": "table",
                "modelLayer": "mart"
              }
            },
            {
              "id": "dbt_fct_orders",
              "label": "fct_orders",
              "type": "table",
              "notes": "order fact table",
              "x": 1385,
              "y": 420,
              "width": 260,
              "height": 230,
              "columns": "",
              "grain": "one row per order",
              "primaryKey": "order_id",
              "foreignKeys": "customer_key, order_date_key",
              "timestamps": "",
              "tests": "unique: order_id; relationships: customer_key",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "model",
                "layer": "fact",
                "materialization": "incremental",
                "modelLayer": "mart",
                "uniqueKey": "order_id",
                "incrementalStrategy": "merge"
              }
            },
            {
              "id": "dbt_metric_revenue",
              "label": "Gross Revenue",
              "type": "metric",
              "notes": "sum of accepted order revenue",
              "x": 1685,
              "y": 180,
              "width": 230,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "metric",
                "definition": "Sum of order_total for accepted orders.",
                "metricName": "gross_revenue",
                "measure": "order_total",
                "calculationMethod": "sum",
                "timeGrain": "day",
                "dimensions": "date, channel, customer segment",
                "owner": "analytics"
              }
            },
            {
              "id": "dbt_tests",
              "label": "Critical dbt Tests",
              "type": "quality",
              "notes": "gates for source, staging, marts, and metrics",
              "x": 1680,
              "y": 465,
              "width": 240,
              "height": 170,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "test",
                "checks": "freshness, unique, not_null, relationships, accepted_values",
                "gate": "fail blocks publish for critical marts",
                "severity": "error for marts, warn for exploratory",
                "targetScope": "fct_orders + dim_customer + sources",
                "storeFailures": "true",
                "owner": "analytics-engineering"
              }
            }
          ],
          "edges": [
            {
              "id": "dbt_e_src_stg",
              "from": "dbt_src_orders",
              "to": "dbt_stg_orders",
              "label": "cast/dedup",
              "kind": "builds",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_stg_snapshot",
              "from": "dbt_stg_orders",
              "to": "dbt_snapshot_customer",
              "label": "snapshot",
              "kind": "builds",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_stg_int",
              "from": "dbt_stg_orders",
              "to": "dbt_int_orders",
              "label": "business logic",
              "kind": "builds",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_snapshot_dim",
              "from": "dbt_snapshot_customer",
              "to": "dbt_dim_customer",
              "label": "history",
              "kind": "materializes",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_int_fact",
              "from": "dbt_int_orders",
              "to": "dbt_fct_orders",
              "label": "fact grain",
              "kind": "materializes",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_dim_fact",
              "from": "dbt_dim_customer",
              "to": "dbt_fct_orders",
              "label": "customer_key",
              "kind": "flow",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_fact_metric",
              "from": "dbt_fct_orders",
              "to": "dbt_metric_revenue",
              "label": "defines",
              "kind": "materializes",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_tests_fact",
              "from": "dbt_tests",
              "to": "dbt_fct_orders",
              "label": "gates",
              "kind": "tests",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "dbt_e_tests_metric",
              "from": "dbt_tests",
              "to": "dbt_metric_revenue",
              "label": "validates",
              "kind": "tests",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "dbt_rel_tests_models",
              "kind": "tests",
              "from": "dbt_tests",
              "targets": [
                {
                  "nodeId": "dbt_src_orders"
                },
                {
                  "nodeId": "dbt_stg_orders"
                },
                {
                  "nodeId": "dbt_int_orders"
                },
                {
                  "nodeId": "dbt_dim_customer"
                },
                {
                  "nodeId": "dbt_fct_orders"
                }
              ],
              "label": "critical tests cover dbt lineage",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "critical tests cover dbt lineage"
              }
            }
          ]
        },
        "elt_serve": {
          "title": "Business Serving Detail",
          "nodes": [
            {
              "id": "serve_semantic",
              "label": "Semantic Layer",
              "type": "area",
              "notes": "Approved metric definitions and dimensional context.",
              "x": 80,
              "y": 80,
              "width": 640,
              "height": 520,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "semantic",
                "platform": "dbt",
                "scope": "project",
                "owner": "analytics"
              }
            },
            {
              "id": "serve_consumers",
              "label": "Consumers",
              "type": "area",
              "notes": "Dashboards, notebooks, and downstream activation.",
              "x": 800,
              "y": 80,
              "width": 560,
              "height": 520,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "serving",
                "platform": "looker",
                "scope": "workspace",
                "owner": "analytics"
              }
            },
            {
              "id": "serve_revenue",
              "label": "Gross Revenue",
              "type": "metric",
              "notes": "sum of accepted order revenue",
              "x": 130,
              "y": 180,
              "width": 250,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "metric",
                "definition": "Sum of order_total for accepted orders.",
                "metricName": "gross_revenue",
                "measure": "order_total",
                "calculationMethod": "sum",
                "timeGrain": "day",
                "dimensions": "date, channel, product, customer_segment",
                "owner": "analytics"
              }
            },
            {
              "id": "serve_order_count",
              "label": "Order Count",
              "type": "metric",
              "notes": "count of accepted orders",
              "x": 425,
              "y": 180,
              "width": 230,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "dbt",
                "objectKind": "metric",
                "definition": "Count of accepted orders.",
                "metricName": "order_count",
                "measure": "order_id",
                "calculationMethod": "count_distinct",
                "timeGrain": "day",
                "dimensions": "date, channel",
                "owner": "analytics"
              }
            },
            {
              "id": "serve_explore",
              "label": "Looker Explore",
              "type": "serve",
              "notes": "self-service slice-and-dice model",
              "x": 875,
              "y": 170,
              "width": 240,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "looker",
                "objectKind": "explore",
                "audience": "analysts",
                "access": "approved BI users",
                "refreshSla": "daily by 07:00",
                "criticality": "medium",
                "owner": "analytics"
              }
            },
            {
              "id": "serve_exec",
              "label": "Executive Revenue Dashboard",
              "type": "serve",
              "notes": "curated executive KPI board",
              "x": 875,
              "y": 395,
              "width": 290,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "looker",
                "objectKind": "dashboard",
                "audience": "executives + GTM leaders",
                "access": "role-based BI",
                "refreshSla": "daily by 07:00",
                "criticality": "high",
                "owner": "analytics"
              }
            }
          ],
          "edges": [
            {
              "id": "serve_e_rev_explore",
              "from": "serve_revenue",
              "to": "serve_explore",
              "label": "exposes",
              "kind": "serves",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "serve_e_count_explore",
              "from": "serve_order_count",
              "to": "serve_explore",
              "label": "exposes",
              "kind": "serves",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "serve_e_explore_exec",
              "from": "serve_explore",
              "to": "serve_exec",
              "label": "powers",
              "kind": "serves",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "serve_rel_metrics_dashboard",
              "kind": "serves",
              "from": "serve_revenue",
              "targets": [
                {
                  "nodeId": "serve_exec"
                }
              ],
              "label": "revenue metric powers exec dashboard",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "revenue metric powers exec dashboard"
              }
            }
          ]
        },
        "elt_governance": {
          "title": "Governance & Operations Detail",
          "nodes": [
            {
              "id": "gov_catalog_area",
              "label": "Catalog + Lineage",
              "type": "area",
              "notes": "Discovery, glossary, ownership, and lineage.",
              "x": 80,
              "y": 80,
              "width": 570,
              "height": 520,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "governance",
                "platform": "datahub",
                "scope": "catalog",
                "owner": "data-governance"
              }
            },
            {
              "id": "gov_ops_area",
              "label": "Operations",
              "type": "area",
              "notes": "Monitoring, incidents, access, and quality response.",
              "x": 740,
              "y": 80,
              "width": 650,
              "height": 520,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "boundaryKind": "observability",
                "platform": "monte-carlo",
                "scope": "workspace",
                "owner": "data-platform"
              }
            },
            {
              "id": "gov_catalog",
              "label": "DataHub Asset Catalog",
              "type": "catalog",
              "notes": "datasets, dbt models, metrics, dashboards",
              "x": 130,
              "y": 185,
              "width": 280,
              "height": 165,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "datahub",
                "objectKind": "catalog",
                "owner": "data-governance",
                "system": "DataHub",
                "coverage": "tables, dbt models, metrics, dashboards",
                "lineage": "automated + curated critical paths",
                "classification": "public/internal/restricted",
                "accessPolicy": "request workflow"
              }
            },
            {
              "id": "gov_glossary",
              "label": "Business Glossary",
              "type": "catalog",
              "notes": "metric terms and owners",
              "x": 430,
              "y": 185,
              "width": 180,
              "height": 140,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "datahub",
                "objectKind": "glossary",
                "owner": "analytics",
                "system": "DataHub",
                "coverage": "certified KPIs",
                "lineage": "metric to mart",
                "classification": "business definition",
                "accessPolicy": "public internal"
              }
            },
            {
              "id": "gov_access",
              "label": "Access + Masking Policy",
              "type": "catalog",
              "notes": "least privilege, PII masking, approvals",
              "x": 790,
              "y": 185,
              "width": 260,
              "height": 160,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "datahub",
                "objectKind": "policy",
                "owner": "security + governance",
                "system": "catalog policy",
                "coverage": "published marts and PII fields",
                "classification": "restricted fields masked",
                "accessPolicy": "least privilege + owner approval"
              }
            },
            {
              "id": "gov_monitor",
              "label": "Freshness + Volume Monitor",
              "type": "monitor",
              "notes": "source and mart SLA coverage",
              "x": 1090,
              "y": 170,
              "width": 250,
              "height": 155,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "platform": "monte-carlo",
                "objectKind": "monitor",
                "condition": "late source, volume anomaly, schema drift",
                "severity": "warn/fail",
                "owner": "data-platform",
                "action": "alert owner or label dashboard",
                "channel": "Slack + incident tracker"
              }
            },
            {
              "id": "gov_incident",
              "label": "Incident Policy",
              "type": "monitor",
              "notes": "triage and communication workflow",
              "x": 940,
              "y": 425,
              "width": 260,
              "height": 150,
              "columns": "",
              "grain": "",
              "primaryKey": "",
              "foreignKeys": "",
              "timestamps": "",
              "tests": "",
              "parentId": "",
              "details": {
                "objectKind": "incident-policy",
                "condition": "critical pipeline failure or incorrect metric",
                "severity": "page for critical marts",
                "owner": "data-platform",
                "action": "pause publish, notify stakeholders, create RCA",
                "channel": "Slack + Jira"
              }
            }
          ],
          "edges": [
            {
              "id": "gov_e_catalog_glossary",
              "from": "gov_catalog",
              "to": "gov_glossary",
              "label": "documents",
              "kind": "documents",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "gov_e_catalog_access",
              "from": "gov_catalog",
              "to": "gov_access",
              "label": "governs",
              "kind": "governs",
              "direction": "none",
              "fromSide": "",
              "toSide": ""
            },
            {
              "id": "gov_e_monitor_incident",
              "from": "gov_monitor",
              "to": "gov_incident",
              "label": "triggers",
              "kind": "alerts",
              "direction": "forward",
              "fromSide": "",
              "toSide": ""
            }
          ],
          "relationships": [
            {
              "id": "gov_rel_policy_catalog",
              "kind": "governs",
              "from": "gov_access",
              "targets": [
                {
                  "nodeId": "gov_catalog"
                }
              ],
              "label": "access policy governs cataloged assets",
              "notes": "",
              "display": {
                "mode": "rollup",
                "label": "access policy governs cataloged assets"
              }
            }
          ]
        }
      }
    }
  }
};
