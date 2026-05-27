import { db } from "../views/db.ts";

export interface Module {
  id: number;
  programme_id: number;
  title: string;
  description: string;
  year: number;
  leader_name: string;
  [key: string]: unknown;
}

export function getModulesByProgramme(programmeId: number): Module[] {
  return db.queryEntries<Module>(
    "SELECT id, programme_id, title, description, year, leader_name FROM modules WHERE programme_id = ? ORDER BY year ASC",
    [programmeId]
  );
}

export function createModule(
  programme_id: number, title: string, description: string, year: number, leader_name: string
): void {
  db.query(
    "INSERT INTO modules (programme_id, title, description, year, leader_name) VALUES (?,?,?,?,?)",
    [programme_id, title, description, year, leader_name]
  );
}

export function deleteModule(id: number): void {
  db.query("DELETE FROM modules WHERE id = ?", [id]);
}
