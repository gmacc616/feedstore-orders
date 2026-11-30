import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { PRODUCTS, STATUSES, STATUS_LABELS, type Status } from "@/lib/orders";
import { signOut, updateStatus } from "./actions";

type Order = {
  id: number;
  created_at: string;
  customer_name: string;
  phone: string;
  product: keyof typeof PRODUCTS;
  quantity: number;
  fulfillment: "pickup" | "delivery";
  address: string | null;
  status: Status;
};

export default function StaffPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-12 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Open orders</h1>
        <form action={signOut}>
          <button className="h-10 rounded-lg px-3 text-sm ring-1 ring-stone-300">Sign out</button>
        </form>
      </header>
      <Suspense fallback={<p className="text-stone-500">Loading orders…</p>}>
        <OrderList />
      </Suspense>
    </main>
  );
}

// Reads the session cookie, so it renders per request inside Suspense.
async function OrderList() {
  const supabase = await createClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, created_at, customer_name, phone, product, quantity, fulfillment, address, status")
    .neq("status", "done")
    .neq("status", "cancelled")
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<Order[]>();

  return (
    <>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800">Could not load orders.</p>}
      {/* An empty list for a signed-in user who is not in the staff table is RLS working, not a bug. */}
      {orders && orders.length === 0 && <p className="text-stone-600">No open orders.</p>}

      <ul className="space-y-3">
        {orders?.map((o) => (
          <li key={o.id} className="rounded-2xl bg-white p-4 ring-1 ring-stone-200">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-lg font-semibold">
                {o.quantity} × {PRODUCTS[o.product]}
              </p>
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-sm text-amber-900">{STATUS_LABELS[o.status]}</span>
            </div>
            <p className="mt-1 text-stone-700">
              {o.customer_name} · <a href={`tel:${o.phone}`} className="underline">{o.phone}</a>
            </p>
            <p className="text-sm text-stone-500">
              {o.fulfillment === "delivery" ? `Deliver to ${o.address}` : "Pickup"} ·{" "}
              {new Date(o.created_at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
            </p>
            <form action={updateStatus} className="mt-3 flex gap-2">
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} aria-label={`Status for order ${o.id}`} className="h-11 flex-1 rounded-lg bg-white px-3 ring-1 ring-stone-300">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
              <button className="h-11 rounded-lg bg-stone-900 px-4 font-semibold text-white">Save</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
