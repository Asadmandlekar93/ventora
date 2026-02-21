# MasteryTech Deployment

## Backend (Render)

Use `render.yaml` from repo root or configure manually:

- Root directory: `masterytech-backend`
- Build: `npm install`
- Start: `npm start`

Required environment variables:

- `NODE_ENV=production`
- `PORT=10000`
- `MONGO_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `GEMINI_API_KEY`
- `GEMINI_MODEL=gemini-1.5-flash`
- `AI_MAX_TOKENS=1500`
- `CLIENT_URL=https://<your-netlify-site>.netlify.app`
- `REDIS_URL`

## Frontend (Netlify)

`netlify.toml` already points to:

- Base: `masterytech-frontend`
- Build: `npm run build`
- Publish: `dist`

Set Netlify env var:

- `VITE_API_URL=https://<your-render-service>.onrender.com`

SPA routing is enabled by both:

- `netlify.toml` redirect
- `masterytech-frontend/public/_redirects`

## Smoke Test

1. Register and login.
2. Confirm refresh works after access-token expiry.
3. Confirm logout then refresh fails.
4. Run one workspace checkpoint and verify bars update.
5. Open analytics and competitive pages.
6. Verify planner version increments.
7. Check backend `/metrics` returns Prometheus output.
