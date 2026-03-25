// --- روت آپلود و رمزنگاری فایل ---
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
const ENCRYPTION_KEY = crypto.scryptSync('my_super_secret_password', 'salt', 32); 
export const Upload = (req, res) => {
  try {
    const { fileData, fileName } = req.body;
    if (!fileData) return res.status(400).json({ error: 'فایلی ارسال نشده است' });

    // 1. استخراج دیتای خالص و تبدیل به بافر (Buffer)
    const base64Data = fileData.replace(/^data:([A-Za-z-+/]+);base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // 2. ساخت یک IV (بردار مقداردهی اولیه) تصادفی برای امنیت بیشتر
    const iv = crypto.randomBytes(16);
    
    // 3. رمزنگاری بافر
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    const encryptedBuffer = Buffer.concat([cipher.update(buffer), cipher.final()]);

    // 4. ترکیب IV و دیتای رمز شده برای ذخیره (برای رمزگشایی به IV نیاز داریم)
    const finalDataToSave = Buffer.concat([iv, encryptedBuffer]);

    // 5. ذخیره در هارد (با پسوند دلخواه یا بدون پسوند برای امنیت بیشتر)
    const ext = fileName.split('.').pop();
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + '.enc'; // پسوند enc
    
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
    
    fs.writeFileSync(path.join(uploadDir, uniqueName), finalDataToSave);

    // 6. برگرداندن آدرس روتِ رمزگشایی
    const fileUrl = `${req.protocol}://${req.get('host')}/api/media/download/${uniqueName}`;
    res.json({ url: fileUrl });

  } catch (error) {
    console.error('خطا در آپلود:', error);
    res.status(500).json({ error: 'خطا در ذخیره فایل' });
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
    // const mimeTypes = {
    //   'jpg': 'image/jpeg',
    //   'jpeg': 'image/jpeg',
    //   'png': 'image/png',
    //   'mp4': 'video/mp4',
    //   'mp3': 'audio/mpeg',
    //   'pdf': 'application/pdf',
    //   // سایر پسوندهای مورد نیاز
    // };
    // const mimeType = mimeTypes[ext.toLowerCase()] || 'application/octet-stream';
    // res.setHeader('Content-Type', mimeType);
    // به جای خط قبلی این را بنویسید:
    res.setHeader('Content-Type', 'application/octet-stream');

    res.send(decryptedBuffer);

  } catch (error) {
    console.error('خطا در رمزگشایی:', error);
    res.status(500).send('خطا در بارگذاری فایل');
  }
};
