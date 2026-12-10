import { Router } from "express";
import * as orderController from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.js";
import { orderFilterSchema, orderSchema, statusBodySchema } from "../validators/order.schema.js";
import { idParamSchema } from "../validators/product.schema.js";

const router = Router();

router.get("/", validate(orderFilterSchema, "query"), orderController.list);
router.post("/", validate(orderSchema), orderController.create);
router.get("/:id", validate(idParamSchema, "params"), orderController.getById);
router.patch("/:id/status", validate(idParamSchema, "params"), validate(statusBodySchema), orderController.changeStatus);

export default router;
