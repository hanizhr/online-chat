import { Router } from "express";
import multer from "multer";
import { Download, Upload } from "../controllers/media.controller.js";

const router = Router();

// استفاده از حافظه برای نگه داشتن فایل به صورت buffer
const upload = multer({ storage: multer.memoryStorage() });

// "file" باید با همان نامی که در فرانت در FormData.append می‌فرستی یکی باشد
router.post("/upload", upload.single("file"), Upload);
router.get("/download/:filename", Download);

export default router;
