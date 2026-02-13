import bcrypt from "bcryptjs";
import { db } from "./db";

// Create tables
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  start_date TEXT,  -- store ISO string: 2026-02-10 or full ISO
  end_date TEXT,
  status TEXT NOT NULL CHECK(status IN ('to_do','in_progress','done')),
  device_name TEXT NOT NULL,
  parameters TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
`);

const exercises = [
  {
    email: "jan.nowak@example.com",
    start_date: "2026-01-05T16:09:53.470Z",
    end_date: "2026-01-05T16:09:53.470Z",
    status: "done",
    device_name: "Treadmill",
    parameters: "speed=9kmh;duration=20m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: "2026-01-10T16:09:53.470Z",
    end_date: "2026-01-10T16:09:53.470Z",
    status: "done",
    device_name: "Bike",
    parameters: "resistance=6;duration=30m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: "2026-01-15T16:09:53.470Z",
    end_date: "2026-01-15T16:09:53.470Z",
    status: "done",
    device_name: "Rowing Machine",
    parameters: "strokes=24spm;duration=15m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: "2026-01-20T16:09:53.470Z",
    end_date: "2026-01-21T16:09:53.470Z",
    status: "done",
    device_name: "Elliptical",
    parameters: "level=5;duration=25m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: "2026-02-01T16:09:53.470Z",
    end_date: null,
    status: "in_progress",
    device_name: "Bike",
    parameters: "resistance=7;duration=35m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: "2026-02-03T16:09:53.470Z",
    end_date: null,
    status: "in_progress",
    device_name: "Treadmill",
    parameters: "speed=10kmh;duration=25m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Rowing Machine",
    parameters: "strokes=26spm;duration=20m",
  },
  {
    email: "jan.nowak@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Stepper",
    parameters: "level=4;duration=30m",
  },
  {
    email: "anna.kowalska@example.com",
    start_date: "2026-01-08T16:09:53.470Z",
    end_date: "2026-01-08T16:09:53.470Z",
    status: "done",
    device_name: "Bike",
    parameters: "resistance=5;duration=20m",
  },
  {
    email: "anna.kowalska@example.com",
    start_date: "2026-01-18T16:09:53.470Z",
    end_date: "2026-01-18T16:09:53.470Z",
    status: "done",
    device_name: "Treadmill",
    parameters: "speed=8kmh;duration=15m",
  },
  {
    email: "anna.kowalska@example.com",
    start_date: "2026-01-25T16:09:53.470Z",
    end_date: null,
    status: "in_progress",
    device_name: "Elliptical",
    parameters: "level=6;duration=20m",
  },
  {
    email: "anna.kowalska@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Rowing Machine",
    parameters: "strokes=22spm;duration=15m",
  },
  {
    email: "anna.kowalska@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Bike",
    parameters: "resistance=6;duration=25m",
  },
  {
    email: "dominika.nowak@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Rowing Machine",
    parameters: "strokes=22spm;duration=15m",
  },
  {
    email: "dominika.nowak@example.com",
    start_date: null,
    end_date: null,
    status: "to_do",
    device_name: "Bike",
    parameters: "resistance=6;duration=25m",
  },
];

const users = [
  {
    firstName: "Jan",
    lastName: "Nowak",
    email: "jan.nowak@example.com",
    password: "password123",
  },
  {
    firstName: "Anna",
    lastName: "Kowalska",
    email: "anna.kowalska@example.com",
    password: "password123",
  },
  {
    firstName: "Dominika",
    lastName: "Nowak",
    email: "dominika.nowak@example.com",
    password: "password123",
  },
];

const userExists = db.prepare("SELECT id FROM users WHERE email = ?");
const insertUser = db.prepare(
  "INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)",
);

const getUserId = db.prepare("SELECT id FROM users WHERE email = ?");
const exExists = db.prepare(
  "SELECT id FROM exercises WHERE user_id = ? AND start_date = ? AND end_date = ? AND device_name = ?",
);
const insertEx = db.prepare(
  `INSERT INTO exercises (user_id, start_date, end_date, status, device_name, parameters)
   VALUES (?, ?, ?, ?, ?, ?)`,
);

(async () => {
  for (const u of users) {
    const email = u.email.toLowerCase();
    if (userExists.get(email)) {
      console.log(`skip: ${email}`);
      continue;
    }
    const hash = await bcrypt.hash(u.password, 10);
    insertUser.run(email, hash, u.firstName, u.lastName);
    console.log(`inserted: ${email} / ${u.password}`);
  }

  for (const ex of exercises) {
    const email = ex.email.toLowerCase();
    const user = getUserId.get(email) as { id: number } | undefined;
    if (!user) {
      console.log(`skip exercises for missing user: ${email}`);
      continue;
    }

    const already = exExists.get(
      user.id,
      ex.start_date,
      ex.end_date,
      ex.device_name,
    ) as { id: number } | undefined;

    if (already) {
      console.log(
        `skip exercise (exists): ${email} ${ex.device_name} ${ex.start_date}`,
      );
      continue;
    }

    insertEx.run(
      user.id,
      ex.start_date,
      ex.end_date,
      ex.status,
      ex.device_name,
      ex.parameters,
    );

    console.log(
      `inserted exercise for ${email}: ${ex.device_name} (${ex.status})`,
    );
  }

  db.close();
})();
