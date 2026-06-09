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

function sanitizeLog({
  request,
  diploma = null,
  student = null,
  logs = [],
}) {
  return {
    id: request._id.toString(),

    diploma_id: request.diploma_id?.toString() || null,

    input_hash: request.input_hash || null,
    input_diploma_number: request.input_diploma_number || null,

    method: request.method || "-",
    result: request.result || "-",
    verifier: request.verifier || null,
    verified_at: request.verified_at,

    diploma: diploma
      ? {
          id: diploma._id.toString(),
          diploma_number: diploma.diploma_number,
          issue_date: diploma.issue_date,
          diploma_hash: diploma.diploma_hash,
        }
      : null,

    student: student
      ? {
          id: student._id.toString(),
          student_number: student.student_number,
          full_name: student.full_name,
          entry_year: student.entry_year,
        }
      : null,

    logs: logs.map((log) => ({
      id: log._id.toString(),
      diploma_id: log.diploma_id?.toString() || null,
      document_hash: log.document_hash || null,
      message: log.message || "-",
      created_at: log.created_at,
    })),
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

function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
      const regex = new RegExp(escapeRegex(q), "i");

      const matchedStudents = await Student.find({
        $or: [
          { student_number: regex },
          { full_name: regex },
          {
            $expr: {
              $regexMatch: {
                input: { $toString: "$entry_year" },
                regex: q,
                options: "i",
              },
            },
          },
        ],
      })
        .select("_id")
        .lean();

      const studentIds = matchedStudents.map((student) => student._id);

      const matchedDiplomas = await Diploma.find({
        $or: [
          { diploma_number: regex },
          { diploma_hash: regex },
          ...(studentIds.length
            ? [{ student_id: { $in: studentIds } }]
            : []),
        ],
      })
        .select("_id")
        .lean();

      const diplomaIds = matchedDiplomas.map((diploma) => diploma._id);

      const matchedVerificationLogs = await VerificationLog.find({
        message: regex,
      })
        .select("verification_id")
        .lean();

      const verificationIds = matchedVerificationLogs
        .map((log) => log.verification_id)
        .filter(Boolean);

      filter.$or = [
        { input_hash: regex },
        { input_diploma_number: regex },
        { method: regex },
        { result: regex },
        ...(diplomaIds.length
          ? [{ diploma_id: { $in: diplomaIds } }]
          : []),
        ...(verificationIds.length
          ? [{ _id: { $in: verificationIds } }]
          : []),
      ];
    }

    const sortField = SORT_FIELDS[s] || "verified_at";
    const sortOrder = o === "asc" ? 1 : -1;

    const requests = await VerificationRequest.find(filter)
      .sort({ [sortField]: sortOrder, _id: -1 })
      .lean();

    const requestIds = requests.map((item) => item._id);
    const diplomaIds = requests
      .map((item) => item.diploma_id)
      .filter(Boolean);

    const [logs, diplomas] = await Promise.all([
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

    const diplomaMap = new Map(
      diplomas.map((diploma) => [diploma._id.toString(), diploma])
    );

    const studentMap = new Map(
      students.map((student) => [student._id.toString(), student])
    );

    const logsMap = new Map();

    logs.forEach((log) => {
      const key = log.verification_id?.toString();

      if (!key) return;

      if (!logsMap.has(key)) {
        logsMap.set(key, []);
      }

      logsMap.get(key).push(log);
    });

    const verificationLogs = requests.map((request) => {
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
      verification_logs: verificationLogs,
    });
  } catch (error) {
    console.error("GET /api/issuer/logs error:", error);

    return Response.json(
      { message: "Gagal mengambil log verifikasi." },
      { status: 500 }
    );
  }
}
