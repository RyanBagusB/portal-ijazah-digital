import bcrypt from "bcryptjs";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";
import Student from "@/models/Student";

const SORT_FIELDS = {
  student_number: "student_number",
  full_name: "full_name",
  entry_year: "entry_year",
  issuance_status: "issuance_status",
  created_at: "created_at",
  updated_at: "updated_at",
};

function sanitizeStudent(student) {
  return {
    id: student._id.toString(),
    student_number: student.student_number,
    full_name: student.full_name,
    entry_year: student.entry_year,
    issuance_status: student.issuance_status,
    created_at: student.created_at,
    updated_at: student.updated_at,
  };
}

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

export async function GET(request) {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    await connectMongoDB();

    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q")?.trim();
    const s = searchParams.get("s");
    const o = searchParams.get("o");

    const filter = {};

    if (q) {
      const regex = new RegExp(q, "i");

      filter.$or = [
        { student_number: regex },
        { full_name: regex },
        { issuance_status: regex },
        {
          $expr: {
            $regexMatch: {
              input: { $toString: "$entry_year" },
              regex: q,
              options: "i",
            },
          },
        },
      ];
    }

    const sortField = SORT_FIELDS[s] || "created_at";
    const sortOrder = o === "asc" ? 1 : -1;

    const students = await Student.find(filter)
      .sort({ [sortField]: sortOrder })
      .lean();

    return Response.json({
      students: students.map(sanitizeStudent),
    });
  } catch (error) {
    console.error("GET /api/issuer/students error:", error);

    return Response.json(
      { message: "Gagal mengambil data mahasiswa." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    const body = await request.json();

    const student_number = body.student_number?.trim();
    const full_name = body.full_name?.trim();
    const password = body.password?.trim();
    const entry_year = Number(body.entry_year);

    if (!student_number || !full_name || !password || !entry_year) {
      return Response.json(
        {
          message: "NPM, nama lengkap, password, dan angkatan wajib diisi.",
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(entry_year)) {
      return Response.json(
        { message: "Angkatan harus berupa angka." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const existingStudent = await Student.findOne({ student_number }).lean();

    if (existingStudent) {
      return Response.json(
        { message: "NPM sudah terdaftar." },
        { status: 409 }
      );
    }

    const password_hash = await bcrypt.hash(password, 10);

    const student = await Student.create({
      student_number,
      full_name,
      password_hash,
      entry_year,
      issuance_status: "Belum Siap",
    });

    return Response.json(
      {
        message: "Mahasiswa berhasil ditambahkan.",
        student: sanitizeStudent(student),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/issuer/students error:", error);

    if (error?.code === 11000) {
      return Response.json(
        { message: "NPM sudah terdaftar." },
        { status: 409 }
      );
    }

    return Response.json(
      { message: "Gagal menambahkan mahasiswa." },
      { status: 500 }
    );
  }
}
