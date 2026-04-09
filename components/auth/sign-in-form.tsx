"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignInForm() {
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(formData: FormData) {
    setMessage("");
    setErrorMessage("");

    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const { error } = await authClient.signIn.email(
      {
        email,
        password,
        callbackURL: "/spk",
      },
      {
        onError: (ctx) => {
          if (ctx.error.status === 403) {
            setMessage("Please verify your email first.");
            return;
          }
          setErrorMessage(ctx.error.message);
        },
      },
    );

    if (error && !message) {
      setErrorMessage(error.message || "An error occurred");
    }
  }

  return (
    <form
      action={async (formData) => {
        await onSubmit(formData);
      }}
      className="space-y-4 rounded-xl border bg-background p-6"
    >
      <h1 className="text-2xl font-semibold">Sign in</h1>

      <input
        name="email"
        type="email"
        placeholder="name@pertamina.com"
        className="w-full rounded-md border p-2"
      />

      <input
        name="password"
        type="password"
        placeholder="Password"
        className="w-full rounded-md border p-2"
      />

      <button type="submit" className="w-full rounded-md border px-4 py-2">
        Sign in
      </button>

      {message ? <p className="text-sm">{message}</p> : null}
      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}
    </form>
  );
}
