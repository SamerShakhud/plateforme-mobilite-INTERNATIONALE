import express from "express";
import session from "express-session";
import authRoutes from "./src/auth/routes.js";
import studentRoutes from "./src/routes/students.js";
import destinationRoutes from "./src/routes/destinations.js";
import configRoutes from "./src/routes/configurations.js";
import allocationRoutes from "./src/routes/allocations.js";
import { notFound, errorHandler } from "./src/middleware/errors.js";

const app = express();
const port = 3000;

app.use(express.json());

app.use(
  session({
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

app.use("/auth", authRoutes);
app.use("/students", studentRoutes);
app.use("/destinations", destinationRoutes);
app.use("/configurations", configRoutes);
app.use("/allocations", allocationRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
