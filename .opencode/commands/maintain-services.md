---
description: "Maintain service and version facts against the deployed stack"
---

Maintain the service domain: which services exist and their versions, including
Helm chart and container image versions, cross-checked between the core versions
file and the live cluster.

Use the `service-maintainer` skill and follow it exactly. It owns the checks and
the record-versus-cluster rule. It requires `kubectl` and `helm` access. Apply
findings directly in the working tree; do not open a pull request.
