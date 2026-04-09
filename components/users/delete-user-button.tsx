"use client";

type DeleteUserButtonProps = {
  userId: string;
  userName: string;
  action: (formData: FormData) => void;
};

export default function DeleteUserButton({
  userId,
  userName,
  action,
}: DeleteUserButtonProps) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        const ok = window.confirm(`Delete user "${userName}"?`);
        if (!ok) {
          e.preventDefault();
        }
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <button
        type="submit"
        className="rounded-md border border-destructive/40 px-3 py-1.5 text-sm font-medium text-destructive transition hover:bg-destructive/10"
      >
        Delete
      </button>
    </form>
  );
}
