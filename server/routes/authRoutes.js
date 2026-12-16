import { Router } from "express";
import {
  getSession,
  logout,
  signin,
  signup,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  signinSchema,
  signupSchema,
  validateBody,
} from "../validators/authValidator.js";

const router = Router();

router.post("/signup", validateBody(signupSchema), signup);
router.post("/signin", validateBody(signinSchema), signin);
router.get("/me", requireAuth, getSession);
router.post("/logout", logout);

export default router;
