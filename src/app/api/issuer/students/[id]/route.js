import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import BlockchainRecord from "@/models/BlockchainRecord";

const VALID_ISSUANCE_STATUSES = [
  "Belum Siap",
  "Siap",
  "Menerbitkan",
  "Terbit",
  "Gagal",
];

const CORE_LOCKED_STATUSES = [
  "Siap",
  "Menerbitkan",
  "Terbit",
  "Gagal",
];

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
      error: Response.json(
        { message: "Anda belum login." },
        { status: 401 }
      ),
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

function isCoreLocked(student) {
  return CORE_LOCKED_STATUSES.includes(
    student.issuance_status
  );
}

async function getStudentPublishState(studentId) {
  const diploma = await Diploma.findOne({
    student_id: studentId,
  }).lean();

  if (!diploma) {
    return {
      hasDiploma: false,
      hasBlockchainRecord: false,
      diploma: null,
    };
  }

  const blockchainRecord =
    await BlockchainRecord.findOne({
      diploma_id: diploma._id,
    }).lean();

  return {
    hasDiploma: true,
    hasBlockchainRecord: Boolean(blockchainRecord),
    diploma,
  };
}

function hasCoreDataChange(student, payload) {
  const nextStudentNumber =
    payload.student_number?.trim();

  const nextFullName =
    payload.full_name?.trim();

  const nextEntryYear =
    payload.entry_year !== undefined
      ? Number(payload.entry_year)
      : undefined;

  const nextIssuanceStatus =
    payload.issuance_status;

  return (
    (nextStudentNumber &&
      nextStudentNumber !==
        student.student_number) ||
    (nextFullName &&
      nextFullName !== student.full_name) ||
    (Number.isInteger(nextEntryYear) &&
      nextEntryYear !== student.entry_year) ||
    (nextIssuanceStatus &&
      nextIssuanceStatus !==
        student.issuance_status)
  );
}

function hasPasswordChange(payload) {
  return Boolean(payload.password?.trim());
}

export async function GET(
  _request,
  { params }
) {
  try {
    const { error } =
      await requireIssuerSession();

    if (error) return error;

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student =
      await Student.findById(id).lean();

    if (!student) {
      return Response.json(
        { message: "Mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      student: sanitizeStudent(student),
    });
  } catch (error) {
    console.error(
      "GET /api/issuer/students/[id] error:",
      error
    );

    return Response.json(
      {
        message:
          "Gagal mengambil detail mahasiswa.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request,
  { params }
) {
  try {
    const { error } =
      await requireIssuerSession();

    if (error) return error;

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    const body = await request.json();

    const student_number =
      body.student_number?.trim();

    const full_name =
      body.full_name?.trim();

    const password =
      body.password?.trim();

    const entry_year =
      body.entry_year !== undefined
        ? Number(body.entry_year)
        : undefined;

    const issuance_status =
      body.issuance_status;

    if (
      issuance_status &&
      !VALID_ISSUANCE_STATUSES.includes(
        issuance_status
      )
    ) {
      return Response.json(
        {
          message:
            "Status penerbitan tidak valid.",
        },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student =
      await Student.findById(id);

    if (!student) {
      return Response.json(
        { message: "Mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    const publishState =
      await getStudentPublishState(
        student._id
      );

    const lockedByStatus =
      isCoreLocked(student);

    const lockedByDiploma =
      publishState.hasDiploma;

    const lockedByBlockchain =
      publishState.hasBlockchainRecord;

    const locked =
      lockedByStatus ||
      lockedByDiploma ||
      lockedByBlockchain;

    const coreDataChanged =
      hasCoreDataChange(student, body);

    const passwordChanged =
      hasPasswordChange(body);

    if (locked && coreDataChanged) {
      return Response.json(
        {
          message:
            "Data utama mahasiswa tidak dapat diedit karena mahasiswa sudah memiliki data ijazah atau sedang dalam proses penerbitan. Anda hanya dapat mengubah password.",
          allowed_fields: ["password"],
        },
        { status: 400 }
      );
    }

    if (!locked) {
      if (
        !student_number ||
        !full_name ||
        !entry_year
      ) {
        return Response.json(
          {
            message:
              "NPM, nama lengkap, dan angkatan wajib diisi.",
          },
          { status: 400 }
        );
      }

      if (!Number.isInteger(entry_year)) {
        return Response.json(
          {
            message:
              "Angkatan harus berupa angka.",
          },
          { status: 400 }
        );
      }

      const duplicateStudent =
        await Student.findOne({
          _id: { $ne: id },
          student_number,
        }).lean();

      if (duplicateStudent) {
        return Response.json(
          {
            message:
              "NPM sudah digunakan mahasiswa lain.",
          },
          { status: 409 }
        );
      }

      student.student_number =
        student_number;

      student.full_name =
        full_name;

      student.entry_year =
        entry_year;

      if (issuance_status) {
        student.issuance_status =
          issuance_status;
      }
    }

    if (passwordChanged) {
      student.password_hash =
        await bcrypt.hash(password, 10);
    }

    if (locked && !passwordChanged) {
      return Response.json(
        {
          message:
            "Tidak ada data yang dapat diperbarui. Pada kondisi ini hanya password yang boleh diubah.",
        },
        { status: 400 }
      );
    }

    await student.save();

    return Response.json({
      message:
        "Mahasiswa berhasil diperbarui.",
      student: sanitizeStudent(student),
    });
  } catch (error) {
    console.error(
      "PUT /api/issuer/students/[id] error:",
      error
    );

    if (error?.code === 11000) {
      return Response.json(
        {
          message:
            "NPM sudah terdaftar.",
        },
        { status: 409 }
      );
    }

    return Response.json(
      {
        message:
          "Gagal memperbarui mahasiswa.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request,
  { params }
) {
  try {
    const { error } =
      await requireIssuerSession();

    if (error) return error;

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student =
      await Student.findById(id);

    if (!student) {
      return Response.json(
        { message: "Mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    const publishState =
      await getStudentPublishState(
        student._id
      );

    if (
      isCoreLocked(student) ||
      publishState.hasDiploma ||
      publishState.hasBlockchainRecord
    ) {
      return Response.json(
        {
          message:
            "Mahasiswa tidak dapat dihapus karena sudah memiliki data ijazah atau sedang dalam proses penerbitan.",
        },
        { status: 400 }
      );
    }

    await Student.deleteOne({
      _id: id,
    });

    return Response.json({
      message:
        "Mahasiswa berhasil dihapus.",
    });
  } catch (error) {
    console.error(
      "DELETE /api/issuer/students/[id] error:",
      error
    );

    return Response.json(
      {
        message:
          "Gagal menghapus mahasiswa.",
      },
      { status: 500 }
    );
  }
}
