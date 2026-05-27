import { db } from "../views/db.ts";

export interface Interest {
  id: number;
  programme_id: number;
  student_name: string;
  email: string;
  created_at: string;
  [key: string]: unknown;
}

export function registerInterest(programme_id: number, student_name: string, email: string): void {
  db.query(
    "INSERT INTO interests (programme_id, student_name, email) VALUES (?,?,?)",
    [programme_id, student_name, email]
  );
}

export function getInterestsByProgramme(programme_id: number): Interest[] {
  return db.queryEntries<Interest>(
    "SELECT id, programme_id, student_name, email, created_at FROM interests WHERE programme_id = ? ORDER BY created_at DESC",
    [programme_id]
  );
}

export function deleteInterest(id: number): void {
  db.query("DELETE FROM interests WHERE id = ?", [id]);
}
