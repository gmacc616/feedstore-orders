"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { z } from "zod";
import { STATUSES } from "@/lib/orders";
import { createClient } from "@/lib/supabase/server";

export async function signIn(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const parsed = z
    .object({ email: z.email(), password: z.string().min(1) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Wrong email or password." };

  redirect("/staff");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/staff/login");
}

const statusUpdate = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(STATUSES),
});

export async function updateStatus(formData: FormData) {
  const parsed = statusUpdate.safeParse(Object.fromEntries(formData));
  if (!parsed.success) throw new Error("Invalid status update");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/staff/login");

  // RLS only lets staff update orders. If this user is not staff, zero rows
  // change and no error is returned, so check that a row actually came back.
  const { data, error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id)
    .select("id");

  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error("Order not found or you are not allowed to change it");

  refresh();
}
