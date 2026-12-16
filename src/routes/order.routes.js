import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { requireAuth, requireRole } from "../middlewares/auth.js";
import { orderFilterSchema, orderSchema, statusBodySchema } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();
const chiQuanTri = requireRole("admin");

router.use(requireAuth);
router.post("/", validate(orderSchema), orderController.create);
router.get("/my", orderController.getMine);
router.get("/:id", validate(idParamSchema, "params"), orderController.getById);

// màn hình quản trị đơn
router.get("/", chiQuanTri, validate(orderFilterSchema, "query"), orderController.list);
router.patch("/:id/status", chiQuanTri, validate(idParamSchema, "params"),
  validate(statusBodySchema), orderController.changeStatus);

export default router;
