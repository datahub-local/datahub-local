#!/usr/bin/env python3
"""Deterministic checks for the site maintainer.

Usage:
    check.py --domain content|platform|services|all

Gathers facts (read-only) and prints JSON findings: what the site claims versus
what the sources say. A finding is evidence for the model to act on; this script
never edits a file.
"""

from __future__ import annotations

import argparse
import datetime as dt
import re
from pathlib import Path

import common as c
import gather

_GITHUB_RE = re.compile(r"https?://github\.com/([A-Za-z0-9_.-]+)/([A-Za-z0-9_.-]+)")
_IMAGE_RE = re.compile(r"!\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)")
_HEX_RE = re.compile(r"#[0-9A-Fa-f]{3,8}\b")
_WORK_CARD_RE = re.compile(r'<article\s+class="work-card"')
_ICON_RE = re.compile(r":((?:material|simple|octicons|fontawesome)-[a-z0-9-]+):")


def _known_icon_names() -> set[str] | None:
    try:
        from material.extensions.emoji import _load_twemoji_index
    except Exception:  # noqa: BLE001
        return None
    try:
        return set(_load_twemoji_index(()).get("emoji", {}))
    except Exception:  # noqa: BLE001
        return None


def _table_rows(path: Path):
    if not path.exists():
        return []
    rows = []
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if line.startswith("|") and not re.match(r"^\|[\s:|-]+\|$", line):
            cells = [x.strip() for x in line.strip("|").split("|")]
            rows.append(cells)
    return rows


def _norm_text(s: str) -> str:
    # Markup is shared structure (meta pills, links), not duplicated narrative.
    s = re.sub(r"<[^>]+>", " ", s)
    s = re.sub(r"\[[^\]]*\]\([^)]*\)", "", s)
    return re.sub(r"\s+", " ", s).strip()


def _github_names(text: str) -> set[str]:
    names = set()
    for owner, repo in _GITHUB_RE.findall(text or ""):
        repo = repo.removesuffix(".git")
        names.add(f"{owner}/{repo}")
    return names


def _parse_dt(value) -> dt.datetime | None:
    if not value:
        return None
    parsed = None
    try:
        parsed = dt.datetime.fromisoformat(str(value).strip().replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    return parsed


def _norm_hex(value: str) -> str:
    value = value.upper()
    if len(value) == 4:
        value = "#" + "".join(ch * 2 for ch in value[1:])
    return value


def _rel(path: Path, root: Path) -> str:
    try:
        return str(path.relative_to(root))
    except ValueError:
        return str(path)


def _config_path(root: Path, cfg: dict, key: str, default_rel: str) -> Path:
    spec = (cfg.get("paths") or {}).get(key)
    if spec:
        resolved = c.resolve_config_path(spec)
        if resolved is not None:
            return resolved
    return root / default_rel


def _cover_from_index(index_text: str, slug: str) -> str | None:
    pattern = (
        r"!\[[^\]]*\]\(([^)\s]+)(?:\s+\"[^\"]*\")?\)"
        r"(?:(?!\n-\s).)*?\[[^\]]*\]\(" + re.escape(slug) + r"\.md\)"
    )
    match = re.search(pattern, index_text, re.DOTALL)
    return match.group(1) if match else None


def _hero_from_page(text: str) -> str | None:
    figure = re.search(r"<figure[^>]*>(.*?)</figure>", text, re.DOTALL | re.IGNORECASE)
    match = _IMAGE_RE.search(figure.group(1) if figure else text)
    return match.group(1) if match else None


def _resolve_doc_path(base: Path, target: str) -> Path:
    clean = target.split("#", 1)[0].split("?", 1)[0]
    return (base / clean).resolve()


def _project_facts(root: Path, cfg: dict) -> dict:
    projects_dir = root / "docs" / "projects"
    index_path = projects_dir / "index.md"
    index_text = index_path.read_text(encoding="utf-8", errors="replace") if index_path.exists() else ""
    index_links = set(re.findall(r"\[[^\]]*\]\(([A-Za-z0-9_-]+)\.md\)", index_text))
    orgs = set(cfg.get("orgs", []) or [])
    projects = {}
    if projects_dir.exists():
        for page in sorted(projects_dir.glob("*.md")):
            if page.name == "index.md":
                continue
            text = page.read_text(encoding="utf-8", errors="replace")
            repos = sorted(_github_names(text))
            if orgs:
                repos = [name for name in repos if name.split("/", 1)[0] in orgs]
            status_match = re.search(r'meta-pill--status">\s*([^<]+?)\s*<', text)
            slug = page.stem
            projects[slug] = {
                "page": _rel(page, root),
                "status": status_match.group(1).strip() if status_match else None,
                "repos": repos,
                "hero": _hero_from_page(text),
                "cover": _cover_from_index(index_text, slug),
                "in_index": slug in index_links,
            }
    return {"index_path": index_path, "index_text": index_text, "projects": projects}


def _doc_os(short: str, full: str):
    """Map a cluster osImage to the doc's short form, e.g. Debian 13."""
    m = re.search(r"Debian GNU/Linux (\d+)", full or "")
    return f"Debian {m.group(1)}" if m else (full or "").strip() or None


def _check_content_images(root: Path, cfg: dict, facts: dict, project_data: dict, findings: list):
    projects = project_data["projects"]
    index_path = project_data["index_path"]
    missing: dict[tuple[str, str], dict] = {}

    def add_missing(slug: str, surface: str, reason: str, page: str):
        entry = missing.setdefault((slug, surface), {"reasons": [], "page": page})
        if reason not in entry["reasons"]:
            entry["reasons"].append(reason)

    prompts_path = _config_path(
        root, cfg, "generator_prompts", ".opencode/skills/showcase-image-generator/config/prompts.yaml"
    )
    catalog_surfaces: dict[str, set[str]] = {}
    has_prompts = bool(prompts_path and prompts_path.exists())
    prompts_rel = _rel(prompts_path, root)
    if has_prompts:
        try:
            prompts = c.load_yaml_file(prompts_path) or {}
        except Exception:  # noqa: BLE001
            prompts = {}
        for entry in prompts.get("images", []) or []:
            if isinstance(entry, dict) and entry.get("slug") and entry.get("surface"):
                catalog_surfaces.setdefault(entry["slug"], set()).add(entry["surface"])
        for entry in prompts.get("static", []) or []:
            if not isinstance(entry, dict) or not entry.get("slug"):
                continue
            slug = entry["slug"]
            surfaces = entry.get("surfaces") or {}
            if isinstance(surfaces, dict):
                catalog_surfaces.setdefault(slug, set()).update(surfaces)
            source = entry.get("source")
            if source and not (root / source).exists():
                for surface in ("cover", "hero"):
                    add_missing(slug, surface, f"static source {source} does not exist", prompts_rel)

    for slug, project in sorted(projects.items()):
        for surface, ref, base in (
            ("cover", project.get("cover"), index_path.parent),
            ("hero", project.get("hero"), (root / project["page"]).parent),
        ):
            if not ref:
                add_missing(slug, surface, f"no {surface} image reference", project["page"])
            elif not _resolve_doc_path(base, ref).exists():
                add_missing(slug, surface, f"{ref} does not exist", project["page"])
        if has_prompts:
            have = catalog_surfaces.get(slug, set())
            for surface in ("cover", "hero"):
                if surface not in have:
                    add_missing(slug, surface, "missing from the image catalog", prompts_rel)

    manifest_path = _config_path(
        root, cfg, "generator_manifest", ".opencode/skills/showcase-image-generator/config/manifest.yaml"
    )
    manifest_rel = _rel(manifest_path, root)
    scope_by_name = {r["name"]: r for r in facts.get("scope", [])}
    manifest = None
    if not manifest_path.exists():
        findings.append(
            {
                "kind": "image-manifest-missing",
                "severity": "medium",
                "page": manifest_rel,
                "target": manifest_rel,
                "message": "the image generator manifest is missing; image staleness cannot be checked",
                "source": "image manifest",
            }
        )
    else:
        try:
            manifest = c.load_yaml_file(manifest_path) or {}
        except Exception as exc:  # noqa: BLE001
            findings.append(
                {
                    "kind": "image-manifest-invalid",
                    "severity": "medium",
                    "page": manifest_rel,
                    "target": manifest_rel,
                    "message": f"the image generator manifest is unreadable: {exc}",
                    "source": "image manifest",
                }
            )
            manifest = None

    stale: dict[str, dict] = {}
    if isinstance(manifest, dict):
        images = manifest.get("images") or {}
        if isinstance(images, dict):
            for label, meta in sorted(images.items()):
                if not isinstance(meta, dict):
                    continue
                slug, _, surface = label.partition("/")
                if surface not in ("cover", "hero"):
                    continue
                file_rel = meta.get("file")
                if file_rel and not (root / file_rel).exists():
                    add_missing(slug, surface, f"manifest file {file_rel} does not exist", manifest_rel)
                image_date = _parse_dt(meta.get("date"))
                if not image_date:
                    continue
                if meta.get("repo"):
                    candidate_repos = [meta["repo"]]
                else:
                    candidate_repos = projects.get(slug, {}).get("repos", [])
                for repo in candidate_repos:
                    if repo not in scope_by_name:
                        continue
                    pushed_at = _parse_dt(scope_by_name[repo].get("pushed_at"))
                    if not pushed_at or pushed_at <= image_date:
                        continue
                    entry = stale.setdefault(
                        slug,
                        {
                            "surfaces": set(),
                            "image_date": image_date,
                            "repo": repo,
                            "pushed_at": pushed_at,
                        },
                    )
                    entry["surfaces"].add(surface)
                    entry["image_date"] = min(entry["image_date"], image_date)
                    if pushed_at > entry["pushed_at"]:
                        entry["repo"] = repo
                        entry["pushed_at"] = pushed_at

    for slug, info in sorted(stale.items()):
        findings.append(
            {
                "kind": "image-maybe-stale",
                "severity": "low",
                "page": f"docs/projects/{slug}.md",
                "target": slug,
                "message": (
                    f"{slug} image ({', '.join(sorted(info['surfaces']))}) predates "
                    f"{info['repo']} last push on {info['pushed_at'].date().isoformat()}; "
                    "review for regeneration"
                ),
                "evidence": {
                    "image_date": info["image_date"].isoformat(),
                    "repo": info["repo"],
                    "pushed_at": info["pushed_at"].isoformat(),
                    "surfaces": sorted(info["surfaces"]),
                },
                "source": "GitHub",
            }
        )

    for (slug, surface), info in sorted(missing.items()):
        findings.append(
            {
                "kind": "missing-image",
                "severity": "medium",
                "page": info["page"],
                "target": slug,
                "message": f"{slug} is missing its {surface} image: {'; '.join(info['reasons'])}",
                "evidence": {"slug": slug, "surface": surface, "reasons": info["reasons"]},
                "source": "site tree",
            }
        )


def check_content(cfg: dict) -> dict:
    facts = gather.gather_content(cfg)
    root = c.repo_root()
    findings = []

    for b in facts["links"]["broken"]:
        findings.append(
            {
                "kind": "broken-link",
                "severity": "high",
                "page": b["page"],
                "target": b["target"],
                "message": f"{b['kind']} '{b['target']}' is broken ({b['reason']})",
                "source": "site tree",
            }
        )

    cat = facts["catalogue"]
    in_scope = {r["name"]: r for r in facts["scope"] if r["in_scope"]}
    refs = set()
    for url in cat.get("github_refs", []):
        refs |= _github_names(url)
    if not cat["exists"]:
        findings.append(
            {
                "kind": "catalogue-missing",
                "severity": "info",
                "page": cat["path"],
                "message": "the projects catalogue does not exist yet; drift cannot be compared",
                "source": "site tree",
            }
        )
    else:
        for name, r in sorted(in_scope.items()):
            if name not in refs:
                findings.append(
                    {
                        "kind": "repo-not-catalogued",
                        "severity": "medium",
                        "page": cat["path"],
                        "target": name,
                        "message": f"in-scope repository {name} has no catalogue card or repository-map entry",
                        "evidence": {"url": r["url"], "pushed_at": r["pushed_at"]},
                        "source": "GitHub",
                    }
                )
        for name in sorted(refs):
            if name in in_scope and in_scope[name]["archived"]:
                findings.append(
                    {
                        "kind": "repo-archived",
                        "severity": "medium",
                        "page": cat["path"],
                        "target": name,
                        "message": f"{name} is archived; its card should be marked archived",
                        "source": "GitHub",
                    }
                )

    for detail in facts.get("reference_details", []) or []:
        ref = detail.get("ref") or ""
        resolved = detail.get("resolved")
        pages = ", ".join(detail.get("pages") or [])
        if resolved and resolved != ref:
            findings.append(
                {
                    "kind": "repo-renamed",
                    "severity": "medium",
                    "page": pages or cat["path"],
                    "target": ref,
                    "message": f"{ref} has moved to {resolved}; update the reference",
                    "evidence": {"old": ref, "new": resolved, "url": detail.get("url")},
                    "source": "GitHub",
                }
            )
        elif not resolved:
            findings.append(
                {
                    "kind": "repo-removed",
                    "severity": "medium",
                    "page": pages or cat["path"],
                    "target": ref,
                    "message": f"{ref} no longer resolves on GitHub; remove or replace the reference",
                    "evidence": {"error": detail.get("error")},
                    "source": "GitHub",
                }
            )

    project_data = _project_facts(root, cfg)
    projects = project_data["projects"]
    index_text = project_data["index_text"]

    # Duplicated paragraphs across pages: one narrative, one place.
    seen: dict[str, list[str]] = {}
    for md in sorted((root / "docs").rglob("*.md")):
        rel = str(md.relative_to(root))
        text = md.read_text(encoding="utf-8", errors="replace")
        for block in re.split(r"\n\s*\n", text):
            norm = _norm_text(block)
            if len(norm) >= 240 and not norm.startswith("#"):
                seen.setdefault(norm, []).append(rel)
    for norm, pages in seen.items():
        uniq = sorted(set(pages))
        if len(uniq) > 1:
            findings.append(
                {
                    "kind": "duplicated-narrative",
                    "severity": "low",
                    "page": ", ".join(uniq),
                    "message": "the same passage appears on multiple pages; keep one source and link",
                    "evidence": {"excerpt": norm[:120]},
                    "source": "site tree",
                }
            )

    # Navigation integrity: every nav target must exist.
    mkdocs = root / "mkdocs.yml"
    mkdocs_data = {}
    nav_targets = set()
    if mkdocs.exists():
        try:
            mkdocs_data = c.load_yaml_file(mkdocs) or {}
        except Exception:  # noqa: BLE001
            mkdocs_data = {}
        nav_data = mkdocs_data

        def _walk(nav):
            if isinstance(nav, str):
                if nav.endswith(".md"):
                    yield nav
                return
            if isinstance(nav, dict):
                values = nav.values()
            elif isinstance(nav, list):
                values = nav
            else:
                return
            for value in values:
                yield from _walk(value)

        nav_targets = set(_walk(nav_data.get("nav")))
        for rel in sorted(nav_targets):
            if not (root / "docs" / rel).exists():
                findings.append(
                    {
                        "kind": "nav-target-missing",
                        "severity": "high",
                        "page": "mkdocs.yml",
                        "target": rel,
                        "message": f"navigation references docs/{rel}, which does not exist",
                        "source": "site tree",
                    }
                )
        for slug, project in sorted(projects.items()):
            rel = project["page"].removeprefix("docs/")
            if nav_data.get("nav") and rel not in nav_targets:
                findings.append(
                    {
                        "kind": "project-nav-missing",
                        "severity": "low",
                        "page": project["page"],
                        "target": slug,
                        "message": f"project page {project['page']} is not in the mkdocs navigation",
                        "source": "site tree",
                    }
                )
    for slug, project in sorted(projects.items()):
        if not project["in_index"]:
            findings.append(
                {
                    "kind": "project-card-missing",
                    "severity": "medium",
                    "page": project["page"],
                    "target": slug,
                    "message": f"project page {project['page']} has no card in docs/projects/index.md",
                    "source": "site tree",
                }
            )

    # Freshness: counts in mkdocs.yml must match the pages they describe.
    platform_extra = ((mkdocs_data.get("extra") or {}).get("platform") or {}) if isinstance(mkdocs_data, dict) else {}
    repos_page = root / "docs" / "repositories.md"
    repository_refs = (
        _github_names(repos_page.read_text(encoding="utf-8", errors="replace"))
        if repos_page.exists()
        else set()
    )
    actual_counts = {
        "projects": len(projects),
        "featured_projects": len(_WORK_CARD_RE.findall(index_text)),
        "repositories": len(repository_refs),
    }
    for key, actual in actual_counts.items():
        stated = platform_extra.get(key)
        if isinstance(stated, int) and stated != actual:
            findings.append(
                {
                    "kind": "stale-figure",
                    "severity": "medium",
                    "page": "mkdocs.yml",
                    "target": f"platform.{key}",
                    "message": f"extra.platform.{key} says {stated}; the site tree has {actual}",
                    "evidence": {"stated": stated, "actual": actual},
                    "source": "site tree",
                }
            )

    # Project status against repository state and recent activity.
    scope_by_name = {r["name"]: r for r in facts["scope"]}
    stale_days = int((cfg.get("freshness") or {}).get("status_stale_days", 180))
    now = dt.datetime.now(dt.timezone.utc)
    for slug, project in sorted(projects.items()):
        status = project.get("status")
        if not status:
            continue
        linked = [scope_by_name[name] for name in project.get("repos", []) if name in scope_by_name]
        archived = [r["name"] for r in linked if r.get("archived")]
        if linked and len(archived) == len(linked) and "archiv" not in status.lower():
            findings.append(
                {
                    "kind": "status-stale",
                    "severity": "medium",
                    "page": project["page"],
                    "target": slug,
                    "message": f"status '{status}' but linked repository {', '.join(archived)} is archived",
                    "evidence": {"status": status, "archived": archived},
                    "source": "GitHub",
                }
            )
            continue
        pushes = [_parse_dt(r.get("pushed_at")) for r in linked if r.get("pushed_at")]
        pushes = [value for value in pushes if value]
        if pushes and max(pushes) < now - dt.timedelta(days=stale_days):
            latest = max(pushes)
            findings.append(
                {
                    "kind": "status-stale",
                    "severity": "low",
                    "page": project["page"],
                    "target": slug,
                    "message": f"status '{status}' but linked repositories last pushed {latest.date().isoformat()}",
                    "evidence": {"status": status, "latest_push": latest.isoformat(), "days": stale_days},
                    "source": "GitHub",
                }
            )

    # Brand palette: raw colours must come from the tokens file.
    tokens_path = root / "docs" / "stylesheets" / "tokens.css"
    allowed_colors = set()
    if tokens_path.exists():
        allowed_colors = {
            _norm_hex(value) for value in _HEX_RE.findall(tokens_path.read_text(encoding="utf-8", errors="replace"))
        }
    if allowed_colors:
        brand_files = sorted((root / "docs").rglob("*.md"))
        stylesheet_dir = root / "docs" / "stylesheets"
        if stylesheet_dir.exists():
            brand_files += [
                path for path in sorted(stylesheet_dir.glob("*.css")) if path.name != "tokens.css"
            ]
        for path in brand_files:
            text = path.read_text(encoding="utf-8", errors="replace")
            colors = sorted(
                {_norm_hex(value) for value in _HEX_RE.findall(text) if _norm_hex(value) not in allowed_colors}
            )
            if colors:
                findings.append(
                    {
                        "kind": "off-brand-color",
                        "severity": "low",
                        "page": _rel(path, root),
                        "target": ", ".join(colors),
                        "message": f"colors outside the brand tokens: {', '.join(colors)}",
                        "evidence": {"colors": colors},
                        "source": "site tree",
                    }
                )

    known_icons = _known_icon_names()
    if known_icons:
        for md in sorted((root / "docs").rglob("*.md")):
            text = md.read_text(encoding="utf-8", errors="replace")
            for name in sorted(set(_ICON_RE.findall(text))):
                if f":{name}:" not in known_icons:
                    findings.append(
                        {
                            "kind": "unknown-icon",
                            "severity": "medium",
                            "page": _rel(md, root),
                            "target": f":{name}:",
                            "message": (
                                f":{name}: is not in the installed Material icon set "
                                "and renders as literal text"
                            ),
                            "source": "site tree",
                        }
                    )

    _check_content_images(root, cfg, facts, project_data, findings)

    return {
        "facts_summary": {
            "in_scope": len(in_scope),
            "broken": len(facts["links"]["broken"]),
            "projects": len(projects),
            "reference_issues": len(facts.get("reference_details", []) or []),
        },
        "findings": findings,
    }


def check_platform(cfg: dict) -> dict:
    facts = gather.gather_platform(cfg)
    root = c.repo_root()
    pages = cfg.get("pages", {}) or {}
    arch = root / pages.get("architecture", "docs/architecture/overview.md")
    findings = []

    if facts["cluster_error"]:
        findings.append(
            {
                "kind": "cluster-unreachable",
                "severity": "high",
                "page": str(arch.relative_to(root)),
                "message": f"cluster is unreachable: {facts['cluster_error']}",
                "source": "cluster",
            }
        )
        return {"facts_summary": {"cluster": "unreachable"}, "findings": findings}

    nodes = {n["name"]: n for n in facts["cluster_nodes"] or []}
    doc_rows = _table_rows(arch)
    doc_nodes = {}
    for cells in doc_rows:
        if cells and "`datahublocal-" in cells[0]:
            name = cells[0].strip("`")
            doc_nodes[name] = cells

    for name in sorted(set(nodes) - set(doc_nodes)):
        findings.append(
            {
                "kind": "node-missing-from-docs",
                "severity": "high",
                "page": str(arch.relative_to(root)),
                "target": name,
                "message": f"cluster node {name} is not in the node table",
                "source": "cluster",
            }
        )
    for name in sorted(set(doc_nodes) - set(nodes)):
        findings.append(
            {
                "kind": "node-removed-from-cluster",
                "severity": "high",
                "page": str(arch.relative_to(root)),
                "target": name,
                "message": f"node table lists {name}, which is not in the cluster",
                "source": "cluster",
            }
        )

    # Per-node attribute drift where both sides are parseable.
    for name in sorted(set(nodes) & set(doc_nodes)):
        n, cells = nodes[name], doc_nodes[name]
        if len(cells) >= 8:
            # The docs column is "Cores / Threads"; the cluster reports logical
            # CPUs (threads), so compare against the larger of the two numbers.
            nums = [int(x) for x in re.findall(r"\d+", cells[4] or "")]
            if nums and n.get("capacity_cpu") and max(nums) != int(n["capacity_cpu"]):
                findings.append(
                    {
                        "kind": "node-cpu-drift",
                        "severity": "medium",
                        "page": str(arch.relative_to(root)),
                        "target": name,
                        "message": f"CPU (cores/threads): docs {cells[4]}, cluster logical CPUs {n['capacity_cpu']}",
                        "evidence": {"docs": cells[4], "cluster": n["capacity_cpu"]},
                        "source": "cluster",
                    }
                )
            # Physical RAM is not derivable from the cluster: node capacity is
            # usable memory after reservation, so it is deliberately not compared.
            os_doc = _doc_os(cells[7], n.get("os") or "")
            if os_doc and os_doc != (cells[7] or "").strip():
                findings.append(
                    {
                        "kind": "node-os-drift",
                        "severity": "low",
                        "page": str(arch.relative_to(root)),
                        "target": name,
                        "message": f"OS: docs '{cells[7]}', cluster '{os_doc}'",
                        "evidence": {"docs": cells[7], "cluster": n.get("os")},
                        "source": "cluster",
                    }
                )

    # Inventory versus cluster: the two sources must agree.
    inv_hosts = {h["host"] for h in facts["inventory_hosts"]}
    if facts["sources"]["inventory"]["available"]:
        for name in sorted(inv_hosts - set(nodes)):
            findings.append(
                {
                    "kind": "record-cluster-mismatch",
                    "severity": "high",
                    "page": facts["sources"]["inventory"]["path"],
                    "target": name,
                    "message": f"inventory lists {name}; the cluster does not have it (record vs cluster)",
                    "evidence": {"record": "inventory.yml", "cluster": sorted(nodes)},
                    "source": "inventory + cluster",
                }
            )
        for name in sorted(set(nodes) - inv_hosts):
            findings.append(
                {
                    "kind": "record-cluster-mismatch",
                    "severity": "high",
                    "page": facts["sources"]["inventory"]["path"],
                    "target": name,
                    "message": f"cluster has {name}; the inventory does not (record vs cluster)",
                    "evidence": {"record": "inventory.yml", "cluster": name},
                    "source": "inventory + cluster",
                }
            )
    else:
        findings.append(
            {
                "kind": "record-unavailable",
                "severity": "info",
                "page": facts["sources"]["inventory"]["path"],
                "message": f"inventory not readable, so record facts could not be cross-checked: {facts['sources']['inventory']['error']}",
                "source": "inventory",
            }
        )

    # Landing statistic versus cluster: only unambiguous counts are compared.
    index = root / "docs" / "index.md"
    if index.exists():
        text = index.read_text(encoding="utf-8", errors="replace")
        for num, label in re.findall(
            r'stat-number">([^<]+)</div>\s*<div class="stat-label">([^<]+)<', text
        ):
            if "node" in label.lower():
                digits = re.sub(r"\D", "", num)
                if digits and int(digits) != len(nodes):
                    findings.append(
                        {
                            "kind": "stat-stale",
                            "severity": "medium",
                            "page": "docs/index.md",
                            "target": label.strip(),
                            "message": f"'{label.strip()}' says {num.strip()}, cluster has {len(nodes)} nodes",
                            "evidence": {"docs": num.strip(), "cluster": len(nodes)},
                            "source": "cluster",
                        }
                    )

    # Namespace table versus cluster.
    doc_ns = set()
    for cells in doc_rows:
        if cells and cells[0].startswith("`") and cells[0].endswith("`") and "datahublocal-" not in cells[0]:
            doc_ns.add(cells[0].strip("`"))
    cluster_ns = set(facts.get("namespaces") or [])
    for ns in sorted(cluster_ns - doc_ns):
        if ns in {"default", "kube-node-lease", "kube-public"}:
            continue
        findings.append(
            {
                "kind": "namespace-missing-from-docs",
                "severity": "low",
                "page": str(arch.relative_to(root)),
                "target": ns,
                "message": f"namespace {ns} exists in the cluster but not in the namespace table",
                "source": "cluster",
            }
        )
    for ns in sorted(doc_ns - cluster_ns):
        findings.append(
            {
                "kind": "namespace-removed-from-cluster",
                "severity": "low",
                "page": str(arch.relative_to(root)),
                "target": ns,
                "message": f"namespace table lists {ns}, which is not in the cluster",
                "source": "cluster",
            }
        )

    return {
        "facts_summary": {"nodes": len(nodes), "doc_nodes": len(doc_nodes), "namespaces": len(cluster_ns)},
        "findings": findings,
    }


def _chart_name_version(chart: str):
    m = re.match(r"^(.*)-(\d+\.\d+\.\d+.*)$", chart or "")
    return (m.group(1), m.group(2)) if m else (chart, None)


def check_services(cfg: dict) -> dict:
    facts = gather.gather_services(cfg)
    findings = []
    record_versions = facts.get("helm_chart_version") or {}
    record_images = facts.get("container_image_version") or {}

    releases = facts.get("helm_releases") or []
    for rel in releases:
        name, ver = _chart_name_version(rel.get("chart", ""))
        rec = None
        for key, val in record_versions.items():
            ref = (val or {}).get("ref", "")
            if key == name or ref.split("/")[-1] == name:
                rec = (key, (val or {}).get("version"))
                break
        if rec and ver and rec[1] != ver:
            findings.append(
                {
                    "kind": "chart-version-mismatch",
                    "severity": "medium",
                    "page": "docs/services/",
                    "target": rel.get("chart"),
                    "message": f"{rec[0]}: record {rec[1]}, cluster {ver}",
                    "evidence": {"record": rec[1], "cluster": ver, "release": rel.get("name")},
                    "source": "_version.yaml + helm",
                }
            )

    def _split_tag(s: str):
        if "@sha256:" in s:
            tag, digest = s.split("@sha256:", 1)
            return tag, "sha256:" + digest
        return s, None

    deployed = facts.get("deployed_images") or []
    seen_pairs = set()
    for entry in deployed:
        image = entry.split("/", 1)[1] if "/" in entry else entry
        if ":" not in image:
            continue
        repo, tag_full = image.split(":", 1)
        tag, digest = _split_tag(tag_full)
        key = next((k for k in record_images if k == repo), None)
        if not key:
            continue
        rec_tag, rec_digest = _split_tag(str(record_images[key]))
        mismatch = None
        if rec_digest and digest and rec_digest != digest:
            mismatch = (rec_digest, digest)
        elif not rec_digest and not digest and tag != "latest" and rec_tag != tag:
            mismatch = (rec_tag, tag)
        if mismatch and (repo, mismatch) not in seen_pairs:
            seen_pairs.add((repo, mismatch))
            findings.append(
                {
                    "kind": "image-version-mismatch",
                    "severity": "medium",
                    "page": "docs/services/",
                    "target": repo,
                    "message": f"{repo}: record {mismatch[0]}, cluster {mismatch[1]}",
                    "evidence": {"record": record_images[key], "cluster": tag_full},
                    "source": "_version.yaml + cluster",
                }
            )

    if facts["sources"]["versions_file"]["available"] is False:
        findings.append(
            {
                "kind": "record-unavailable",
                "severity": "info",
                "page": facts["sources"]["versions_file"]["path"],
                "message": f"versions file not readable: {facts['sources']['versions_file']['error']}",
                "source": "_version.yaml",
            }
        )

    return {
        "facts_summary": {
            "helm_releases": len(releases),
            "record_charts": len(record_versions),
            "record_images": len(record_images),
        },
        "findings": findings,
    }


CHECKS = {
    "content": check_content,
    "platform": check_platform,
    "services": check_services,
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--domain", choices=[*CHECKS, "all"], required=True)
    args = parser.parse_args()
    cfg = c.load_config()
    if args.domain == "all":
        out = {name: fn(cfg) for name, fn in CHECKS.items()}
    else:
        out = {args.domain: CHECKS[args.domain](cfg)}
    total = sum(len(v["findings"]) for v in out.values())
    c.emit({"domain": args.domain, "total_findings": total, "results": out})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
