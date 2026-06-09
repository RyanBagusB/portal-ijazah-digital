import mongoose from "mongoose";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";
import { pinata } from "@/lib/pinata";
import { generateSHA256Hash } from "@/lib/sha256";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import Counter from "@/models/Counter";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

async function requireIssuerSession() {
  const session = await getSession();

  if (!session.user) {
    return {
      error: Response.json({ message: "Anda belum login." }, { status: 401 }),
    };
  }

  if (session.user.role !== "issuer") {
    return {
      error: Response.json(
        { message: "Anda tidak memiliki akses." },
        { status: 403 }
      ),
    };
  }

  return { session };
}

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function sanitizeFileName(filename) {
  const safeName = String(filename || "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-zA-Z0-9._-]/g, "")
    .toLowerCase();

  return safeName || "ijazah.pdf";
}

async function generateDiplomaNumber() {
  const year = new Date().getFullYear();

  const counter = await Counter.findOneAndUpdate(
    { key: `diploma-${year}` },
    { $inc: { value: 1 } },
    {
      new: true,
      upsert: true,
    }
  );

  const sequence = String(counter.value).padStart(4, "0");

  return `IJAZAH-${year}-${sequence}`;
}

export async function POST(request, { params }) {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student = await Student.findById(id);

    if (!student) {
      return Response.json(
        { message: "Mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    if (student.issuance_status !== "Belum Siap") {
      return Response.json(
        {
          message:
            "Mahasiswa ini sudah memiliki proses ijazah atau sudah diterbitkan.",
        },
        { status: 400 }
      );
    }

    const existingDiploma = await Diploma.findOne({
      student_id: student._id,
    });

    if (existingDiploma) {
      return Response.json(
        { message: "Mahasiswa ini sudah memiliki proses ijazah." },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json(
        { message: "File ijazah wajib diunggah." },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return Response.json(
        { message: "File harus berformat PDF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return Response.json(
        { message: "Ukuran file maksimal 10 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const fileHash = generateSHA256Hash(arrayBuffer);

    const existingDocument = await DiplomaDocument.findOne({
      file_hash: fileHash,
    });

    if (existingDocument) {
      return Response.json(
        {
          message:
            "File ijazah ini sudah pernah diunggah. Gunakan file ijazah yang berbeda atau pastikan isi dokumen tidak sama persis.",
        },
        { status: 409 }
      );
    }

    const diplomaNumber = await generateDiplomaNumber();

    const safeFileName = sanitizeFileName(
      file.name || `ijazah-${student.student_number}.pdf`
    );

    const renamedFile = new File([arrayBuffer], safeFileName, {
      type: file.type,
    });

    const upload = await pinata.upload.public.file(renamedFile);

    const diplomaHash = generateSHA256Hash(
      `${diplomaNumber}:${student._id}:${fileHash}:${upload.cid}`
    );

    const diploma = await Diploma.create({
      diploma_number: diplomaNumber,
      student_id: student._id,
      issue_date: null,
      diploma_hash: diplomaHash,
    });

    const document = await DiplomaDocument.create({
      diploma_id: diploma._id,
      ipfs_cid: upload.cid,
      file_format: file.type,
      file_hash: fileHash,
    });

    student.issuance_status = "Siap";
    await student.save();

    return Response.json({
      message: "File ijazah berhasil diunggah ke IPFS dan siap diterbitkan.",
      state: "preview",
      student: {
        id: student._id.toString(),
        student_number: student.student_number,
        full_name: student.full_name,
        entry_year: student.entry_year,
        issuance_status: student.issuance_status,
      },
      diploma: {
        id: diploma._id.toString(),
        diploma_number: diploma.diploma_number,
        diploma_hash: diploma.diploma_hash,
        issue_date: diploma.issue_date,
      },
      document: {
        id: document._id.toString(),
        filename: safeFileName,
        mime_type: file.type,
        size: file.size,
        file_hash: document.file_hash,
        ipfs_cid: document.ipfs_cid,
        ipfs_url: `https://${process.env.GATEWAY_URL}/ipfs/${document.ipfs_cid}`,
      },
    });
  } catch (error) {
    console.error(
      "POST /api/issuer/students/[id]/diploma/upload error:",
      error
    );

    return Response.json(
      { message: "Gagal mengunggah file ijazah ke IPFS." },
      { status: 500 }
    );
  }
}
