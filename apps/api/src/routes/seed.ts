import { Router } from "express";
import { seed } from "@repo/database/src/seed";

const router = Router();

router.post("/", async (req, res) => {
  try {
    await seed();
    res.json({ message: "Database seeded successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to seed database" });
  }
});

export default router;
