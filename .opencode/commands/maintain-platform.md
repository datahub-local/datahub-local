---
description: "Maintain platform facts (nodes, hardware, topology) against the cluster"
---

Maintain the platform domain: cluster nodes, hardware classes, roles, and
namespace topology, cross-checked between the bootstrap inventory and the live
cluster.

Use the `platform-maintainer` skill and follow it exactly. It owns the checks
and the record-versus-cluster rule. It requires `kubectl` access and fails
loudly when the cluster is unreachable. Apply findings directly in the working
tree; do not open a pull request.
