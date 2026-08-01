export type Role = "member" | "officer" | "admin";

const roleHierarchy: Record<Role, number> = {
  member: 0,
  officer: 1,
  admin: 2,
};

export function hasRole(userRole: Role | undefined, requiredRole: Role): boolean {
  if (!userRole) return false;
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
}

export function requireRole(userRole: Role | undefined, requiredRole: Role): void {
  if (!hasRole(userRole, requiredRole)) {
    throw new Error("Forbidden: insufficient permissions");
  }
}

export function canAccessDashboard(userRole: Role | undefined): boolean {
  return hasRole(userRole, "officer");
}

export function canManageRoles(userRole: Role | undefined): boolean {
  return hasRole(userRole, "admin");
}

export function isAdmin(userRole: Role | undefined): boolean {
  return hasRole(userRole, "admin");
}
