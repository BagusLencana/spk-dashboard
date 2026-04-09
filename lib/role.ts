export function isSuperAdmin(role?: string | null) {
  return role === "SUPERADMIN";
}

export function isAdmin(role?: string | null) {
  return role === "ADMIN" || role === "SUPERADMIN";
}
