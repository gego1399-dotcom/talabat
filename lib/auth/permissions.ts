import { db } from "@/lib/db";

/** Checks an effective permission inherited from any role assigned to the user. */
export async function hasPermission(userId: string, permissionCode: string): Promise<boolean> {
  const result = await db.query(
    `SELECT EXISTS (
       SELECT 1
       FROM user_roles ur
       JOIN role_permissions rp ON rp.role_id = ur.role_id
       JOIN permissions p ON p.id = rp.permission_id
       JOIN users u ON u.id = ur.user_id
       WHERE ur.user_id = $1 AND p.code = $2 AND u.is_active = true
     ) AS allowed`,
    [userId, permissionCode],
  );
  return result.rows[0]?.allowed === true;
}

/** Returns role codes for an active user. */
export async function getUserRoleCodes(userId: string): Promise<string[]> {
  const result = await db.query(
    `SELECT r.code
       FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id
       JOIN users u ON u.id = ur.user_id
       WHERE ur.user_id = $1 AND u.is_active = true
       ORDER BY r.code`,
    [userId],
  );
  return result.rows.map((row: { code: string }) => row.code);
}
