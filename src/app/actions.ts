"use server";

import { validateOrder, type FieldErrors } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";

export type OrderFormState =
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "error"; message: string }
  | { status: "placed" };

export async function placeOrder(_prev: OrderFormState, formData: FormData): Promise<OrderFormState> {
  const result = validateOrder(Object.fromEntries(formData));
  if (!result.ok) return { status: "invalid", errors: result.errors };

  const supabase = await createClient();
  // No .select() after insert: visitors may create orders but not read them back (RLS).
  const { error } = await supabase.from("orders").insert(result.order);

  if (error) {
    console.error("placeOrder failed", error.code, error.message);
    return { status: "error", message: "We couldn't place your order. Please call the store." };
  }
  return { status: "placed" };
}
