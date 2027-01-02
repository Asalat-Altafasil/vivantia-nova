// VIVANTIA NOVA account-language spec (V24) — template spec-file
// convention (cf. src/logistics/operations.wasp.ts). One action:
// the signed-in user saves their own account language from Settings.
// Entities: User only — no role, division, or medical data touched.
import { action, type Spec } from "@wasp/spec";

import { updateMyPreferredLanguage } from "./accountLanguageServer" with { type: "ref" };

export const accountLanguageSpec: Spec = [
  action(updateMyPreferredLanguage, { entities: ["User"] }),
];
