import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import VerificationRequest from "@/models/VerificationRequest";
import VerificationLog from "@/models/VerificationLog";

const SORT_FIELDS = {
  method: "method",
  result: "result",
  verified_at: "verified_at",
  created_at: "verified_at",
  input_hash: "input_hash",
  input_diploma_number: "input_diploma_number",
};

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

function sanitizeLog({ request, logs = [] }) {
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

    logs: logs.map((log) => ({
      id: log._id.toString(),
      document_hash: log.document_hash || null,
      message: log.message || "-",
      created_at: log.created_at,
    })),
  };
}

export async function GET(request) {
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

    const student = await Student.findOne({ student_number: studentNumber }).lean();

    if (!student) {
      return Response.json(
        { message: "Data mahasiswa tidak ditemukan." },
        { status: 404 }
      );
    }

    const diploma = await Diploma.findOne({ student_id: student._id }).lean();

    if (!diploma) {
      return Response.json({
        logs: [],
        message: "Ijazah mahasiswa belum tersedia.",
      });
    }

    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q")?.trim();
    const s = searchParams.get("s");
    const o = searchParams.get("o");

    const filter = {
      diploma_id: diploma._id,
    };

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");

      const matchedLogs = await VerificationLog.find({
        diploma_id: diploma._id,
        message: regex,
      })
        .select("verification_id")
        .lean();

      const verificationIds = matchedLogs
        .map((log) => log.verification_id)
        .filter(Boolean);

      filter.$or = [
        { input_hash: regex },
        { input_diploma_number: regex },
        { method: regex },
        { result: regex },
        ...(verificationIds.length ? [{ _id: { $in: verificationIds } }] : []),
      ];
    }

    const sortField = SORT_FIELDS[s] || "verified_at";
    const sortOrder = o === "asc" ? 1 : -1;

    const requests = await VerificationRequest.find(filter)
      .sort({ [sortField]: sortOrder, _id: -1 })
      .lean();

    const requestIds = requests.map((item) => item._id);

    const verificationLogs = await VerificationLog.find({
      verification_id: { $in: requestIds },
    })
      .sort({ created_at: 1 })
      .lean();

    const logsMap = new Map();

    verificationLogs.forEach((log) => {
      const key = log.verification_id?.toString();
      if (!key) return;

      if (!logsMap.has(key)) {
        logsMap.set(key, []);
      }

      logsMap.get(key).push(log);
    });

    const logs = requests.map((request) =>
      sanitizeLog({
        request,
        logs: logsMap.get(request._id.toString()) || [],
      })
    );

    return Response.json({
      message: "Log verifikasi ijazah berhasil diambil.",
      logs,
    });
  } catch (error) {
    console.error("GET /api/student/diploma/verification-logs error:", error);

    return Response.json(
      { message: "Gagal mengambil log verifikasi ijazah." },
      { status: 500 }
    );
  }
}
