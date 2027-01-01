# Document access guard — design (PROPOSED, V31, 2027-01-01)

Status: PROPOSED. Pure core built and tested; NOT wired into any
Wasp query, action, or route. Document download is NOT live: no
storage bucket exists, and the storage region/provider are Stage 2
decisions (PDPL first). No compliance claim.

## What exists
`template/app/src/logistics/documentAccess.ts` —
`guardedDocumentAccess(deps, { actor, payload })` composing the
existing `documents.ts` policy, `rbac.ts` access rules, and
`audit.ts` events, with injected record lookup, audit sink, and
signed-URL minter.

- Actor is server-resolved by the caller (session + DB role and
  division, never client input). A payload carrying actorId, role,
  division, classification, storage key, bucket, URL, or similar
  fields is rejected with bilingual errors, never honoured.
- Existence hiding: unknown document, denied document (including
  medical-Restricted for everyone except the Medical Coordinator,
  Owner/Admin included), cross-division document, malformed stored
  record, and lookup failure all return the identical generic
  bilingual not-found outcome. Values are never echoed.
- Classification is recomputed from document kind, and MEDICAL
  division is always Restricted. A stored classification can only
  raise access control, never lower it; an unrecognised stored
  value fails closed to Restricted.
- Audit before mint: a `DOCUMENT_ACCESSED` (or
  `MEDICAL_RECORD_ACCESSED` for Restricted) event whose summary
  carries kind/classification only — no file name, no medical
  details — is recorded before any URL is minted. Audit failure
  fails closed: nothing is minted, generic bilingual unavailable.
- TTL is clamped by the existing policy (INTERNAL at most 900s,
  RESTRICTED at most 300s); a requested lifetime can shorten but
  never extend it. Mint failure or an empty URL is generic.

## Wiring prerequisites (none done)
1. Mu / Stage 2 decisions: storage provider and region after PDPL
   review, bucket privacy, malware scanning, retention/deletion
   policy, and who may upload each document kind.
2. Schema + migration for document records (kind, division,
   classification derived at write time, storage key server-only);
   migration currently NOT applied.
3. A Wasp query/action that resolves the actor server-side, calls
   this core, and returns the URL only to that authenticated actor;
   rate limiting and abuse controls on the route.
4. Audit persistence in the same transaction discipline as other
   Stage 6 events, with medical audit visibility coordinator-only.
5. Upload path guarded the same way (validateDocumentInput +
   classification derived, never client-supplied) — not built here.

## Limits
- No bucket, signed URL, upload, or download exists; `mintSignedUrl`
  is injected and unwired. Medical documents remain Restricted and
  coordinator-only, never an ordinary attachment, never in
  notifications, public forms, or WhatsApp.
- Arabic copy needs native proof.
