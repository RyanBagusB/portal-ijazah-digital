import mongoose from "mongoose";

const VerificationLogSchema = new mongoose.Schema(
  {
    verification_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VerificationRequest",
      required: true,
    },

    diploma_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Diploma",
      default: null,
    },

    document_hash: {
      type: String,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const VerificationLog =
  mongoose.models.VerificationLog ||
  mongoose.model("VerificationLog", VerificationLogSchema);

export default VerificationLog;
