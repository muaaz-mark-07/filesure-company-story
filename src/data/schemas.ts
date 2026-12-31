// The "mini" build has the same checks with a much smaller download.
import * as z from "zod/mini";

const text = z.string().check(z.trim(), z.minLength(1));
const count = z.int().check(z.nonnegative());

export const envelopeSchema = z.looseObject({
  company: text,
  note: z.catch(z.optional(z.string()), undefined),
  filings: z.array(z.unknown()),
});

/**
 * Required fields per form. The filing date, unit and financial year are checked
 * by their own parsers, which give more specific issues than a schema can.
 */
export const formSchemas = {
  Accounts: z.looseObject({ revenue: z.number(), profit: z.number() }),
  "Annual return": z.looseObject({ shareholders: count }),
  Incorporation: z.looseObject({ directors: z.array(text), capital_inr: z.number() }),
  "Share allotment": z.looseObject({ shares: count, raised_inr: z.number() }),
  "Loan registered": z.looseObject({ lender: text, amount_inr: z.number() }),
  "Loan repaid": z.looseObject({ lender: text, amount_inr: z.number() }),
  "Director joined": z.looseObject({ name: text }),
  "Director left": z.looseObject({ name: text }),
} as const;

export type FilingForm = keyof typeof formSchemas;

export function isKnownForm(form: string): form is FilingForm {
  return Object.hasOwn(formSchemas, form);
}
