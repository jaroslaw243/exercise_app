import { Request, Response, NextFunction } from "express";
import { hashToken } from "./helpers";
import { db } from "./db";
import { Session } from "./types";

export const requireUser = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = req.cookies.session as string | undefined;
  if (!token) return res.status(401).json({ error: "Not logged in" });

  const tokenHash = hashToken(token);

  const row = db
    .prepare(
      `
    SELECT 
        u.id as id,
        u.email as email,
        u.first_name as firstName,
        u.last_name as lastName,
        s.expires_at as expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `,
    )
    .get(tokenHash) as Session | undefined;

  if (!row) return res.status(401).json({ error: "Invalid session" });

  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return res.status(401).json({ error: "Session expired" });
  }

  req.user = {
    id: row.id,
    email: row.email,
    firstName: row.firstName,
    lastName: row.lastName,
  };
  next();
};
