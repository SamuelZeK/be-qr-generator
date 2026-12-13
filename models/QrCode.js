import mongoose from "mongoose";

const qrCodeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["url", "wifi", "vcard", "email", "sms", "location"],
      required: true,
    },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    encoded: { type: String, required: true },
    fgColor: { type: String, default: "#000000" },
    bgColor: { type: String, default: "#ffffff" },
    transparent: { type: Boolean, default: false },
    size: { type: Number, default: 512 },
    margin: { type: Number, default: 2 },
    errorCorrection: { type: String, enum: ["L", "M", "Q", "H"], default: "M" },
    logo: { type: String, default: null },
    fileName: { type: String, required: true },
  },
  { timestamps: true },
);

export default mongoose.model("QrCode", qrCodeSchema);
