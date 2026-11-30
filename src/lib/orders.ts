import { z } from "zod";

export const PRODUCTS = {
  layer_feed: "Layer feed (50 lb)",
  starter_feed: "Starter feed (50 lb)",
  hay_bale: "Hay bale",
  mineral_block: "Mineral block",
} as const;

export const STATUSES = ["new", "confirmed", "out_for_delivery", "done", "cancelled"] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  new: "New",
  confirmed: "Confirmed",
  out_for_delivery: "Out for delivery",
  done: "Done",
  cancelled: "Cancelled",
};

// Mirrors the CHECK constraints in supabase/migrations/0001_orders.sql,
// so bad input gets a friendly message instead of a database error.
export const orderSchema = z
  .object({
    customer_name: z.string().trim().min(2, "Enter your name").max(80),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+() -]{7,20}$/, "Enter a valid phone number"),
    product: z.enum(Object.keys(PRODUCTS) as [keyof typeof PRODUCTS], "Choose a product"),
    quantity: z.coerce.number().int().min(1, "At least 1").max(50, "Call us for more than 50"),
    fulfillment: z.enum(["pickup", "delivery"], "Choose pickup or delivery"),
    address: z.string().trim().max(200).optional(),
  })
  .refine((o) => o.fulfillment === "pickup" || (o.address && o.address.length >= 5), {
    path: ["address"],
    message: "Enter a delivery address",
  })
  .transform((o) => ({ ...o, address: o.fulfillment === "delivery" ? o.address : undefined }));

export type OrderInput = z.infer<typeof orderSchema>;

export type FieldErrors = Partial<Record<keyof OrderInput, string>>;

export function validateOrder(raw: Record<string, unknown>):
  | { ok: true; order: OrderInput }
  | { ok: false; errors: FieldErrors } {
  const result = orderSchema.safeParse(raw);
  if (result.success) return { ok: true, order: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as keyof OrderInput;
    errors[field] ??= issue.message;
  }
  return { ok: false, errors };
}
