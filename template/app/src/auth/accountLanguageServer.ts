// VIVANTIA NOVA — account language saving action (Stage 6, V24).
// The Settings language choice now saves to the signed-in account
// (User.preferredLanguage, added V23; migration still NOT applied —
// do not deploy this schema until it runs, see STAGE-TRACKER.md).
//
// Safety rules: authenticated only; the row updated is always
// context.user.id, never a client-supplied id (the strict schema and
// validatePreferredLanguageUpdate both reject extra fields); only
// 'en' | 'ar' | null (clear back to unknown = bilingual emails) is
// accepted. This grants no role, division, or medical access — it
// writes one preference field on the caller's own account.
import { HttpError } from "wasp/errors";
import type { UpdateMyPreferredLanguage } from "wasp/server/operations";
import * as z from "zod";
import { ensureArgsSchemaOrThrowHttpError } from "../server/validation";
import type { Lang } from "./authContent";
import {
  normalizeAccountLanguage,
  validatePreferredLanguageUpdate,
} from "./accountLanguage";

const updateMyPreferredLanguageInputSchema = z
  .object({ language: z.enum(["en", "ar"]).nullable() })
  .strict();

type UpdateMyPreferredLanguageInput = z.infer<
  typeof updateMyPreferredLanguageInputSchema
>;

export const updateMyPreferredLanguage: UpdateMyPreferredLanguage<
  UpdateMyPreferredLanguageInput,
  { preferredLanguage: Lang | null }
> = async (rawArgs, context) => {
  const args = ensureArgsSchemaOrThrowHttpError(
    updateMyPreferredLanguageInputSchema,
    rawArgs,
  );
  // Defence in depth: same fail-closed rules as the pure validator,
  // so the action stays safe even if the schema above ever loosens.
  const validated = validatePreferredLanguageUpdate(args);
  if (!validated.ok) {
    throw new HttpError(400, "Invalid language.");
  }
  if (!context.user) {
    throw new HttpError(401, "Authentication required.");
  }
  const updated = await context.entities.User.update({
    where: { id: context.user.id },
    data: { preferredLanguage: validated.language },
    select: { preferredLanguage: true },
  });
  return {
    preferredLanguage: normalizeAccountLanguage(updated.preferredLanguage),
  };
};
