"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

type DepartmentOption = {
  id: string;
  name: string;
  slug: string;
};

type Props = {
  departments: DepartmentOption[];
};

export function SpkDepartmentTestForm({ departments }: Props) {
  const router = useRouter();

  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [newDepartmentName, setNewDepartmentName] = useState("");
  const [deleteDepartmentId, setDeleteDepartmentId] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(() => {
    return !!selectedDepartmentId || newDepartmentName.trim().length > 0;
  }, [selectedDepartmentId, newDepartmentName]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      let finalDepartmentId = selectedDepartmentId;

      if (!finalDepartmentId && newDepartmentName.trim()) {
        const res = await fetch("/api/departments", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: newDepartmentName,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || "Failed to create department");
        }

        finalDepartmentId = data.id;
      }

      if (!finalDepartmentId) {
        throw new Error("Please select or create a department.");
      }

      setMessage("Department is ready for SPK form.");
      setSelectedDepartmentId("");
      setNewDepartmentName("");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteDepartmentId) {
      setMessage("Please select a department to delete.");
      return;
    }

    const selectedDept = departments.find(
      (dept) => dept.id === deleteDepartmentId,
    );

    const confirmed = window.confirm(
      `Delete department "${selectedDept?.name ?? "this department"}"?`,
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`/api/departments/${deleteDepartmentId}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete department");
      }

      setMessage("Department deleted successfully.");
      setDeleteDepartmentId("");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 rounded-xl border p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Select Existing Department
          </label>
          <select
            value={selectedDepartmentId}
            onChange={(e) => setSelectedDepartmentId(e.target.value)}
            disabled={loading}
            className="w-full rounded-md border px-3 py-2 text-sm"
          >
            <option value="">-- Select department --</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.id}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        <div className="text-sm text-muted-foreground">
          Or create a new department below.
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">New Department Name</label>
          <input
            type="text"
            value={newDepartmentName}
            onChange={(e) => setNewDepartmentName(e.target.value)}
            placeholder="Example: Procurement"
            disabled={loading}
            className="w-full rounded-md border px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !canSubmit}
          className="rounded-md bg-black px-4 py-2 text-sm text-white disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Department"}
        </button>
      </form>

      <div className="border-t pt-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold">Delete Department</h2>
            <p className="text-sm text-muted-foreground">
              Delete unused departments from the list.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Select Department to Delete
            </label>
            <select
              value={deleteDepartmentId}
              onChange={(e) => setDeleteDepartmentId(e.target.value)}
              disabled={loading}
              className="w-full rounded-md border px-3 py-2 text-sm"
            >
              <option value="">-- Select department --</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading || !deleteDepartmentId}
            className="rounded-md border border-red-500 px-4 py-2 text-sm text-red-600 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Delete Department"}
          </button>
        </div>
      </div>

      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}
    </div>
  );
}
