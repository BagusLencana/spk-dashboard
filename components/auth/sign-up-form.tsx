"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export function SignUpForm() {
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function onSubmit(formData: FormData) {
    setMessage("");
    setErrorMessage("");

    const name = String(formData.get("name") || "");
    const email = String(formData.get("email") || "");
    const password = String(formData.get("password") || "");

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      callbackURL: "/dashboard",
    });

    if (error) {
      setErrorMessage(error.message || "An error occurred");
      return;
    }

    setMessage("Check your email to verify your account.");
  }

  return (
    <form
      action={async (formData) => {
        await onSubmit(formData);
      }}
      className="space-y-4 rounded-xl border bg-background p-6"
    >
      <h1 className="text-2xl font-semibold">Register</h1>

      <input
        name="name"
        placeholder="Full name"
        className="w-full rounded-md border p-2"
      />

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
        Create account
      </button>

      {message ? <p className="text-sm">{message}</p> : null}
      {errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}
    </form>
  );
}
