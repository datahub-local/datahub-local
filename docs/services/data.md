# Data Services

The data stack is the heart of DataHub.local. It provides a complete, end-to-end data platform: ingestion, streaming, storage, transformation, querying, and visualization — all running on the homelab cluster.

---

## Stack Overview

```mermaid
flowchart LR
    subgraph Ingestion
        Airflow["Apache Airflow\n(Orchestration)"]
        Spark["Apache Spark\n(Batch Processing)"]
        Redpanda["Redpanda\n(Event Streaming)"]
    end

    subgraph Storage
        Garage["Garage S3\n(Object Store / Data Lake)"]
        PG["PostgreSQL\n(Relational DB)"]
        Polaris["Apache Polaris\n(Iceberg Catalog)"]
        Valkey["Valkey\n(In-Memory Cache)"]
    end

    subgraph Query & Viz
        Trino["Trino\n(SQL Query Engine)"]
        Superset["Apache Superset\n(Dashboards)"]
    end

    Airflow -->|"trigger"| Spark
    Airflow -->|"trigger"| Redpanda
    Spark -->|"write"| Garage
    Redpanda -->|"consume"| Spark
    Garage -->|"Iceberg tables"| Polaris
    Polaris -->|"catalog"| Trino
    Garage -->|"query"| Trino
    PG -->|"query"| Trino
    Trino -->|"SQL results"| Superset
    Airflow -->|"metadata"| PG
```

---

## Services

### :material-source-branch: [Apache Airflow](https://airflow.apache.org/)

<div class="svc-tags"><span class="svc-tag">orchestration</span> <span class="svc-tag">data-pipeline</span> <span class="svc-tag">python</span> <span class="svc-tag">scheduling</span></div>

Airflow is the orchestration backbone. All data pipeline schedules — ETL jobs, Spark submissions, API pulls — are defined as DAGs in Python and synced via GitSync from the [datahub-local-workflows](https://github.com/datahub-local/datahub-local-workflows) repository. Components: API server, DAG processor, scheduler, triggerer, worker, and a CloudNative PostgreSQL backend.

---

### :material-database-search: [Trino](https://trino.io/)

<div class="svc-tags"><span class="svc-tag">analytics</span> <span class="svc-tag">sql</span> <span class="svc-tag">data-lakehouse</span> <span class="svc-tag">federated-query</span></div>

Trino is the query layer of the data lakehouse. It federates queries across all data sources — no ETL needed to join a PostgreSQL table with an Iceberg table stored in Garage S3. Connectors: Iceberg (via Polaris), PostgreSQL, Hive, and S3. Used for ad-hoc analytics and as the backend for Superset dashboards.

---

### :material-chart-bar: [Apache Superset](https://superset.apache.org/)

<div class="svc-tags"><span class="svc-tag">visualization</span> <span class="svc-tag">dashboards</span> <span class="svc-tag">analytics</span> <span class="svc-tag">bi</span></div>

Superset provides a self-hosted alternative to Tableau or Looker. Charts, dashboards, and SQL Lab queries connect through the Trino query layer, giving access to the full data lakehouse without leaving the browser. Async workers and a Valkey (Redis-compatible) cache handle heavy query loads.

---

### :material-lightning-bolt: [Redpanda](https://redpanda.com/)

<div class="svc-tags"><span class="svc-tag">streaming</span> <span class="svc-tag">kafka</span> <span class="svc-tag">event-driven</span> <span class="svc-tag">messaging</span></div>

Redpanda replaces Kafka with a leaner, faster, single-binary implementation. Used for streaming events between services, ingesting data in real time, and as the backbone for any streaming pipeline. The included Console UI makes it easy to inspect topics and consumer groups. Deployed as a 3-broker cluster.

---

### :material-table: [Apache Polaris](https://polaris.apache.org/)

<div class="svc-tags"><span class="svc-tag">data-catalog</span> <span class="svc-tag">iceberg</span> <span class="svc-tag">versioning</span> <span class="svc-tag">lakehouse</span></div>

Apache Polaris acts as the catalog for all Iceberg tables stored in Garage S3. It enables **table versioning** — you can create branches of your data, experiment with transformations, and merge changes back, just like Git. Trino and Spark both connect to Nessie as their Iceberg catalog; PostgreSQL serves as the persistence backend.

---

### :material-database: [CloudNative PostgreSQL (CNPG)](https://cloudnative-pg.io/)

<div class="svc-tags"><span class="svc-tag">database</span> <span class="svc-tag">postgresql</span> <span class="svc-tag">kubernetes</span> <span class="svc-tag">high-availability</span></div>

CNPG provides a Kubernetes-native PostgreSQL operator with automatic failover, streaming replication, and backup integration. Multiple PgBouncer connection poolers ensure efficient connection management. Serves as the metadata store for Airflow, Superset config, and the Polaris catalog.

---

### :material-bucket: [Garage (S3-compatible Object Storage)](https://garagehq.deuxfleurs.fr/)

<div class="svc-tags"><span class="svc-tag">object-storage</span> <span class="svc-tag">s3</span> <span class="svc-tag">distributed</span> <span class="svc-tag">data-lake</span></div>

Garage is a lightweight, distributed object storage system. It stores all Iceberg table data, Spark outputs, ML model artifacts, and Velero backups. Compatible with any S3 client — boto3, Spark S3A connector, ArgoCD artifacts, etc. Deployed as a 3-node cluster with a web UI.

!!! tip "Custom Helm Chart"
    The [`garage-helm`](../projects/oss-charts.md) chart was developed as part of this project and is published open source.

---

### :material-fire: [Apache Spark](https://spark.apache.org/)

<div class="svc-tags"><span class="svc-tag">batch-processing</span> <span class="svc-tag">big-data</span> <span class="svc-tag">data-pipeline</span> <span class="svc-tag">python</span></div>

Spark runs as on-demand jobs via the SparkOperator. Airflow DAGs submit `SparkApplication` resources for heavy batch processing. The Spark S3A connector writes Iceberg-formatted output directly to Garage, with Polaris managing the catalog metadata.

!!! tip "Custom Helm Chart"
    The [`spark-apps-helm`](../projects/oss-charts.md) chart simplifies deploying SparkApplication resources with shared defaults.

---

### :material-memory: [Valkey](https://valkey.io/)

<div class="svc-tags"><span class="svc-tag">cache</span> <span class="svc-tag">redis</span> <span class="svc-tag">messaging</span> <span class="svc-tag">broker</span></div>

Valkey is a Redis-compatible open-source alternative (following the Redis license change). It serves as the cache and Celery broker for Superset's async query workers, providing fast in-memory storage without licensing concerns.

---

### :material-web: [Firecrawl](https://firecrawl.dev/)

<div class="svc-tags"><span class="svc-tag">web-scraping</span> <span class="svc-tag">search</span> <span class="svc-tag">agents</span> <span class="svc-tag">internal</span></div>

Firecrawl runs self-hosted as `datahub-local-core-data-firecrawl`: the API, a queue worker, a NuQ worker, Playwright and a dedicated NuQ Postgres, with no UI, no ingress and no account key. The API is internal on port 3002 and serves unauthenticated scrapes.

The queue Postgres is a small disposable instance on a 1Gi Longhorn volume, initialised from the image's `nuq.sql` (`nuq` schema plus `pg_cron` reapers and cleaners). It is deliberately not backed up: losing the volume loses only pending jobs, which clients retry. Firecrawl reuses the shared Valkey on logical db 0 (cache/queue) and db 1 (rate limits); the eviction policy stays `noeviction`.

Agents reach it through the `sympozium-firecrawl` MCP bridge in `automation`. Sympozium agents see only `fc_firecrawl_scrape`, `fc_firecrawl_search` and `fc_firecrawl_map`; Hermes connects directly, filters to the same three raw names, and has its native `web` and `browser` tools disabled. The MCP image is amd64-only, so a `MutatingAdmissionPolicy` pins that Deployment to amd64 nodes.

---

### :material-cloud-sync: S3-GDrive Gateway

<div class="svc-tags"><span class="svc-tag">integration</span> <span class="svc-tag">google-drive</span> <span class="svc-tag">s3</span> <span class="svc-tag">sync</span></div>

Bridges personal Google Drive storage into the data lake. Syncs files — Google Sheets exports, Drive documents — into Garage S3 so they can be queried via Trino or processed by Airflow DAGs. Enables personal data workflows without manual export steps.
