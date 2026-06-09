import mongoose from "mongoose";

const StudentSchema = new mongoose.Schema(
  {
    student_number: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    full_name: {
      type: String,
      required: true,
      trim: true,
    },

    password_hash: {
      type: String,
      required: true,
    },

    entry_year: {
      type: Number,
      required: true,
    },

    issuance_status: {
      type: String,
      required: true,
      enum: ["Belum Siap", "Siap", "Menerbitkan", "Terbit", "Gagal"],
      default: "Belum Siap",
    },
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  }
);

const Student =
  mongoose.models.Student || mongoose.model("Student", StudentSchema);

export default Student;
