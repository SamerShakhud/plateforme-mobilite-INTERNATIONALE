import { Router } from "express";
import pool from "../db.js";
import { hashPassword, comparePassword } from "./passwords.js";
import { isValidEmail, isNonEmptyString } from "../validation.js";

const router = Router();

router.post("/register", async (req, res) => {
  const { email, password, firstName, lastName, role } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }
  if (!isNonEmptyString(password) || password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }
  if (!isNonEmptyString(firstName) || !isNonEmptyString(lastName)) {
    return res.status(400).json({ error: "First name and last name required" });
  }

  const userRole = role === "admin" ? "admin" : "student";

  try {
    const existing = await pool.query("SELECT id FROM users WHERE email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const hashed = await hashPassword(password);
    const result = await pool.query(
      "INSERT INTO users (email, password, role, first_name, last_name) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, role, first_name, last_name",
      [email, hashed, userRole, firstName, lastName],
    );

    const user = result.rows[0];
    req.session.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    res.status(201).json({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: "Valid email and password required" });
  }

  try {
    const result = await pool.query(
      "SELECT id, email, password, role, first_name, last_name FROM users WHERE email = $1",
      [email],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const user = result.rows[0];
    const match = await comparePassword(password, user.password);

    if (!match) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    req.session.user = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.first_name,
      lastName: user.last_name,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

router.get("/me", (req, res) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  res.json(req.session.user);
});

export default router;
