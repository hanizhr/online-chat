import { Router } from "express";
import { Download , Upload } from "../controllers/media.controller.js";

const router = Router()

router.post("/upload", Upload)
router.get("/download/:filename", Download)

export default router