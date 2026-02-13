import express from "express";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import cors from "cors";
import { DbUser, Exercise, User } from "./types";
import { expiresInDays, hashToken, newToken } from "./helpers";
import { db } from "./db";
import { requireUser } from "./middleware";
import { setTimeout } from "node:timers/promises";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

// Types for req.user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

// Routes
app.get("/", (_req, res) => res.send("OK"));

app.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? "");

  const user = db
    .prepare("SELECT id, email, password_hash FROM users WHERE email = ?")
    .get(email) as DbUser | undefined;

  if (!user) return res.status(401).json({ error: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ error: "Invalid credentials" });

  const token = newToken();
  const tokenHash = hashToken(token);

  db.prepare(
    "INSERT INTO sessions (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
  ).run(user.id, tokenHash, expiresInDays(7));

  // For an exercise: simple local cookie
  res.cookie("session", token, { httpOnly: true, sameSite: "lax" });

  res.json({ ok: true });
});

app.get("/whoami", requireUser, (req, res) => {
  res.json({ user: req.user });
});

app.post("/logout", (req, res) => {
  const token = req.cookies.session as string | undefined;
  if (token) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(
      hashToken(token),
    );
  }
  res.cookie("session", "", { maxAge: 0 });
  res.json({ ok: true });
});

app.post("/change-password", requireUser, async (req, res) => {
  const currentPassword = String(req.body?.currentPassword ?? "");
  const newPassword = String(req.body?.newPassword ?? "");

  if (!currentPassword || !newPassword) {
    return res
      .status(400)
      .json({ error: "Current password and new password are required" });
  }
  if (newPassword.length < 8) {
    return res
      .status(400)
      .json({ error: "New password must be at least 8 characters" });
  }

  const userId = req.user!.id;

  const row = db
    .prepare("SELECT password_hash FROM users WHERE id = ?")
    .get(userId) as { password_hash: string } | undefined;

  if (!row) return res.status(404).json({ error: "User not found" });

  const ok = await bcrypt.compare(currentPassword, row.password_hash);
  if (!ok) {
    return res.status(401).json({ error: "Current password is incorrect" });
  }

  const newHash = await bcrypt.hash(newPassword, 10);
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
    newHash,
    userId,
  );

  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);

  res.clearCookie("session");

  return res.json({ ok: true });
});

app.put("/edit-profile", requireUser, (req, res) => {
  const firstNameRaw = req.body?.firstName;
  const lastNameRaw = req.body?.lastName;

  const firstName =
    typeof firstNameRaw === "string" ? firstNameRaw.trim() : undefined;
  const lastName =
    typeof lastNameRaw === "string" ? lastNameRaw.trim() : undefined;

  if (firstName === undefined || lastName === undefined) {
    return res.status(400).json({ error: "Provide firstName and lastName" });
  }

  if (firstName !== undefined && firstName.length > 50) {
    return res.status(400).json({ error: "firstName too long" });
  }
  if (lastName !== undefined && lastName.length > 50) {
    return res.status(400).json({ error: "lastName too long" });
  }

  db.prepare("UPDATE users SET first_name = ?, last_name = ? WHERE id = ?").run(
    firstName,
    lastName,
    req.user!.id,
  );

  // Return updated user
  const updated = db
    .prepare(
      "SELECT id, email, first_name as firstName, last_name as lastName FROM users WHERE id = ?",
    )
    .get(req.user!.id) as User;

  res.json({ ok: true, user: updated });
});

app.get("/exercises", requireUser, (req, res) => {
  const rows = db
    .prepare(
      `
    SELECT
      id,
      start_date,
      end_date,
      status,
      device_name,
      parameters,
      created_at
    FROM exercises
    WHERE user_id = ?
    ORDER BY start_date DESC, id DESC
    `,
    )
    .all(req.user!.id) as Array<Exercise>;

  res.json({ exercises: rows });
});

app.get("/exercises/:id", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id)) {
    return res.status(400).json({ error: "Invalid id" });
  }

  const row = db
    .prepare(
      `
    SELECT
      id,
      start_date,
      end_date,
      status,
      device_name,
      parameters,
      created_at
    FROM exercises
    WHERE id = ? AND user_id = ?
    `,
    )
    .get(id, req.user!.id) as Exercise | undefined;

  if (!row) return res.status(404).json({ error: "Not found" });

  res.json({ exercise: row });
});

app.post("/exercises/:id/start", requireUser, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid id" });

  // Ensure exercise exists & belongs to user
  const ex = db
    .prepare("SELECT id, status FROM exercises WHERE id = ? AND user_id = ?")
    .get(id, req.user!.id) as
    | { id: number; status: "to_do" | "in_progress" | "done" }
    | undefined;

  if (!ex) return res.status(404).json({ error: "Not found" });

  if (ex.status === "done") {
    return res.status(409).json({ error: "Exercise already finished" });
  }

  const startedAt = new Date().toISOString();

  db.prepare(
    `UPDATE exercises
     SET status = 'in_progress',
         start_date = ?
     WHERE id = ? AND user_id = ?`,
  ).run(startedAt, id, req.user!.id);

  const updated = db
    .prepare(
      `SELECT id, start_date, end_date, status, device_name, parameters, created_at
     FROM exercises
     WHERE id = ? AND user_id = ?`,
    )
    .get(id, req.user!.id);

  res.json({ ok: true, exercise: updated });
});

app.post("/exercises/:id/finish", requireUser, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ error: "Invalid id" });

  const ex = db
    .prepare("SELECT id, status FROM exercises WHERE id = ? AND user_id = ?")
    .get(id, req.user!.id) as
    | { id: number; status: "to_do" | "in_progress" | "done" }
    | undefined;

  if (!ex) return res.status(404).json({ error: "Not found" });

  if (ex.status !== "in_progress") {
    return res.status(409).json({ error: "Exercise is not in progress" });
  }

  const finishedAt = new Date().toISOString();

  // Simulate some calculations/processing
  await setTimeout(8000);

  db.prepare(
    `UPDATE exercises
     SET status = 'done',
         end_date = ?
     WHERE id = ? AND user_id = ?`,
  ).run(finishedAt, id, req.user!.id);

  const updated = db
    .prepare(
      `SELECT id, start_date, end_date, status, device_name, parameters, created_at
     FROM exercises
     WHERE id = ? AND user_id = ?`,
    )
    .get(id, req.user!.id);

  res.json({ ok: true, exercise: updated });
});

app.listen(8080, () => console.log("http://localhost:8080"));
