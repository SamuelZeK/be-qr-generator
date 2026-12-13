import { Router } from "express";
import QRCode from "qrcode";
import sharp from "sharp";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import QrCode from "../models/QrCode.js";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { buildEncodedString } from "../utils/encode.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

// POST /api/qr (auth — generate)
router.post("/", protect, upload.single("logo"), async (req, res) => {
  // console.log(req, req.body, req.file);
  try {
    const {
      type,
      data,
      fgColor,
      bgColor,
      transparent,
      size,
      margin,
      errorCorrection,
    } = req.body;

    if (!type || !data)
      return res.status(400).json({ error: "Type and data required" });

    const encoded = buildEncodedString(type, JSON.parse(data));
    if (!encoded)
      return res.status(400).json({ error: "Could not build encoded string" });

    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.png`;
    const filePath = path.join(__dirname, "../files/qr", fileName);

    const options = {
      width: parseInt(size) || 512,
      margin: parseInt(margin) || 2,
      errorCorrectionLevel: errorCorrection || (req.file ? "H" : "M"),
      color: {
        dark: fgColor || "#000000",
        light: transparent ? "#00000000" : bgColor || "#ffffff",
      },
    };

    await QRCode.toFile(filePath, encoded, options);

    // Composite logo if uploaded
    if (req.file) {
      const logoPath = path.join(
        __dirname,
        "../files/logos",
        req.file.filename,
      );
      const logoSize = Math.floor((parseInt(size) || 512) * 0.2);
      const tempPath = filePath.replace(".png", "-tmp.png");
      await sharp(filePath)
        .composite([
          {
            input: logoPath,
            gravity: "center",
            width: logoSize,
            height: logoSize,
          },
        ])
        .toFile(tempPath);
      fs.renameSync(tempPath, filePath);
    }

    const qr = await QrCode.create({
      userId: req.user._id,
      type,
      data: JSON.parse(data),
      encoded,
      fgColor: fgColor || "#000000",
      bgColor: bgColor || "#ffffff",
      transparent: !!transparent,
      size: parseInt(size) || 512,
      margin: parseInt(margin) || 2,
      errorCorrection: errorCorrection || (req.file ? "H" : "M"),
      logo: req.file?.filename || null,
      fileName,
    });

    res.status(201).json(qr);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/qr (auth — list own codes)
router.get("/", protect, async (req, res) => {
  try {
    const codes = await QrCode.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(codes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/qr/:id (auth — single code)
router.get("/:id", protect, async (req, res) => {
  try {
    const code = await QrCode.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!code) return res.status(404).json({ error: "Not found" });
    res.json(code);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/qr/:id (auth — delete own)
router.delete("/:id", protect, async (req, res) => {
  try {
    const code = await QrCode.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!code) return res.status(404).json({ error: "Not found" });

    // Delete file
    const filePath = path.join(__dirname, "../files/qr", code.fileName);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    if (code.logo) {
      const logoPath = path.join(__dirname, "../files/logos", code.logo);
      if (fs.existsSync(logoPath)) fs.unlinkSync(logoPath);
    }

    await code.deleteOne();
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/qr/:id/download (auth — download the file)
router.get("/:id/download", protect, async (req, res) => {
  try {
    const code = await QrCode.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!code) return res.status(404).json({ error: "Not found" });

    const filePath = path.join(__dirname, "../files/qr", code.fileName);
    if (!fs.existsSync(filePath))
      return res.status(404).json({ error: "File not found" });

    res.download(filePath, `qr-${code.type}-${code._id}.png`);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
