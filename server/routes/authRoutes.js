import { Router } from "express";
import {
  changePassword,
  getSession,
  logout,
  signin,
  signup,
  updateProfile,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/authMiddleware.js";
import {
  changePasswordSchema,
  signinSchema,
  signupSchema,
  updateProfileSchema,
  validateBody,
} from "../validators/authValidator.js";

const router = Router();

router.post("/signup", validateBody(signupSchema), signup);
router.post("/signin", validateBody(signinSchema), signin);
router.get("/me", requireAuth, getSession);
router.put("/profile", requireAuth, validateBody(updateProfileSchema), updateProfile);
router.put("/password", requireAuth, validateBody(changePasswordSchema), changePassword);
router.post("/logout", logout);

export default router;
