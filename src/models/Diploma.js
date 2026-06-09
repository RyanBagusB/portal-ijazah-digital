import mongoose from "mongoose";

const DiplomaSchema = new mongoose.Schema(
  {
    diploma_number: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    issue_date: {
      type: Date,
    },

    diploma_hash: {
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

const Diploma =
  mongoose.models.Diploma || mongoose.model("Diploma", DiplomaSchema);

export default Diploma;
