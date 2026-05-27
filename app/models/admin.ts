import { db, hashPassword } from "../views/db.ts";

export interface Admin {
  id: number;
  username: string;
}

export async function findAdminByCredentials(
  username: string,
  password: string
): Promise<Admin | null> {
  const hash = await hashPassword(password);
  const rows = db.queryEntries<{ id: number; username: string }>(
    "SELECT id, username FROM admins WHERE username = ? AND password_hash = ?",
    [username, hash]
  );
  return rows[0] ?? null;
}
