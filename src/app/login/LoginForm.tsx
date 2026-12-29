"use client";

import { useActionState } from "react";
import { login } from "./actions";

const field = "mt-2 h-12 w-full rounded-xl border border-line bg-surface px-4";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" autoComplete="email" required defaultValue={state.email} className={field} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>
      {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      <button disabled={pending} className="h-12 w-full cursor-pointer rounded-full bg-accent font-semibold transition-opacity hover:opacity-90 disabled:opacity-60">
        {pending ? "Memeriksa" : "Masuk"}
      </button>
    </form>
  );
}