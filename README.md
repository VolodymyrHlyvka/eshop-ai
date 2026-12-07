# eshop-ai

A learning project for AI-assisted frontend development, Spec-Driven Development (SDD), and agentic engineering through an e-commerce application.

## Getting started

Requires Node.js 22.12+ and npm.

```bash
npm ci
```

Start the mock backend in one terminal:

```bash
npm run dev:api
```

Start the frontend in another terminal:

```bash
npm run dev
```

Open the local URL printed by Vite. The catalog uses GET /api/products, proxied to JSON Server at 127.0.0.1:3001/products. The mock data is in db.json.

## Verification

```bash
npm run typecheck
npm test
npm run build
```

GitHub Actions runs these checks remotely. To preview the build, keep the mock backend running and use npm run preview. npm run test:watch starts the test watcher.

The JSON Server and Vite preview configuration are for development only, not production hosting or an authorization boundary. Keep servers bound to loopback. See specs/003-product-catalog/ for feature requirements, plan and task status.
