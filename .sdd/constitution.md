# Engineering Constitution — v1.0.0

## 1. Specification first
Use the issue as initial input and approved spec.md as functional source of truth. Do not invent missing business requirements. Resolve blocking ambiguity with the developer.

## 2. Explicit approval
Human approval is required for the functional specification, technical plan and task plan before implementation. Record approval source and revision; do not equate AI-generated status with human approval. A changed approved requirement or architectural decision requires review of affected artifacts.

## 3. Simplicity and consistency
Prefer the simplest solution compatible with the actual codebase. Preserve established conventions and dependency versions unless justified and approved. Avoid speculative abstractions and out-of-scope functionality.

## 4. Type safety and secure boundaries
Keep strict TypeScript where applicable. Validate untrusted external data at runtime as appropriate. Never commit secrets or sensitive production data; minimize permissions. Disclose dependency security findings and obtain approval for consequential remediation decisions.

## 5. Testability and traceability
Assign stable FR, AC and task IDs. Every functional requirement must map to at least one verifiable acceptance criterion, implementation task and verification result. Use test-first development when practical; distinguish unit, integration and real-browser evidence.

## 6. Evidence-based completion
Never mark tasks or acceptance criteria complete without actual evidence. Record commands, environment, commit and outcomes. Use PASS, FAIL or NOT VERIFIED. Report blockers, retry limits and missing coverage; never fabricate results or weaken tests to obtain a pass.

## 7. Scope and review
Do not modify unrelated code or silently revise approved artifacts. Keep changes reviewable. Do not merge, deploy or close an issue without authorization. Use independent verification context when possible; CI is deterministic execution evidence, not a replacement for requirements review.

## 8. Persistent context
Keep feature documents and task status available throughout delivery. Before cleanup, preserve approved revisions and verification evidence in durable Git history and link them from the issue/PR. Never delete the only accessible copy.
