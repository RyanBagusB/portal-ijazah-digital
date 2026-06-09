import mongoose from "mongoose";

const DiplomaDocumentSchema = new mongoose.Schema(
  {
    diploma_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Diploma",
      required: true,
      unique: true,
    },

    ipfs_cid: {
      type: String,
      trim: true,
    },

    file_format: {
      type: String,
      trim: true,
    },

    file_hash: {
      type: String,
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

const DiplomaDocument =
  mongoose.models.DiplomaDocument ||
  mongoose.model("DiplomaDocument", DiplomaDocumentSchema);

export default DiplomaDocument;
