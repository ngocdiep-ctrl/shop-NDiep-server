import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as authController from "../controllers/auth.controller.js";
import { changePassword } from "../controllers/password.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth } from "../middlewares/auth.js";
import { loginSchema, registerSchema } from "../validators/auth.schema.js";
import { passwordChangeSchema } from "../validators/password.schema.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: { message: "Thử quá nhiều lần, vui lòng đợi 15 phút" },
});

// Đổi mật khẩu đếm theo tài khoản (đã biết req.user), 5 lần / 15 phút là đủ cho người gõ nhầm
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => `user-${req.user.id}`,
  skipSuccessfulRequests: true,
  message: { message: "Đổi mật khẩu sai quá nhiều lần, 15 phút nữa hãy thử lại" },
});

router.post("/register", validate(registerSchema), authController.register);
router.post("/login", loginLimiter, validate(loginSchema), authController.login);
router.get("/me", requireAuth, authController.me);
router.put("/password", requireAuth, passwordLimiter, validate(passwordChangeSchema), changePassword);

export default router;
