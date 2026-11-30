"use client";

import { useActionState, useState } from "react";
import { placeOrder, type OrderFormState } from "./actions";
import { PRODUCTS } from "@/lib/orders";

const initial: OrderFormState = { status: "idle" };

export function OrderForm() {
  const [state, formAction, pending] = useActionState(placeOrder, initial);
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [quantity, setQuantity] = useState(1);
  const errors = state.status === "invalid" ? state.errors : {};

  if (state.status === "placed") {
    return (
      <div role="status" className="rounded-2xl bg-green-50 p-6 text-center ring-1 ring-green-200">
        <p className="text-lg font-semibold text-green-900">Order received</p>
        <p className="mt-1 text-green-800">We&apos;ll call you to confirm before we load or deliver it.</p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-stone-700">Product</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(PRODUCTS).map(([value, label], i) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-stone-300 has-checked:bg-amber-50 has-checked:ring-2 has-checked:ring-amber-600"
            >
              <input type="radio" name="product" value={value} defaultChecked={i === 0} className="size-5 accent-amber-700" />
              <span className="text-base">{label}</span>
            </label>
          ))}
        </div>
        <FieldError message={errors.product} />
      </fieldset>

      <div>
        <span id="qty-label" className="mb-2 block text-sm font-semibold text-stone-700">Quantity</span>
        <div className="flex items-center gap-3" role="group" aria-labelledby="qty-label">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="size-12 rounded-xl bg-white text-2xl ring-1 ring-stone-300 active:bg-stone-100">−</button>
          <input
            name="quantity"
            inputMode="numeric"
            aria-labelledby="qty-label"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value.replace(/\D/g, "")) || 1)}
            className="h-12 w-20 rounded-xl bg-white text-center text-lg ring-1 ring-stone-300"
          />
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((q) => Math.min(50, q + 1))} className="size-12 rounded-xl bg-white text-2xl ring-1 ring-stone-300 active:bg-stone-100">+</button>
        </div>
        <FieldError message={errors.quantity} />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-stone-700">Pickup or delivery</legend>
        <div className="grid grid-cols-2 rounded-xl bg-stone-200 p-1">
          {(["pickup", "delivery"] as const).map((value) => (
            <label key={value} className="flex h-11 cursor-pointer items-center justify-center rounded-lg text-base capitalize has-checked:bg-white has-checked:font-semibold has-checked:shadow-sm">
              <input type="radio" name="fulfillment" value={value} checked={fulfillment === value} onChange={() => setFulfillment(value)} className="sr-only" />
              {value}
            </label>
          ))}
        </div>
      </fieldset>

      {fulfillment === "delivery" && (
        <Field label="Delivery address" name="address" autoComplete="street-address" error={errors.address} />
      )}

      <Field label="Your name" name="customer_name" autoComplete="name" error={errors.customer_name} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" error={errors.phone} />

      {state.status === "error" && (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-red-800 ring-1 ring-red-200">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="h-14 w-full rounded-xl bg-amber-700 text-lg font-semibold text-white active:bg-amber-800 disabled:opacity-60"
      >
        {pending ? "Placing order…" : "Place order"}
      </button>
    </form>
  );
}

function Field({ label, name, error, ...input }: { label: string; name: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold text-stone-700">{label}</label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-12 w-full rounded-xl bg-white px-4 text-base ring-1 ring-stone-300 aria-invalid:ring-2 aria-invalid:ring-red-500"
        {...input}
      />
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }: { id?: string; message?: string }) {
  return message ? <p id={id} className="mt-1 text-sm text-red-700">{message}</p> : null;
}
