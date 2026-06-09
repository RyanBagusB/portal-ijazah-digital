import bcrypt from "bcryptjs";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";
import Student from "@/models/Student";

function sanitizeStudentSession(student) {
  return {
    role: "student",
    id: student._id.toString(),
    npm: student.student_number,
    name: student.full_name,
    entry_year: student.entry_year,
    issuance_status: student.issuance_status,
  };
}

export async function POST(request) {
  try {
    const body = await request.json();

    const npm = body.npm?.trim();
    const password = body.password?.trim();

    if (!npm || !password) {
      return Response.json(
        {
          message: "NPM dan password wajib diisi.",
        },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student = await Student.findOne({
      student_number: npm,
    });

    if (!student) {
      return Response.json(
        {
          message: "NPM atau password salah.",
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      student.password_hash
    );

    if (!isPasswordValid) {
      return Response.json(
        {
          message: "NPM atau password salah.",
        },
        { status: 401 }
      );
    }

    const session = await getSession();

    session.user = sanitizeStudentSession(student);

    await session.save();

    return Response.json({
      message: "Login mahasiswa berhasil.",
      redirectTo: "/student/dashboard",
      user: session.user,
    });
  } catch (error) {
    console.error("POST /api/auth/student/login error:", error);

    return Response.json(
      {
        message: "Terjadi kesalahan saat login mahasiswa.",
      },
      { status: 500 }
    );
  }
}
