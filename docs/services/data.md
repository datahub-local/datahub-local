# Data Services

The data stack is the heart of DataHub.local. It provides a complete, end-to-end data platform: data lands from S3 or Kafka, dbt builds the tables, Trino serves them, and Superset visualizes them. All of it runs on the homelab cluster.

---

## Stack Overview

```mermaid
flowchart LR
    subgraph Sources
        S3["Garage S3\n(Raw files)"]
        Kafka["Redpanda\n(Kafka topics)"]
    end

    subgraph Transformation
        dbt["dbt\n(Models and tests)"]
    end

    subgraph Storage
        Garage["Garage S3\n(Iceberg table data)"]
        PG["PostgreSQL\n(Relational DB)"]
        Polaris["Apache Polaris\n(Iceberg Catalog)"]
        Valkey["Valkey\n(In-Memory Cache)"]
    end

    subgraph Query & Viz
        Trino["Trino\n(SQL Query Engine)"]
        Superset["Apache Superset\n(Dashboards)"]
    end

    S3 -->|"raw data"| dbt
    Kafka -->|"topics"| dbt
    dbt -->|"builds tables"| Trino
    Polaris -->|"catalog"| Trino
    Garage -->|"table data"| Trino
    PG -->|"query"| Trino
    Trino -->|"SQL results"| Superset
```

---

## Services

### :material-source-branch: [Apache Airflow](https://airflow.apache.org/)

<div class="svc-tags"><span class="svc-tag">scheduling</span> <span class="svc-tag">batch-jobs</span> <span class="svc-tag">python</span> <span class="svc-tag">kubernetes</span></div>

Airflow runs scheduled jobs in the data namespace. DAGs are defined in Python and synced via GitSync from the [datahub-local-ai](https://github.com/datahub-local/datahub-local-ai) repository. Components: API server, DAG processor, scheduler, triggerer, worker, and a CloudNative PostgreSQL backend. Lakehouse tables are built by dbt and served through Trino.

---

### :material-wrench: [dbt](https://www.getdbt.com/)

<div class="svc-tags"><span class="svc-tag">transformation</span> <span class="svc-tag">dbt</span> <span class="svc-tag">modeling</span> <span class="svc-tag">testing</span></div>

dbt builds the lakehouse tables. Data lands in Garage S3 or arrives on Redpanda Kafka topics, and dbt models transform it into Trino tables. Models and tests live in the [datahub-local-ai](https://github.com/datahub-local/datahub-local-ai) repository under `workflows/dbt`; dbt connects to Trino, which uses Apache Polaris as its Iceberg catalog.

---

### :material-database-search: [Trino](https://trino.io/)

<div class="svc-tags"><span class="svc-tag">analytics</span> <span class="svc-tag">sql</span> <span class="svc-tag">data-lakehouse</span> <span class="svc-tag">federated-query</span></div>

Trino is the query surface of the data lakehouse. dbt builds the tables it serves, and Trino federates queries across Iceberg tables stored in Garage S3 and relational PostgreSQL tables without moving data. Connectors: Iceberg (via Polaris), PostgreSQL, Hive, and S3. Used for ad-hoc analytics and as the backend for Superset dashboards.

---

### :material-chart-bar: [Apache Superset](https://superset.apache.org/)

<div class="svc-tags"><span class="svc-tag">visualization</span> <span class="svc-tag">dashboards</span> <span class="svc-tag">analytics</span> <span class="svc-tag">bi</span></div>

Superset provides a self-hosted alternative to Tableau or Looker. Charts, dashboards, and SQL Lab queries connect through the Trino query layer, giving access to the full data lakehouse without leaving the browser. Async workers and a Valkey (Redis-compatible) cache handle heavy query loads.

---

### :material-lightning-bolt: [Redpanda](https://redpanda.com/)

<div class="svc-tags"><span class="svc-tag">streaming</span> <span class="svc-tag">kafka</span> <span class="svc-tag">event-driven</span> <span class="svc-tag">messaging</span></div>

Redpanda replaces Kafka with a leaner, faster, single-binary implementation. Used for streaming events between services, ingesting data in real time, and landing raw data on Kafka topics before it is transformed by dbt into Trino tables. The included Console UI makes it easy to inspect topics and consumer groups. Deployed as a 3-broker cluster.

---

### :material-table: [Apache Polaris](https://polaris.apache.org/)

<div class="svc-tags"><span class="svc-tag">data-catalog</span> <span class="svc-tag">iceberg</span> <span class="svc-tag">versioning</span> <span class="svc-tag">lakehouse</span></div>

Apache Polaris acts as the catalog for the Iceberg tables stored in Garage S3. Iceberg snapshots keep table versions, and Trino connects to Polaris as its Iceberg catalog. PostgreSQL serves as the persistence backend.

---

### :material-database: [CloudNative PostgreSQL (CNPG)](https://cloudnative-pg.io/)

<div class="svc-tags"><span class="svc-tag">database</span> <span class="svc-tag">postgresql</span> <span class="svc-tag">kubernetes</span> <span class="svc-tag">high-availability</span></div>

CNPG provides a Kubernetes-native PostgreSQL operator with automatic failover, streaming replication, and backup integration. Multiple PgBouncer connection poolers ensure efficient connection management. Serves as the metadata store for Airflow, Superset config, and the Polaris catalog.

---

### :material-bucket: [Garage (S3-compatible Object Storage)](https://garagehq.deuxfleurs.fr/)

<div class="svc-tags"><span class="svc-tag">object-storage</span> <span class="svc-tag">s3</span> <span class="svc-tag">distributed</span> <span class="svc-tag">data-lake</span></div>

Garage is a lightweight, distributed object storage system. It stores landed source files, all Iceberg table data, ML model artifacts, and Velero backups. Compatible with any S3 client, including boto3, the Trino S3 connector, and ArgoCD artifacts. Deployed as a 3-node cluster with a web UI.

!!! tip "Custom Helm Chart"
    The [`garage-helm`](../projects/oss-charts.md) chart was developed as part of this project and is published open source.

---

### :material-fire: [Apache Spark](https://spark.apache.org/)

<div class="svc-tags"><span class="svc-tag">batch-processing</span> <span class="svc-tag">big-data</span> <span class="svc-tag">kubernetes</span> <span class="svc-tag">python</span></div>

The Spark Operator runs on-demand `SparkApplication` jobs in the data namespace. It is available for workloads that need Spark; lakehouse tables are built by dbt and queried through Trino.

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

Bridges personal Google Drive storage into the data lake. Syncs files, including Google Sheets exports and Drive documents, into Garage S3 so they can be queried via Trino or transformed by dbt. Enables personal data workflows without manual export steps.
