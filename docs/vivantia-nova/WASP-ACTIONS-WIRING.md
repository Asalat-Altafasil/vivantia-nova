# Wasp Actions Wiring — VIVANTIA NOVA ONE (Stage 7, PROPOSED, NOT APPLIED)

Status: design + staged fragment only. Nothing in this document is wired
into `main.wasp.ts`, no server code exists yet, and the full
`wasp install && wasp build` remains UNVERIFIED (npm registry ECONNRESET
in the build sandbox). Apply only after a successful build, ADR approval,
and mu's fleet-policy decision.

## Mapping: pure handlers → Wasp operations

The pure handlers in `template/app/src/logistics/operations.ts` already
enforce RBAC + validation + audit. Each Wasp wrapper must, server-side:

1. Require an authenticated user (`context.user`); reject otherwise.
2. Resolve the actor's role/division from the database (UserRole) —
   never trust role/division sent by the client.
3. Run the handler inside one Prisma transaction together with the
   audit-event write (transactional audit is owed at wiring time).
4. Return the handler's bilingual error shape unchanged; never leak
   medical-restricted existence (NOT_FOUND/FORBIDDEN must not confirm a
   restricted record to a non-Medical-Coordinator).

| Wasp operation | Type | Handler / util | Auth |
|---|---|---|---|
| `createShipmentAction` | action | `operations.createShipment` | authenticated; handler RBAC |
| `transitionShipmentAction` | action | `operations.transitionShipment` | authenticated; handler RBAC + role targets |
| `assignShipmentAction` | action | `operations.assignShipment` | authenticated; **fleet policy = mu decision, required config, no default** |
| `getShipmentsQuery` | query | `search.searchShipments` | authenticated; medical rows coordinator-only |
| `getShipmentQuery` | query | store lookup + `rbac.can` | authenticated; restricted → generic NOT_FOUND for others |
| `getKpisQuery` | query | `kpis.summarizeKpis` | authenticated; medical excluded unless coordinator |
| `getDocumentUrlQuery` | query | `documents.canReadDocument` + `signedUrlTtlSeconds` | authenticated; mint signed URL server-side only after check |
| `publicTrackingQuery` | query | coarse status only | public; rate-limit/abuse controls owed before launch; restricted/unknown → same generic response |

## Staged fragment (do not apply yet)

`operations.wasp.ts` fragment, following this template's spec-file
convention (`src/admin/admin.wasp.ts`, `src/user/user.wasp.ts`, …).
When approved, it would live at `src/logistics/operations.wasp.ts` and be
imported into `main.wasp.ts` like the other specs — additions only.

```ts
// PROPOSED — not applied. Requires: successful wasp build, ADR approval,
// Prisma schema applied (docs/vivantia-nova/PRISMA-SCHEMA-DRAFT.prisma.txt
// is still a draft), fleet policy decided by mu.
import { action, query } from "@wasp/spec";

import { createShipmentAction } from "./operationsServer" with { type: "ref" };
import { transitionShipmentAction } from "./operationsServer" with { type: "ref" };
import { assignShipmentAction } from "./operationsServer" with { type: "ref" };
import { getShipmentsQuery } from "./operationsServer" with { type: "ref" };
import { getShipmentQuery } from "./operationsServer" with { type: "ref" };
import { getKpisQuery } from "./operationsServer" with { type: "ref" };
import { getDocumentUrlQuery } from "./operationsServer" with { type: "ref" };
import { publicTrackingQuery } from "./operationsServer" with { type: "ref" };

export const operationsSpec = [
  action(createShipmentAction, { entities: ["Shipment", "AuditEvent"] }),
  action(transitionShipmentAction, { entities: ["Shipment", "AuditEvent"] }),
  action(assignShipmentAction, { entities: ["Shipment", "AuditEvent"] }),
  query(getShipmentsQuery, { entities: ["Shipment"] }),
  query(getShipmentQuery, { entities: ["Shipment"] }),
  query(getKpisQuery, { entities: ["Shipment"] }),
  query(getDocumentUrlQuery, { entities: ["Shipment"] }),
  query(publicTrackingQuery, { entities: ["Shipment"] }),
];
```

Notes / owed at wiring:

- `operationsServer.ts` does not exist yet; it must adapt Prisma to the
  `OperationsStore` interface and resolve actor role/division server-side.
- Entity names assume the Prisma draft is applied unchanged — re-check
  against the real schema at that time.
- `publicTrackingQuery` must not distinguish unknown vs restricted
  references, and needs rate limiting before any public launch.
- Medical information stays Restricted/coordinator-only in every
  operation; notifications never carry it (see `notify.ts`).
- No ZATCA, GPS, POD, payment or deployment claim is made here.
