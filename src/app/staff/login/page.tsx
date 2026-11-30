"use client";

import { useActionState } from "react";
import { signIn } from "../actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(signIn, {});

  return (
    <main className="mx-auto w-full max-w-sm px-4 pt-16">
      <h1 className="mb-6 text-2xl font-bold">Staff sign in</h1>
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-semibold text-stone-700">Email</label>
          <input id="email" name="email" type="email" autoComplete="username" required className="h-12 w-full rounded-xl bg-white px-4 ring-1 ring-stone-300" />
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-semibold text-stone-700">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="h-12 w-full rounded-xl bg-white px-4 ring-1 ring-stone-300" />
        </div>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <button disabled={pending} className="h-12 w-full rounded-xl bg-stone-900 font-semibold text-white disabled:opacity-60">
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
