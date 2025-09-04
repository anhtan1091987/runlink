import express from "express";
import axios from "axios";
import Tesseract from "tesseract.js";
import * as exifr from "exifr";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Setup __dirname cho ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Hàm tải ảnh
async function downloadImage(url, filename) {
  const response = await axios({ url, responseType: "arraybuffer" });
  const filePath = path.join(__dirname, filename);
  fs.writeFileSync(filePath, response.data);
  return filePath;
}

// API xử lý
app.post("/process", async (req, res) => {
  try {
    const { photoUrl } = req.body;
    if (!photoUrl) {
      return res.status(400).json({ error: "Thiếu link ảnh Google Photos" });
    }

    const filePath = await downloadImage(photoUrl, "temp.jpg");

    // OCR
    const ocrResult = await Tesseract.recognize(filePath, "vie+eng");
    const extractedText = ocrResult.data.text.trim();

    // Metadata
    const metadata = await exifr.parse(filePath);

    res.json({
      text: extractedText || "Không tìm thấy chữ trong ảnh",
      location: metadata && metadata.latitude ? {
        latitude: metadata.latitude,
        longitude: metadata.longitude
      } : "Không có thông tin GPS",
      rawMetadata: metadata || {}
    });

    fs.unlinkSync(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Lỗi xử lý ảnh" });
  }
});

// Run server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server chạy tại http://localhost:${PORT}`);
});
