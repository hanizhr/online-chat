// --- روت آپلود و رمزنگاری فایل ---
import fs from "fs";
import path from "path";
import crypto from "crypto";

const ENCRYPTION_KEY = crypto.scryptSync('my_super_secret_password', 'salt', 32); 

 
export const Upload = (req, res) => {
  try {
    // چون از multer استفاده می‌کنیم:
    if (!req.file) {
      return res.status(400).json({ error: "فایلی ارسال نشده است" });
    }

    // بایت‌های خام ویدیو
    const buffer = req.file.buffer; // قبلاً از base64 می‌ساختی، حالا مستقیم از multer می‌گیری

    // رمزنگاری مثل قبل
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
    const encryptedBuffer = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const finalDataToSave = Buffer.concat([iv, encryptedBuffer]);

    // نام فایل رمز‌شده (هنوز هم .enc)
    const uploadDir = path.join(process.cwd(), "uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + ".enc";

    fs.writeFileSync(path.join(uploadDir, uniqueName), finalDataToSave);

    const fileUrl = `${req.protocol}://${req.get("host")}/api/media/download/${uniqueName}`;
    res.json({ url: fileUrl });
  } catch (error) {
    console.error("خطا در آپلود:", error);
    res.status(500).json({ error: "خطا در ذخیره فایل" });
  }
};


// --- روت جدید برای نمایش و رمزگشایی فایل ---
export const Download = (req, res) => {
  try {
    const filePath = path.join(process.cwd(), 'uploads', req.params.filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).send('فایل پیدا نشد');
    }

    // 1. خواندن فایل رمز شده از هارد
    const encryptedData = fs.readFileSync(filePath);

    // 2. جدا کردن 16 بایت اول به عنوان IV
    const iv = encryptedData.subarray(0, 16);
    const actualEncryptedContent = encryptedData.subarray(16);

    // 3. رمزگشایی
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const decryptedBuffer = Buffer.concat([decipher.update(actualEncryptedContent), decipher.final()]);

    res.setHeader('Content-Type', 'application/octet-stream');

    res.send(decryptedBuffer);

  } catch (error) {
    console.error('خطا در رمزگشایی:', error);
    res.status(500).send('خطا در بارگذاری فایل');
  }
};
