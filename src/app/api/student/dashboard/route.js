import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";
import VerificationRequest from "@/models/VerificationRequest";
import VerificationLog from "@/models/VerificationLog";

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
    issuance_status: student.issuance_status,
  };
}

function sanitizeDiploma(diploma) {
  if (!diploma) return null;

  return {
    id: diploma._id.toString(),
    diploma_number: diploma.diploma_number,
    issue_date: diploma.issue_date,
    status: diploma.status,
    diploma_hash: diploma.diploma_hash,
  };
}

function sanitizeDocument(document) {
  if (!document) return null;

  return {
    id: document._id.toString(),
    filename: document.filename,
    file_url: document.file_url,
    file_size: document.file_size,
    file_hash: document.file_hash,
    ipfs_cid: document.ipfs_cid,
  };
}

function sanitizeBlockchain(blockchain) {
  if (!blockchain) return null;

  return {
    id: blockchain._id.toString(),
    tx_hash: blockchain.tx_hash,
    block_number: blockchain.block_number,
    diploma_hash: blockchain.diploma_hash,
    network: blockchain.network || "Localhost Hardhat",
  };
}

function sanitizeLog({ request, logs = [] }) {
  const latestLog = logs[logs.length - 1] || null;

  return {
    id: request._id.toString(),
    method: request.method || "-",
    result: request.result || "-",
    verified_at: request.verified_at,
    input_hash: request.input_hash || null,
    input_diploma_number: request.input_diploma_number || null,
    message: latestLog?.message || "-",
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

    const diploma = await Diploma.findOne({
      student_id: student._id,
    }).lean();

    if (!diploma) {
      return Response.json({
        message: "Dashboard mahasiswa berhasil diambil.",
        student: sanitizeStudent(student),
        diploma: null,
        document: null,
        blockchain: null,
        can_verify: false,
        status: student.issuance_status || "Belum Tersedia",
        stats: {
          total: 0,
          valid: 0,
          invalid: 0,
        },
        recent_logs: [],
      });
    }

    const [document, blockchain] = await Promise.all([
      DiplomaDocument.findOne({ diploma_id: diploma._id }).lean(),
      BlockchainRecord.findOne({ diploma_id: diploma._id }).lean(),
    ]);

    const isIssued =
      String(student.issuance_status || "").toLowerCase() === "terbit" ||
      String(diploma.status || "").toLowerCase() === "terbit";

    if (!isIssued) {
      return Response.json({
        message: "Dashboard mahasiswa berhasil diambil.",
        student: sanitizeStudent(student),
        diploma: sanitizeDiploma(diploma),
        document: sanitizeDocument(document),
        blockchain: sanitizeBlockchain(blockchain),
        can_verify: false,
        status: student.issuance_status || diploma.status || "Diproses",
        stats: {
          total: 0,
          valid: 0,
          invalid: 0,
        },
        recent_logs: [],
      });
    }

    const requests = await VerificationRequest.find({
      diploma_id: diploma._id,
    })
      .sort({ verified_at: -1, _id: -1 })
      .limit(5)
      .lean();

    const requestIds = requests.map((item) => item._id);

    const [total, valid, invalid, verificationLogs] = await Promise.all([
      VerificationRequest.countDocuments({ diploma_id: diploma._id }),
      VerificationRequest.countDocuments({
        diploma_id: diploma._id,
        result: "Valid",
      }),
      VerificationRequest.countDocuments({
        diploma_id: diploma._id,
        result: "Tidak Valid",
      }),
      VerificationLog.find({
        verification_id: { $in: requestIds },
      })
        .sort({ created_at: 1 })
        .lean(),
    ]);

    const logsMap = new Map();

    verificationLogs.forEach((log) => {
      const key = log.verification_id?.toString();
      if (!key) return;

      if (!logsMap.has(key)) logsMap.set(key, []);
      logsMap.get(key).push(log);
    });

    const recentLogs = requests.map((request) =>
      sanitizeLog({
        request,
        logs: logsMap.get(request._id.toString()) || [],
      })
    );

    return Response.json({
      message: "Dashboard mahasiswa berhasil diambil.",
      student: sanitizeStudent(student),
      diploma: sanitizeDiploma(diploma),
      document: sanitizeDocument(document),
      blockchain: sanitizeBlockchain(blockchain),
      can_verify: true,
      status: "Terbit",
      stats: {
        total,
        valid,
        invalid,
      },
      recent_logs: recentLogs,
    });
  } catch (error) {
    console.error("GET /api/student/dashboard error:", error);

    return Response.json(
      { message: "Gagal mengambil dashboard mahasiswa." },
      { status: 500 }
    );
  }
}
