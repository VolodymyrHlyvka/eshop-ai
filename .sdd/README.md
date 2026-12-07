# Reusable SDD Framework — v1.0.0

This directory contains permanent, tool-neutral engineering instructions for feature delivery. Start with [constitution.md](constitution.md) and [workflow.md](workflow.md).

| Stage | Template | Output |
| --- | --- | --- |
| Specify | templates/spec-template.md | spec.md |
| Plan | templates/plan-template.md | plan.md |
| Decompose | templates/tasks-template.md | tasks.md |
| Verify | templates/verification-template.md | verification.md |

Copy templates into specs/<zero-padded-issue-number>-<slug>/ on the feature branch, only when the corresponding stage begins. Replace bracketed prompts; retain numbered headings and use N/A with a reason when irrelevant. Record framework version and approved source revisions in each artifact. Templates are not executable and do not constitute approval.

Based on the Product Catalog pilot (Issue #3), generalized for future features; no catalog-specific requirements are inherited. Changes to these standards require review in a separate PR and a version update when the contract changes.

See workflow.md for preserving evidence before removing feature working documents from main.
