"use client";

import { useActionState } from "react";
import Link from "next/link";
import { createUser, type CreateUserFormState } from "./actions";

const initialState: CreateUserFormState = {
  success: false,
  error: null,
};

export default function CreateUserForm() {
  const [state, formAction, isPending] = useActionState(
    createUser,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      {state.error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Enter full name"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
        />
      </div>

      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="Enter email"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          placeholder="Minimum 8 characters"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
        />
      </div>

      <div>
        <label htmlFor="role" className="mb-2 block text-sm font-medium">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue="USER"
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2"
        >
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
          <option value="SUPERADMIN">SUPERADMIN</option>
        </select>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? "Creating..." : "Create User"}
        </button>

        <Link
          href="/users"
          className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
