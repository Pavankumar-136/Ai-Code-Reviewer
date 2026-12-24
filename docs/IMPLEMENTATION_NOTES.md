# Implementation notes

- The source follows the supplied SRS structure: layered Spring controllers/services/repositories/DTOs, MongoDB persistence, provider adapter, and a React client.
- Java is the only enabled language in this release. `CreateReviewRequest` rejects other languages and the UI exposes Java only.
- `AI_PROVIDER=mock` starts without credentials and is deliberately limited. Use `AI_PROVIDER=gemini` with `GEMINI_API_KEY` for actual model-based review.
- `ReviewProcessor` uses a bounded Spring async executor and persists lifecycle transitions. If the process restarts while a review is pending/processing, startup recovery marks it failed with a safe resubmission message.
- The static analyzer is deterministic and intentionally small. It identifies a few suspicious text patterns; it is not a full Java parser, compiler, or SAST engine.
- MongoDB indexes are created at startup for normalized unique email, owner/time history queries, and expiring refresh sessions.
- The frontend keeps the access token in memory rather than localStorage. On page reload it exchanges the HttpOnly refresh cookie for a new access token.
