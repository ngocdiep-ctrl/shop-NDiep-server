import { Router } from "express";
import { listNames } from "../controllers/category.controller.js";

const router = Router();

router.get("/", listNames);

export default router;
