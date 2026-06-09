import mongoose from "mongoose";

const VerificationRequestSchema = new mongoose.Schema(
  {
    diploma_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Diploma",
      default: null,
    },

    input_hash: {
      type: String,
      trim: true,
    },

    input_diploma_number: {
      type: String,
      trim: true,
    },

    method: {
      type: String,
      required: true,
      enum: ["Hash", "Nomor Ijazah"],
    },

    result: {
      type: String,
      required: true,
      enum: ["Valid", "Tidak Valid"],
    },

    verifier: {
      type: String,
      trim: true,
    },

    verified_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

const VerificationRequest =
  mongoose.models.VerificationRequest ||
  mongoose.model("VerificationRequest", VerificationRequestSchema);

export default VerificationRequest;
