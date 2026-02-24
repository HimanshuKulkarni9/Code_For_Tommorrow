import express from "express";
import dataController from "../controllers/data.js";
import { UserRateLimit,ipRateLimit } from "../middlewares/rateLimit.js";
const router = express.Router();

router.get('/' , ipRateLimit, dataController.getData)

export default router;