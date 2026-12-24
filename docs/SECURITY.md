# Security notes

## Included controls

- Passwords are hashed with BCrypt cost 12.
- Access tokens are short-lived and signed with an environment-provided HMAC key.
- Refresh tokens are opaque random values; only SHA-256 hashes are persisted. Refresh rotates and revokes the prior token.
- Refresh tokens are delivered through HttpOnly, SameSite=Lax cookies. Set `SECURE_COOKIES=true` when using HTTPS.
- Review endpoints always query by both review ID and authenticated owner ID.
- Review source length and language/focus values are validated server-side.
- AI requests are backend-only; provider keys are never sent to the browser.
- AI text is parsed into a fixed schema, length-limited, line-range checked, and rendered as text.
- Submitted source is never executed, compiled, or passed to a shell.
- Application logs avoid recording source code, passwords, access tokens, and provider keys.
- Login/registration and review submission have rate limits.

## Before production

1. Replace the local JWT secret with at least 32 cryptographically random bytes, stored in a managed secret store.
2. Set `SECURE_COOKIES=true`, use HTTPS, and configure exact trusted CORS origins.
3. Use MongoDB authentication, TLS, private networking, least-privilege database access, and tested backups.
4. Configure request/connection limits at the reverse proxy and hosting platform.
5. Review Gemini data handling, retention, region, and contractual requirements before transmitting proprietary source code.
6. Define review retention and user/account deletion processes including backup lifecycle.
7. Replace in-memory rate limiting and the in-process async queue before running multiple backend instances.
8. Add an external secret scanner, dependency vulnerability scanning, penetration testing, and security review.
9. Test cookie behaviour behind the actual production domain and reverse proxy.
10. Do not treat model output as a formal security audit. Human review remains required.
