import { ethers } from "ethers";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";
import VerificationRequest from "@/models/VerificationRequest";
import VerificationLog from "@/models/VerificationLog";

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

function getBlockchainNetworkName() {
  return process.env.BLOCKCHAIN_NETWORK_NAME || "localhost";
}

function getContractAddress() {
  return process.env.CONTRACT_ADDRESS || null;
}

function getIssuerWalletAddress() {
  const privateKey = process.env.ISSUER_PRIVATE_KEY;

  if (!privateKey) {
    return null;
  }

  try {
    return new ethers.Wallet(privateKey).address;
  } catch {
    return null;
  }
}

function sanitizeStudent(student) {
  if (!student) return null;

  return {
    id: student._id.toString(),
    student_number: student.student_number,
    full_name: student.full_name,
    entry_year: student.entry_year,
    issuance_status: student.issuance_status || "Belum Tersedia",
  };
}

function sanitizeLog({ request, logs = [], diploma = null, student = null }) {
  const latestLog = logs[logs.length - 1] || null;

  return {
    id: request._id.toString(),
    diploma_id: request.diploma_id?.toString() || null,

    method: request.method || "-",
    result: request.result || "-",
    verified_at: request.verified_at,

    input_hash: request.input_hash || null,
    input_diploma_number: request.input_diploma_number || null,

    message: latestLog?.message || "-",

    student: student
      ? {
          id: student._id.toString(),
          student_number: student.student_number,
          full_name: student.full_name,
          entry_year: student.entry_year,
        }
      : null,

    diploma: diploma
      ? {
          id: diploma._id.toString(),
          diploma_number: diploma.diploma_number,
          issue_date: diploma.issue_date,
          diploma_hash: diploma.diploma_hash,
        }
      : null,
  };
}

export async function GET() {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    await connectMongoDB();

    const [
      totalStudents,
      readyStudents,
      issuedDiplomas,
      totalVerifications,
      recentStudents,
      recentRequests,
      latestBlockchainRecord,
      totalBlockchainRecords,
      totalIpfsDocuments,
    ] = await Promise.all([
      Student.countDocuments(),

      Student.countDocuments({
        issuance_status: { $in: ["Siap", "siap"] },
      }),

      Diploma.countDocuments(),

      VerificationRequest.countDocuments(),

      Student.find({})
        .sort({ created_at: -1, _id: -1 })
        .limit(5)
        .lean(),

      VerificationRequest.find({})
        .sort({ verified_at: -1, _id: -1 })
        .limit(5)
        .lean(),

      BlockchainRecord.findOne({})
        .sort({ created_at: -1, _id: -1 })
        .lean(),

      BlockchainRecord.countDocuments(),

      DiplomaDocument.countDocuments({
        ipfs_cid: { $exists: true, $ne: null, $ne: "" },
      }),
    ]);

    const requestIds = recentRequests.map((request) => request._id);

    const diplomaIds = recentRequests
      .map((request) => request.diploma_id)
      .filter(Boolean);

    const [verificationLogs, diplomas] = await Promise.all([
      VerificationLog.find({
        verification_id: { $in: requestIds },
      })
        .sort({ created_at: 1 })
        .lean(),

      Diploma.find({
        _id: { $in: diplomaIds },
      }).lean(),
    ]);

    const studentIds = diplomas
      .map((diploma) => diploma.student_id)
      .filter(Boolean);

    const students = await Student.find({
      _id: { $in: studentIds },
    }).lean();

    const logsMap = new Map();

    verificationLogs.forEach((log) => {
      const key = log.verification_id?.toString();
      if (!key) return;

      if (!logsMap.has(key)) {
        logsMap.set(key, []);
      }

      logsMap.get(key).push(log);
    });

    const diplomaMap = new Map(
      diplomas.map((diploma) => [diploma._id.toString(), diploma])
    );

    const studentMap = new Map(
      students.map((student) => [student._id.toString(), student])
    );

    const recentLogs = recentRequests.map((request) => {
      const diploma = request.diploma_id
        ? diplomaMap.get(request.diploma_id.toString()) || null
        : null;

      const student = diploma?.student_id
        ? studentMap.get(diploma.student_id.toString()) || null
        : null;

      return sanitizeLog({
        request,
        diploma,
        student,
        logs: logsMap.get(request._id.toString()) || [],
      });
    });

    return Response.json({
      message: "Dashboard issuer berhasil diambil.",

      stats: {
        total_students: totalStudents,
        ready_students: readyStudents,
        issued_diplomas: issuedDiplomas,
        total_verifications: totalVerifications,
      },

      blockchain_summary: {
        network: getBlockchainNetworkName(),
        smart_contract: getContractAddress(),
        issuer_wallet: getIssuerWalletAddress(),

        latest_block: latestBlockchainRecord?.block_number || null,
        total_transactions: totalBlockchainRecords,
        total_records: totalBlockchainRecords,
        total_ipfs_documents: totalIpfsDocuments,
      },

      recent_students: recentStudents.map(sanitizeStudent),
      recent_logs: recentLogs,
    });
  } catch (error) {
    console.error("GET /api/issuer/dashboard error:", error);

    return Response.json(
      { message: "Gagal mengambil dashboard issuer." },
      { status: 500 }
    );
  }
}
