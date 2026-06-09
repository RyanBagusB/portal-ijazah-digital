import mongoose from "mongoose";

const BlockchainRecordSchema = new mongoose.Schema(
  {
    diploma_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Diploma",
      required: true,
      unique: true,
    },

    diploma_hash: {
      type: String,
      trim: true,
    },

    tx_hash: {
      type: String,
      trim: true,
    },

    block_number: {
      type: Number,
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

const BlockchainRecord =
  mongoose.models.BlockchainRecord ||
  mongoose.model("BlockchainRecord", BlockchainRecordSchema);

export default BlockchainRecord;
