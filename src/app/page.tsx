import { OrderForm } from "./order-form";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-12 pt-8">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-amber-800">Green Acres Feed &amp; Supply</p>
        <h1 className="mt-1 text-3xl font-bold text-stone-900">Order feed online</h1>
        <p className="mt-2 text-stone-600">Pick it up at the store or we&apos;ll deliver it. We call to confirm every order.</p>
      </header>
      <OrderForm />
    </main>
  );
}
