# SDD Workflow — v1.0.0

## Entry and conventions

Read root AGENTS.md, constitution.md and this workflow. Read the relevant template from .sdd/templates/. Work from the latest approved baseline on a feature branch; inspect actual repository files and issue. Use specs/<issue-number padded to at least three digits>-<kebab-case-slug>/ (e.g. specs/005-product-filtering/). Do not create all artifacts up front. Record framework version, issue URL, source revisions and approvals. Use English for repository documents unless requested otherwise.

## 1. Specify / clarify

Input: issue, relevant codebase, constitution, spec-template.md.
Output: draft spec.md with stable FR-xx and AC-xx IDs, explicit non-goals and open questions.
Distinguish facts, proposed defaults and unknowns; ask for missing blocking requirements. No implementation or technical plan yet. Gate: developer approves exact specification revision; record approval.

## 2. Plan

Input: approved spec.md, actual codebase, constitution, plan-template.md.
Output: plan.md with concrete contracts, architecture, alternatives, file impact, risks and verification strategy. Verify uncertain dependency/API facts rather than assuming them. Do not implement code. Gate: developer approves technical plan; record revision.

## 3. Decompose

Input: approved spec and plan, tasks-template.md.
Output: tasks.md with atomic tasks, ownership, dependencies, FR/AC mapping, completion criteria and verification commands. Check for cycles and missing coverage. Parallel candidates must have independent file ownership; a Markdown DAG does not run agents. Gate: developer approves execution plan.

## 4. Implement

Read all three approved artifacts and current task status. Select eligible tasks; use test-first where practical, implement, run checks, fix failures. Mark only evidenced tasks complete and record commit/run links. Prefer isolated workspaces for parallel work. If blocked, record cause and resume instructions; continue independent work only where allowed. No silent scope or architecture changes. If approval changes, revisit affected stages.

## 5. Verify

Input: approved artifacts, actual diff, test results, verification-template.md.
Compare each FR and AC against implementation and evidence; check architectural compliance, scope, task completeness and security. Use independent context when possible. Run relevant typecheck, tests, build and runtime/browser checks. Distinguish mocked scenarios from real server/browser evidence. Record actual results in verification.md, including verified code revision and stable run links. FAIL or NOT VERIFIED on required gates blocks ready-for-review. Fix and rerun affected checks; do not rewrite requirements to fit code.

## 6. Review / PR

Open a normal PR only after required verification passes; an explicitly authorized draft may precede completion with limitations disclosed. Link issue, approved artifacts and verification evidence. Include changes, test results, risks and remaining findings. Repeat relevant CI on the PR head and after substantive changes; do not claim CI enforcement if not configured. Developer approves merge. Do not merge or close the issue on your own.

## 7. Feature artifact lifecycle and cleanup

Permanent .sdd/ and root instructions stay in main. Feature working documents live on the feature branch until verification and review. Default for this project: keep main free of completed feature working folders.

Before cleanup, commit the complete approved spec, plan, tasks and verification report. Record exact commit SHA and direct immutable file links in the PR/issue, plus evidence links and key lasting decisions. Ensure the referenced artifact commit will remain reachable (e.g. retained archive ref or merge history that preserves commits); for squash/rebase workflows, preserve a durable archive ref or approved external archive first. CI artifacts can expire, so retain essential outcomes in verification.md. Confirm links and archive access before deleting working files. Remove only the completed feature directory in a separate cleanup commit; rerun affected checks and review the final diff. Never erase unrelated specs or permanent standards. If durable archive cannot be ensured, retain the folder until resolved.

## 8. Resume and exceptions

A new agent reads the issue, instructions and existing artifacts instead of relying on conversation history. Recheck approval and evidence. For small documentation-only infrastructure changes, the developer may explicitly authorize a lightweight workflow with issue acceptance criteria and review evidence rather than recursive feature artifacts. Record the exception. Skills, validators and orchestration are future enhancements, not present enforcement.
