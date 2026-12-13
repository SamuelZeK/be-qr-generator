import { Router } from "express";
import QrCode from "../models/QrCode.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();
router.use(protect, adminOnly);

// GET /api/admin/qr (all codes, filter by type)
router.get("/qr", async (req, res) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (type && type !== "all") filter.type = type;

    const codes = await QrCode.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    const total = await QrCode.countDocuments(filter);

    res.json({
      codes,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/qr/:id (delete any)
router.delete("/qr/:id", async (req, res) => {
  try {
    const code = await QrCode.findByIdAndDelete(req.params.id);
    if (!code) return res.status(404).json({ error: "Not found" });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
