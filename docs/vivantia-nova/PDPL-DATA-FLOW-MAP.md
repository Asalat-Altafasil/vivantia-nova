# PDPL Data Flow Map — DRAFT (Stage 2)

Status: DRAFT — NOT a compliance claim. Requires review by a qualified Saudi
adviser before any real personal data is processed. No hosting region is
chosen. Medical information: Restricted, coordinator-only, never in
notifications, public forms or WhatsApp. Legal/tax/regulatory decisions
require qualified Saudi advisers; this map is not legal advice.

## Principles intended (to be confirmed by adviser)
Purpose limitation, data minimisation, retention limits, security,
transparency, data-subject rights (access/correction/destruction, consent
withdrawal where consent is the basis), processor contracts, cross-border
transfer rules assessed per flow before any transfer.

## Flow inventory (Open SaaS template as cloned; decisions PROPOSED)
| # | Flow / service | Personal data categories | Processor | Region | Cross-border risk | Proposed decision |
|---|---|---|---|---|---|---|
| F-01 | PostgreSQL via Prisma (users, org data) | Account + operational records | Hosting provider REQUIRED | NOT CHOSEN | Depends on region | Keep; region only after adviser review (ADR-002) |
| F-02 | Auth (email/password, social if enabled) | Email, credentials hash, profile | Wasp auth + IdP if social | NOT CHOSEN | IdP-dependent | Email + MFA for admins (ADR-004); social only if approved |
| F-03 | Transactional email | Email addresses, message content | Provider REQUIRED | NOT CHOSEN | Provider-dependent | Choose provider in Stage 8; no sensitive data in subjects |
| F-04 | File upload (S3-compatible) | Uploaded documents (may include personal data) | Storage provider REQUIRED | NOT CHOSEN | Provider-dependent | Private bucket, signed short-lived URLs (Stage 8) |
| F-05 | Payments (Stripe/Polar/Lemon Squeezy in template) | Billing identity, payment tokens | Payment provider | Provider regions | High if enabled | DISABLE unless online billing is real (ADR-003); no ZATCA claim |
| F-06 | Analytics (Plausible/Google in template) | Usage, IP/device data | Analytics provider | Provider regions | Medium | Disable until reviewed notice + consent approach approved |
| F-07 | OpenAI demo app in template | Whatever users paste — risk | OpenAI | Provider regions | High | REMOVE (ADR-005); future AI only via superseding ADR, no personal data |
| F-08 | Application logs / error monitoring | IPs, user ids, error traces | Hosting/monitoring REQUIRED | NOT CHOSEN | Depends | Structured logs with redaction; monitoring only after privacy review (Stage 9) |
| F-09 | Public website + demo contact form | None — form sends/stores nothing (labelled demo) | Static hosting REQUIRED | NOT CHOSEN | Low while demo | Keep demo until Stage 5/8 contact decision + spam/privacy design |
| F-10 | Medical coordination records (future, ONE) | Restricted medical-adjacent data | Internal only | NOT CHOSEN | Must assess | Coordinator-only access, never notifications/forms/WhatsApp; scope licence-bound |

## Open items (all REQUIRED)
- [ ] Data controller identity + privacy contact (Company Info Register #18)
- [ ] Hosting/storage/email regions + processor list, adviser-reviewed
- [ ] Retention schedule per category; deletion procedure
- [ ] Data-subject request procedure + owner
- [ ] Breach notification procedure + owner
- [ ] Cross-border transfer assessment per flow above
- [ ] Published privacy notice (current site page is a legal-review draft)
- [ ] ZATCA applicability for the actual entity (adviser; simulation only until then)
