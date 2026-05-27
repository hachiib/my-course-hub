import { initDB } from "./app/tasks/db-create.ts";
import server from "./app/views/server.ts";

// Create tables and seed demo data on first run (safe to re-run)
await initDB();

console.log("Admin login  →  username: admin  |  password: admin123");
// Deno's built-in HTTP server — no framework, just a function: Request → Response
Deno.serve(server);
