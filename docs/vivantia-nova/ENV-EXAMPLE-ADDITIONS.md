# Env example additions — VIVANTIA NOVA (V16, PROPOSED)

Additions to the template's `.env.server.example` / `.env.client.example`
for when the app is wired. **No secret values here or anywhere in the
repo** — names + REQUIRED placeholders only; real values live in the
deployment secret store (see `docs/runbooks/secrets-management.md`).
Nothing below is configured yet; the wasp build is still UNVERIFIED.

## Server (`.env.server.example` additions)

```bash
# --- VIVANTIA NOVA ONE (planned internal platform) ---
# Fleet assignment policy — REQUIRED, mu decision open (Stage 6/7).
# One of: SHARED | DIVISION_LOCKED | COORDINATOR_OVERRIDE
# No default: operations reject cross-division assignment until set
# from mu's explicit decision. Do not guess a value.
VN_FLEET_POLICY=REQUIRED

# Email sender — REQUIRED, not yet supplied (Stage 2/4).
# Verified sender on the real domain once domain + provider are chosen
# (PDPL data-flow map first). Template placeholder me@example.com must
# be replaced before any real send; medical content is never emailed.
VN_EMAIL_FROM=REQUIRED
VN_EMAIL_PROVIDER=REQUIRED

# Organisation identity for server records — REQUIRED company facts.
VN_ORGANIZATION_ID=REQUIRED

# Demo seed guard — fictional seed (src/logistics/seedDemo.ts) may only
# load when this is exactly "local-demo". Never set in production.
VN_DEMO_SEED_ENV=
```

Notes:

- Payments/AI/social-auth template vars stay **unset** per ADR-003/004/005
  (all PROPOSED): no Stripe/Lemon Squeezy/Polar/Paddle, no OpenAI, no
  Google/GitHub/Discord client secrets unless mu approves a superseding
  ADR. Their presence in the template example is not an instruction to
  configure them.
- `ADMIN_EMAILS` (template) must be real named admins only — never a
  shared account; medical access is Medical-Coordinator-only regardless.
- Storage (documents bucket/region) is a Stage 2 PDPL decision — no
  `AWS_S3_*` values until region/provider are decided and recorded.
- Database URL/region: ADR-002 PROPOSED, no region chosen before the
  PDPL map; Wasp-managed local DB needs no `DATABASE_URL` in dev.

## Client (`.env.client.example` additions)

```bash
# No VIVANTIA NOVA client vars yet. Analytics (GA/Plausible) only after
# a privacy decision + consent design; do not add trackers by default.
```

## Gate

Setting `VN_FLEET_POLICY`, `VN_EMAIL_FROM` or any provider value requires
mu's recorded decision (decision log Q-003 fleet, Stage 2 facts/sender) —
an env value typed by a developer is not that decision.
