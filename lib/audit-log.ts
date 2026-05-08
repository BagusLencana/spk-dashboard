import type { SessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type AuditAction = "CREATE" | "UPDATE" | "DELETE";

type AuditEntity =
  | "Department"
  | "Contract"
  | "SPK"
  | "SPK Update"
  | "User";

type AuditLogInput = {
  action: AuditAction;
  entityType: AuditEntity;
  entityId?: string | null;
  entityLabel: string;
  description: string;
  href?: string | null;
  actor: SessionUser | null;
};

export async function logAuditEvent({
  action,
  entityType,
  entityId,
  entityLabel,
  description,
  href,
  actor,
}: AuditLogInput) {
  try {
    await prisma.auditLog.create({
      data: {
        action,
        entityType,
        entityId: entityId ?? null,
        entityLabel,
        description,
        href: href ?? null,
        actorId: actor?.id ?? null,
        actorName: actor?.name ?? null,
        actorEmail: actor?.email ?? null,
        actorRole: actor?.role ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}
