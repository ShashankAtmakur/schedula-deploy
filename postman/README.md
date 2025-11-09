Schedula — Postman collection for Week 1

Overview

This folder contains a Postman collection and environment to exercise the Week 1 backend flows for the existing Next.js + Prisma backend in this repository.

Files

- `Schedula API.postman_collection.json` — Postman collection (v2.1) with requests for:
  - Signup (email/password)
  - Signin (email/password)
  - Signout
  - Send OTP / Verify OTP
  - Google sign-in via ID token (server-side verification)
  - OAuth redirect exchange (`/api/v1/auth/oauth-token`) — use browser-based sign-in first (see below)
  - Patient profile upsert / get
  - Doctor profile upsert / get
  - Doctor availability set / get
  - Admin list & approve verification requests

- `Schedula Environment.postman_environment.json` — environment with variables you should set before running requests (baseUrl, emails, tokens, etc.)

OAuth (Google) notes

This backend implements NextAuth redirect-style Google OAuth and also exposes `/api/v1/auth/oauth-token` which exchanges the server NextAuth session for your app JWTs. Because OAuth requires browser redirects and consent, do the following when you want to test the full Google flow:

1. Open a browser and go to: `{{baseUrl}}/api/auth/signin` and click the Google provider. Complete the Google consent flow. (Make sure your `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `NEXTAUTH_SECRET` are set in `.env` and the dev server is running.)

2. After the browser finishes and you have a valid NextAuth session, import this collection into Postman and run the request `Auth - OAuth -> App Token (exchange NextAuth session)` to get app JWT tokens. The response sets `accessToken` and `refreshToken` (collection `test` scripts save these into environment variables).

Testing tips

- For local, set `baseUrl` to `http://localhost:3000` in the environment file.
- For ease while developing, the project includes a middleware dev-bypass using headers `x-dev-bypass`, `x-dev-user-id`, `x-dev-user-role` — you can set those headers to simulate authenticated requests when JWT flows are not configured. Prefer using real JWTs when possible.
- If you run `Auth - Send OTP`, the OTP will be persisted to the `Otp` table; if Twilio is not configured the server logs the OTP to console. You can copy that OTP into `lastOtp` environment variable before running `Auth - Verify OTP`.

Importing into Hoppscotch

Hoppscotch supports Postman collections import; upload `Schedula API.postman_collection.json` and the environment variables file to quickly reproduce the requests.

If you want, I can:
- Add a Hoppscotch workspace export.
- Add an automated Newman runner (node script) to run the collection from CLI.
- Update `scripts/test-api.js` to import environment values and automatically run some key happy-path requests.

