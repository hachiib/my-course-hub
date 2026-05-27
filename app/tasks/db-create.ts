import { db, hashPassword } from "../views/db.ts";

// Creates all tables (safe to re-run — IF NOT EXISTS)
function createTables(): void {
  db.execute(`
    CREATE TABLE IF NOT EXISTS programmes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      title       TEXT    NOT NULL,
      level       TEXT    NOT NULL CHECK(level IN ('Undergraduate','Postgraduate')),
      description TEXT    NOT NULL,
      published   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT    DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.execute(`
    CREATE TABLE IF NOT EXISTS modules (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      programme_id  INTEGER NOT NULL,
      title         TEXT    NOT NULL,
      description   TEXT    NOT NULL,
      year          INTEGER NOT NULL CHECK(year BETWEEN 1 AND 4),
      leader_name   TEXT    NOT NULL,
      FOREIGN KEY (programme_id) REFERENCES programmes(id) ON DELETE CASCADE
    )
  `);

  db.execute(`
    CREATE TABLE IF NOT EXISTS interests (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      programme_id   INTEGER NOT NULL,
      student_name   TEXT    NOT NULL,
      email          TEXT    NOT NULL,
      created_at     TEXT    DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (programme_id) REFERENCES programmes(id) ON DELETE CASCADE
    )
  `);

  db.execute(`
    CREATE TABLE IF NOT EXISTS admins (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL
    )
  `);
}

async function seedData(): Promise<void> {
  console.log("Seeding database...");

  db.query("INSERT INTO programmes (title, level, description, published) VALUES (?,?,?,?)", [
    "BSc Computer Science", "Undergraduate",
    "A broad degree covering algorithms, software engineering, databases, and systems programming.", 1,
  ]);
  db.query("INSERT INTO programmes (title, level, description, published) VALUES (?,?,?,?)", [
    "BSc Cyber Security", "Undergraduate",
    "Focused on ethical hacking, network defence, cryptography, and digital forensics.", 1,
  ]);
  db.query("INSERT INTO programmes (title, level, description, published) VALUES (?,?,?,?)", [
    "MSc Artificial Intelligence", "Postgraduate",
    "Advanced study of machine learning, neural networks, NLP, and AI ethics.", 1,
  ]);
  db.query("INSERT INTO programmes (title, level, description, published) VALUES (?,?,?,?)", [
    "BSc Software Engineering", "Undergraduate",
    "Agile development, testing, CI/CD pipelines, and large-scale system design.", 0,
  ]);

  const modules: [number, string, string, number, string][] = [
    [1, "Introduction to Programming",    "Core programming concepts using Python and TypeScript.",  1, "Dr. Smith"],
    [1, "Web Development Fundamentals",   "HTML, CSS, and JavaScript from the ground up.",           1, "Prof. Johnson"],
    [1, "Data Structures & Algorithms",   "Arrays, trees, graphs, sorting, and Big O notation.",    2, "Dr. Williams"],
    [1, "Database Systems",               "Relational databases, SQL, and normalisation.",           2, "Prof. Brown"],
    [1, "Advanced Web Development",       "Deno, TypeScript, MVC pattern, REST APIs.",               3, "Dr. Stuart"],
    [2, "Network Security",               "Firewalls, VPNs, IDS/IPS, and secure protocols.",        1, "Dr. Clarke"],
    [2, "Ethical Hacking",                "Penetration testing tools and methodologies.",            2, "Prof. Davies"],
    [2, "Digital Forensics",              "Investigating incidents and recovering evidence.",         3, "Dr. Evans"],
    [3, "Machine Learning",               "Supervised and unsupervised learning algorithms.",        1, "Prof. Wilson"],
    [3, "Deep Learning",                  "CNNs, RNNs, transformers, and training techniques.",      1, "Dr. Taylor"],
  ];

  for (const [pid, title, desc, year, leader] of modules) {
    db.query(
      "INSERT INTO modules (programme_id, title, description, year, leader_name) VALUES (?,?,?,?,?)",
      [pid, title, desc, year, leader]
    );
  }

  const hash = await hashPassword("admin123");
  db.query("INSERT OR IGNORE INTO admins (username, password_hash) VALUES (?,?)", ["admin", hash]);

  console.log("Done. Admin credentials: admin / admin123");
}

// Entry point called from server.ts on startup
export async function initDB(): Promise<void> {
  createTables();
  const count = db.query<[number]>("SELECT COUNT(*) FROM programmes")[0][0];
  if (count === 0) {
    await seedData();
  }
}
