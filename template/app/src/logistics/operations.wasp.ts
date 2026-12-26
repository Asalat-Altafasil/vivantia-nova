// VIVANTIA NOVA operations spec (V15) — template spec-file convention
// (cf. src/user/user.wasp.ts). wasp compile PASSED 2026-12-26 (Wasp 0.27,
// Node 26.15.1); still requires schema.prisma additions applied via real
// migration, fleet policy decided by mu (required config, no default),
// and /track rate-limit wiring (adapter ready, key source owed).
import { action, query, type Spec } from "@wasp/spec";

import { createShipmentAction } from "./operationsServer" with { type: "ref" };
import { transitionShipmentAction } from "./operationsServer" with { type: "ref" };
import { assignShipmentAction } from "./operationsServer" with { type: "ref" };
import { getShipmentsQuery } from "./operationsServer" with { type: "ref" };
import { getShipmentQuery } from "./operationsServer" with { type: "ref" };
import { getKpisQuery } from "./operationsServer" with { type: "ref" };
import { getDocumentUrlQuery } from "./operationsServer" with { type: "ref" };
import { publicTrackingQuery } from "./operationsServer" with { type: "ref" };

export const operationsSpec: Spec = [
  action(createShipmentAction, { entities: ["Shipment", "AuditEvent", "UserRole", "Division"] }),
  action(transitionShipmentAction, { entities: ["Shipment", "AuditEvent", "UserRole"] }),
  action(assignShipmentAction, { entities: ["Shipment", "AuditEvent", "UserRole", "Division"] }),
  query(getShipmentsQuery, { entities: ["Shipment", "UserRole"] }),
  query(getShipmentQuery, { entities: ["Shipment", "UserRole"] }),
  query(getKpisQuery, { entities: ["Shipment", "UserRole"] }),
  query(getDocumentUrlQuery, { entities: ["Shipment", "UserRole"] }),
  query(publicTrackingQuery, { entities: ["Shipment"] }),
];
