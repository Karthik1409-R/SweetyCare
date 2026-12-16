import { Router } from "express";
import {
  createReading,
  deleteReading,
  getReport,
  getRecentReadings,
  getSummary,
  listReadings,
} from "../controllers/readingsController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import { validateBody } from "../validators/authValidator.js";
import { readingSchema } from "../validators/readingValidator.js";

const router = Router();

router.use(requireAuth);
router.get("/report", getReport);
router.get("/summary", getSummary);
router.get("/recent", getRecentReadings);
router.get("/", listReadings);
router.post("/", validateBody(readingSchema), createReading);
router.delete("/:id", deleteReading);

export default router;
