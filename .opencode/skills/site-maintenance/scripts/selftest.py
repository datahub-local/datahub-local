#!/usr/bin/env python3
"""Self-tests for the site maintainer.

Exercises the synthetic-drift behaviour of check.py without touching any real
source. Run:

    uv run python .opencode/skills/site-maintenance/scripts/selftest.py
"""

from __future__ import annotations

import tempfile
from pathlib import Path

import check
import common as c
import gather

PASS, FAIL = [], []


def expect(name: str, cond: bool, detail: str = ""):
    (PASS if cond else FAIL).append(name)
    mark = "ok  " if cond else "FAIL"
    print(f"  {mark} {name}{(' :: ' + detail) if (detail and not cond) else ''}")


def test_record_unavailable():
    print("record unavailable is reported")
    real_gather = gather.gather_platform
    gather.gather_platform = lambda cfg: {  # type: ignore[assignment]
        "sources": {"inventory": {"path": "missing.yml", "available": False, "error": "not found"},
                    "cluster": {"available": True, "error": None}},
        "inventory_hosts": [], "cluster_nodes": [], "cluster_error": None,
        "namespaces": [], "namespaces_error": None,
    }
    try:
        out = check.check_platform({"pages": {"architecture": "docs/architecture/overview.md"}})
        kinds = {f["kind"] for f in out["findings"]}
        expect("unreadable record is reported", "record-unavailable" in kinds)
    finally:
        gather.gather_platform = real_gather  # type: ignore[assignment]


def test_content_synthetic():
    print("content checks (synthetic)")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "docs").mkdir()
        (root / "docs" / "p.md").write_text("# Page\n")
        real_root = c.repo_root
        real_gather = gather.gather_content
        c.repo_root = lambda: root  # type: ignore[assignment]
        gather.gather_content = lambda cfg: {  # type: ignore[assignment]
            "sources": {"github": {"available": True, "errors": {}}},
            "scope": [
                {"name": "datahub-local/new-repo", "in_scope": True, "archived": False,
                 "fork": False, "private": False, "pushed_at": "2026-09-01", "url": "u", "description": "d"},
                {"name": "datahub-local/gone", "in_scope": True, "archived": True,
                 "fork": False, "private": False, "pushed_at": "2026-08-01", "url": "u2", "description": "d"},
            ],
            "releases": {},
            "catalogue": {"path": "docs/projects/index.md", "exists": True,
                          "github_refs": ["https://github.com/datahub-local/gone"]},
            "links": {"checked": 1, "broken": [{"page": "docs/p.md", "kind": "link",
                                                "target": "missing.md", "reason": "missing local target"}],
                      "remote_checked": False},
        }
        try:
            out = check.check_content({})
            kinds = {f["kind"] for f in out["findings"]}
            expect("broken link reported", "broken-link" in kinds)
            expect("new repo not catalogued reported", "repo-not-catalogued" in kinds)
            expect("archived repo reported", "repo-archived" in kinds)
        finally:
            c.repo_root = real_root  # type: ignore[assignment]
            gather.gather_content = real_gather  # type: ignore[assignment]


def test_content_freshness_and_consistency():
    print("content freshness and consistency")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "docs" / "projects").mkdir(parents=True)
        (root / "docs" / "stylesheets").mkdir(parents=True)
        (root / "docs" / "stylesheets" / "tokens.css").write_text(":root { --dh-ink: #0E1116; }\n")
        (root / "docs" / "projects" / "index.md").write_text(
            "# Projects\n\n"
            "- ![cover](../assets/img/cover.webp)\n\n"
            "    **[Demo](demo.md)**\n"
        )
        (root / "docs" / "projects" / "demo.md").write_text(
            "# Demo\n"
            '  <span class="meta-pill meta-pill--status">Running</span>\n'
            '<a href="https://github.com/datahub-local/demo">GitHub</a>\n'
            '<figure markdown="span">\n'
            "  ![hero](../assets/img/hero.webp){ width=\"1024\" }\n"
            "</figure>\n"
        )
        (root / "docs" / "projects" / "unlisted.md").write_text(
            "# Unlisted\n"
            '  <span class="meta-pill meta-pill--status">Running</span>\n'
        )
        (root / "docs" / "index.md").write_text('<article class="work-card"></article>\n')
        paragraph = (
            "This paragraph is intentionally long enough to be detected as a duplicated "
            "narrative passage across two pages. "
        ) * 3
        (root / "docs" / "a.md").write_text("# A\n\n" + paragraph + "\n")
        (root / "docs" / "b.md").write_text("# B\n\n" + paragraph + "\n")
        (root / "docs" / "bad.md").write_text(
            "Color #FF0000 is off brand. :material-gpu: is not an icon.\n"
        )
        (root / "mkdocs.yml").write_text(
            "nav:\n"
            "  - Home: index.md\n"
            "  - Missing: nope.md\n"
            "extra:\n"
            "  platform:\n"
            "    projects: 99\n"
            "    featured_projects: 5\n"
        )
        real_root = c.repo_root
        real_gather = gather.gather_content
        c.repo_root = lambda: root  # type: ignore[assignment]
        gather.gather_content = lambda cfg: {  # type: ignore[assignment]
            "sources": {"github": {"available": True, "errors": {}}},
            "scope": [
                {"name": "datahub-local/demo", "in_scope": True, "archived": True,
                 "fork": False, "private": False, "pushed_at": "2026-09-01T00:00:00Z",
                 "url": "u", "description": "d"},
            ],
            "releases": {},
            "catalogue": {"path": "docs/projects/index.md", "exists": True,
                          "github_refs": ["https://github.com/datahub-local/demo"]},
            "reference_details": [
                {"ref": "datahub-local/old", "resolved": "datahub-local/new",
                 "pages": ["docs/projects/demo.md"], "error": None, "url": "u"},
                {"ref": "datahub-local/gone", "resolved": None,
                 "pages": ["docs/projects/demo.md"], "error": "not found"},
            ],
            "links": {"checked": 0, "broken": [], "remote_checked": False},
        }
        try:
            out = check.check_content({"orgs": ["datahub-local"], "freshness": {"status_stale_days": 180}})
            kinds = {f["kind"] for f in out["findings"]}
            expect("stale count reported", "stale-figure" in kinds)
            expect("duplicated narrative reported", "duplicated-narrative" in kinds)
            expect("missing nav target reported", "nav-target-missing" in kinds)
            expect("project page missing from nav reported", "project-nav-missing" in kinds)
            expect("project page missing card reported", "project-card-missing" in kinds)
            expect("off-brand color reported", "off-brand-color" in kinds)
            expect("unknown icon reported", "unknown-icon" in kinds)
            expect("archived project status reported", "status-stale" in kinds)
            expect("renamed repository reported", "repo-renamed" in kinds)
            expect("removed repository reported", "repo-removed" in kinds)
        finally:
            c.repo_root = real_root  # type: ignore[assignment]
            gather.gather_content = real_gather  # type: ignore[assignment]


def test_content_images():
    print("content images and manifest")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "docs" / "projects").mkdir(parents=True)
        (root / "docs" / "assets" / "img").mkdir(parents=True)
        (root / "docs" / "assets" / "img" / "cover.webp").write_bytes(b"cover")
        (root / "docs" / "assets" / "img" / "hero.webp").write_bytes(b"hero")
        (root / "docs" / "projects" / "index.md").write_text(
            "# Projects\n\n"
            "- ![cover](../assets/img/cover.webp)\n\n"
            "    **[Demo](demo.md)**\n\n"
            "- ![missing cover](../assets/img/missing.webp)\n\n"
            "    **[New](new.md)**\n"
        )
        (root / "docs" / "projects" / "demo.md").write_text(
            "# Demo\n"
            '<a href="https://github.com/datahub-local/demo">GitHub</a>\n'
            '<figure markdown="span">\n'
            "  ![hero](../assets/img/hero.webp){ width=\"1024\" }\n"
            "</figure>\n"
        )
        (root / "docs" / "projects" / "new.md").write_text("# New\n")
        manifest_dir = root / ".opencode" / "skills" / "showcase-image-generator" / "config"
        manifest_dir.mkdir(parents=True)
        manifest_path = manifest_dir / "manifest.yaml"
        manifest_path.write_text(
            "version: 1\n"
            "images:\n"
            "  demo/cover:\n"
            "    date: '2020-01-01T00:00:00+00:00'\n"
            "    file: docs/assets/img/cover.webp\n"
            "  demo/hero:\n"
            "    date: '2020-01-01T00:00:00+00:00'\n"
            "    file: docs/assets/img/hero.webp\n"
        )
        real_root = c.repo_root
        real_gather = gather.gather_content
        c.repo_root = lambda: root  # type: ignore[assignment]
        gather.gather_content = lambda cfg: {  # type: ignore[assignment]
            "sources": {"github": {"available": True, "errors": {}}},
            "scope": [
                {"name": "datahub-local/demo", "in_scope": True, "archived": False,
                 "fork": False, "private": False, "pushed_at": "2026-09-01T00:00:00Z",
                 "url": "u", "description": "d"},
            ],
            "releases": {},
            "catalogue": {"path": "docs/projects/index.md", "exists": True,
                          "github_refs": ["https://github.com/datahub-local/demo"]},
            "reference_details": [],
            "links": {"checked": 0, "broken": [], "remote_checked": False},
        }
        try:
            out = check.check_content({})
            kinds = {f["kind"] for f in out["findings"]}
            expect("missing project image reported", "missing-image" in kinds)
            expect("stale image reported from generator manifest", "image-maybe-stale" in kinds)
            manifest_path.unlink()
            out = check.check_content({})
            kinds = {f["kind"] for f in out["findings"]}
            expect("missing manifest reported", "image-manifest-missing" in kinds)
        finally:
            c.repo_root = real_root  # type: ignore[assignment]
            gather.gather_content = real_gather  # type: ignore[assignment]


def test_platform_synthetic():
    print("platform checks (synthetic)")
    with tempfile.TemporaryDirectory() as tmp:
        root = Path(tmp)
        (root / "docs" / "architecture").mkdir(parents=True)
        (root / "docs" / "architecture" / "overview.md").write_text(
            "## Cluster Nodes\n\n"
            "| Node | Hardware | Role | CPU | Cores / Threads | GPU | RAM | OS |\n"
            "| --- | --- | --- | --- | --- | --- | --- | --- |\n"
            "| `datahublocal-old` | X | Worker | ARM64 | 4 / 4 | - | 8GB | Debian 13 |\n"
        )
        real_root = c.repo_root
        real_gather = gather.gather_platform
        c.repo_root = lambda: root  # type: ignore[assignment]
        gather.gather_platform = lambda cfg: {  # type: ignore[assignment]
            "sources": {"inventory": {"path": "inv.yml", "available": True, "error": None},
                        "cluster": {"available": True, "error": None}},
            "inventory_hosts": [{"host": "datahublocal-inv-only"}],
            "cluster_nodes": [{"name": "datahublocal-new", "arch": "amd64",
                               "os": "Debian GNU/Linux 13 (trixie)", "kernel": "6", "roles": ["worker"],
                               "capacity_cpu": "8", "capacity_memory": "16Gi", "gpu_present": None}],
            "cluster_error": None,
            "namespaces": ["data"],
            "namespaces_error": None,
        }
        try:
            out = check.check_platform({"pages": {"architecture": "docs/architecture/overview.md"}})
            kinds = {f["kind"] for f in out["findings"]}
            expect("node missing from docs reported", "node-missing-from-docs" in kinds)
            expect("node removed from cluster reported", "node-removed-from-cluster" in kinds)
            expect("inventory mismatch reported", "record-cluster-mismatch" in kinds)
        finally:
            c.repo_root = real_root  # type: ignore[assignment]
            gather.gather_platform = real_gather  # type: ignore[assignment]


def test_platform_unreachable():
    print("platform unreachable fails loudly")
    real_gather = gather.gather_platform
    gather.gather_platform = lambda cfg: {  # type: ignore[assignment]
        "sources": {"inventory": {"path": "inv.yml", "available": True, "error": None},
                    "cluster": {"available": False, "error": "connection refused"}},
        "inventory_hosts": [], "cluster_nodes": None, "cluster_error": "connection refused",
        "namespaces": None, "namespaces_error": "connection refused",
    }
    try:
        out = check.check_platform({"pages": {"architecture": "docs/architecture/overview.md"}})
        kinds = {f["kind"] for f in out["findings"]}
        expect("unreachable cluster reported as high severity", "cluster-unreachable" in kinds)
    finally:
        gather.gather_platform = real_gather  # type: ignore[assignment]


def test_services_synthetic():
    print("services checks (synthetic)")
    real_gather = gather.gather_services
    gather.gather_services = lambda cfg: {  # type: ignore[assignment]
        "sources": {"versions_file": {"path": "v.yaml", "available": True, "error": None},
                    "cluster": {"available": True, "error": None}},
        "container_image_version": {"alpine/k8s": "1.37.0"},
        "helm_chart_version": {"garage": {"ref": "garage-helm/garage", "version": "0.8.0"}},
        "helm_releases": [{"name": "garage", "chart": "garage-0.7.0"}],
        "deployed_images": ["data/alpine/k8s:1.36.0"],
    }
    try:
        out = check.check_services({})
        kinds = {f["kind"] for f in out["findings"]}
        expect("chart version mismatch reported", "chart-version-mismatch" in kinds)
        expect("image version mismatch reported", "image-version-mismatch" in kinds)
    finally:
        gather.gather_services = real_gather  # type: ignore[assignment]


def main() -> int:
    print("site-maintenance self-tests")
    test_record_unavailable()
    test_content_synthetic()
    test_content_freshness_and_consistency()
    test_content_images()
    test_platform_synthetic()
    test_platform_unreachable()
    test_services_synthetic()
    print(f"\n{len(PASS)} passed, {len(FAIL)} failed")
    if FAIL:
        print("failed:", ", ".join(FAIL))
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
