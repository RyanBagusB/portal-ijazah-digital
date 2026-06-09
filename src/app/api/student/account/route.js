import bcrypt from "bcryptjs";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";

async function requireStudentSession() {
  const session = await getSession();

  if (!session.user) {
    return {
      error: Response.json({ message: "Anda belum login." }, { status: 401 }),
    };
  }

  if (session.user.role !== "student") {
    return {
      error: Response.json(
        { message: "Anda tidak memiliki akses." },
        { status: 403 }
      ),
    };
  }

  return { session };
}

function sanitizeStudent(student) {
  if (!student) return null;

  return {
    id: student._id.toString(),
    student_number: student.student_number,
    full_name: student.full_name,
    entry_year: student.entry_year,
  };
}

export async function GET() {
  try {
    const { session, error } = await requireStudentSession();
    if (error) return error;

    await connectMongoDB();

    const studentNumber =
      session.user.student_number ||
      session.user.npm ||
      session.user.studentNumber;

    if (!studentNumber) {
      return Response.json(
        { message: "Data sesi mahasiswa tidak valid." },
        { status: 401 }
      );
    }

    const student = await Student.findOne({
      student_number: studentNumber,
    }).lean();

    if (!student) {
      return Response.json(
        { message: "Data mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Data akun mahasiswa berhasil diambil.",
      student: sanitizeStudent(student),
    });
  } catch (error) {
    console.error("GET /api/student/account error:", error);

    return Response.json(
      { message: "Gagal mengambil data akun mahasiswa." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { session, error } = await requireStudentSession();
    if (error) return error;

    await connectMongoDB();

    const studentNumber =
      session.user.student_number ||
      session.user.npm ||
      session.user.studentNumber;

    if (!studentNumber) {
      return Response.json(
        { message: "Data sesi mahasiswa tidak valid." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const oldPassword = String(body?.old_password || "");
    const newPassword = String(body?.new_password || "");
    const confirmPassword = String(body?.confirm_password || "");

    if (!oldPassword || !newPassword || !confirmPassword) {
      return Response.json(
        { message: "Semua field password wajib diisi." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return Response.json(
        { message: "Password baru minimal 8 karakter." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return Response.json(
        { message: "Konfirmasi password tidak sama." },
        { status: 400 }
      );
    }

    if (oldPassword === newPassword) {
      return Response.json(
        { message: "Password baru tidak boleh sama dengan password lama." },
        { status: 400 }
      );
    }

    const student = await Student.findOne({
      student_number: studentNumber,
    });

    if (!student) {
      return Response.json(
        { message: "Data mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    const passwordValid = await bcrypt.compare(
      oldPassword,
      student.password_hash
    );

    if (!passwordValid) {
      return Response.json(
        { message: "Password lama tidak sesuai." },
        { status: 400 }
      );
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);

    student.password_hash = newPasswordHash;
    await student.save();

    return Response.json({
      message: "Password berhasil diperbarui.",
    });
  } catch (error) {
    console.error("PATCH /api/student/account error:", error);

    return Response.json(
      { message: "Gagal memperbarui password." },
      { status: 500 }
    );
  }
}
