import mongoose from "mongoose";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";
import { storeDocumentOnChain } from "@/lib/blockchain/documentVerification";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";

const SORT_FIELDS = {
  student_number: "student_number",
  full_name: "full_name",
  entry_year: "entry_year",
  issuance_status: "issuance_status",
  created_at: "created_at",
  updated_at: "updated_at",
};

const PUBLISHABLE_STATUSES = ["Siap", "Gagal"];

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

function sanitizeStudentIds(value) {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .map((id) => String(id || "").trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );
}

function sanitizePublishResult({
  student,
  success,
  message,
  tx_hash = null,
  block_number = null,
}) {
  return {
    student_id: student?._id?.toString() || null,
    student_number: student?.student_number || null,
    full_name: student?.full_name || null,
    success,
    message,
    tx_hash,
    block_number,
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

export async function GET(request) {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    await connectMongoDB();

    const { searchParams } = new URL(request.url);

    const q = searchParams.get("q")?.trim();
    const s = searchParams.get("s");
    const o = searchParams.get("o");

    const filter = {
      issuance_status: {
        $in: PUBLISHABLE_STATUSES,
      },
    };

    if (q) {
      const regex = new RegExp(q, "i");

      filter.$or = [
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
    console.error("GET /api/issuer/publish error:", error);

    return Response.json(
      { message: "Gagal mengambil data siap terbit." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    await connectMongoDB();

    const body = await request.json();
    const studentIds = sanitizeStudentIds(body.student_ids);

    if (studentIds.length === 0) {
      return Response.json(
        { message: "Pilih minimal satu data ijazah untuk dipublikasikan." },
        { status: 400 }
      );
    }

    const results = [];

    for (const studentId of studentIds) {
      let student = null;

      try {
        student = await Student.findOneAndUpdate(
          {
            _id: studentId,
            issuance_status: { $in: PUBLISHABLE_STATUSES },
          },
          {
            $set: {
              issuance_status: "Menerbitkan",
            },
          },
          {
            new: true,
          }
        );

        if (!student) {
          results.push({
            student_id: studentId,
            success: false,
            message:
              "Data mahasiswa tidak ditemukan atau status tidak dapat dipublikasikan.",
            tx_hash: null,
            block_number: null,
          });

          continue;
        }

        const diploma = await Diploma.findOne({
          student_id: student._id,
        });

        if (!diploma) {
          throw new Error("Data ijazah tidak ditemukan.");
        }

        const document = await DiplomaDocument.findOne({
          diploma_id: diploma._id,
        });

        if (!document) {
          throw new Error("Dokumen ijazah tidak ditemukan.");
        }

        const existingRecord = await BlockchainRecord.findOne({
          diploma_id: diploma._id,
        });

        if (existingRecord) {
          student.issuance_status = "Terbit";
          await student.save();

          results.push(
            sanitizePublishResult({
              student,
              success: true,
              message: "Ijazah sudah tercatat di blockchain.",
              tx_hash: existingRecord.tx_hash,
              block_number: existingRecord.block_number,
            })
          );

          continue;
        }

        const blockchainResult = await storeDocumentOnChain({
          file_hash: document.file_hash,
          ipfs_cid: document.ipfs_cid,
        });

        await BlockchainRecord.create({
          diploma_id: diploma._id,
          diploma_hash: diploma.diploma_hash,
          tx_hash: blockchainResult.transaction_hash,
          block_number: blockchainResult.block_number,
        });

        diploma.issue_date = new Date();
        await diploma.save();

        student.issuance_status = "Terbit";
        await student.save();

        results.push(
          sanitizePublishResult({
            student,
            success: true,
            message:
              "Ijazah berhasil diterbitkan dan tervalidasi di blockchain.",
            tx_hash: blockchainResult.transaction_hash,
            block_number: blockchainResult.block_number,
          })
        );
      } catch (publishError) {
        console.error("POST /api/issuer/publish item error:", {
          student_id: studentId,
          student_number: student?.student_number,
          error: publishError,
        });

        if (student) {
          student.issuance_status = "Gagal";
          await student.save();
        }

        results.push(
          sanitizePublishResult({
            student,
            success: false,
            message:
              publishError?.reason ||
              publishError?.shortMessage ||
              publishError?.message ||
              "Gagal menerbitkan ijazah ke blockchain.",
          })
        );
      }
    }

    const successCount = results.filter((result) => result.success).length;
    const failedCount = results.length - successCount;

    return Response.json({
      message:
        failedCount > 0
          ? `${successCount} data berhasil diterbitkan dan tervalidasi, ${failedCount} data gagal.`
          : `${successCount} data ijazah berhasil diterbitkan dan tervalidasi di blockchain.`,
      summary: {
        total: results.length,
        success: successCount,
        failed: failedCount,
      },
      results,
    });
  } catch (error) {
    console.error("POST /api/issuer/publish error:", error);

    return Response.json(
      { message: "Gagal memproses publish data ijazah." },
      { status: 500 }
    );
  }
}
