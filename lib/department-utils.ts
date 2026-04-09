export function normalizeDepartmentName(value: string) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function toDepartmentSlug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toDepartmentDisplayName(value: string) {
  const clean = value.trim().replace(/\s+/g, " ");
  return clean
    .split(" ")
    .map((word) => {
      if (word.toUpperCase() === "HSSE") return "HSSE";
      if (word.toUpperCase() === "IT") return "IT";
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}
