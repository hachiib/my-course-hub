import { db } from "../views/db.ts";

// SQL injection prevention: every query uses ? placeholders + a separate values array.
// The database driver sends the SQL and values separately — user input is never
// interpreted as SQL code, so injection attacks are impossible.

export interface Programme {
  id: number;
  title: string;
  level: string;
  description: string;
  published: number;
  [key: string]: unknown;
}

export function getPublishedProgrammes(level?: string): Programme[] {
  if (level) {
    return db.queryEntries<Programme>(
      "SELECT id, title, level, description, published FROM programmes WHERE published = 1 AND level = ?",
      [level]
    );
  }
  return db.queryEntries<Programme>(
    "SELECT id, title, level, description, published FROM programmes WHERE published = 1 ORDER BY title"
  );
}

export function getProgrammeById(id: number): Programme | undefined {
  const rows = db.queryEntries<Programme>(
    "SELECT id, title, level, description, published FROM programmes WHERE id = ?",
    [id] // value passed separately — never concatenated into the SQL string
  );
  return rows[0];
}

export function getAllProgrammes(): Programme[] {
  return db.queryEntries<Programme>(
    "SELECT id, title, level, description, published FROM programmes ORDER BY created_at DESC"
  );
}

export function createProgramme(title: string, level: string, description: string): void {
  db.query(
    "INSERT INTO programmes (title, level, description) VALUES (?,?,?)",
    [title, level, description]
  );
}

export function updateProgramme(
  id: number, title: string, level: string, description: string, published: number
): void {
  db.query(
    "UPDATE programmes SET title=?, level=?, description=?, published=? WHERE id=?",
    [title, level, description, published, id]
  );
}

export function deleteProgramme(id: number): void {
  db.query("DELETE FROM programmes WHERE id = ?", [id]);
}
