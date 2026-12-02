# Security Guide

Never commit or expose:
- `.env`
- MongoDB URI/password
- GitHub tokens
- Render secrets
- Postman secrets
- `node_modules`

The public live dashboard must show only sanitized activity.

Customer phone/name values should not be printed unmasked in public logs.

`FRONTEND_ORIGIN` should be restricted to the intended frontend origin in hosted production.

The phone-based My Enrolments lookup is a learning-project convenience, not authentication.
