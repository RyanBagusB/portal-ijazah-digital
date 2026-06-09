import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";

import {
  getIPFSFileSize,
  getIPFSFileUrl,
} from "@/lib/utils/fileUtils";

const STUDENT_DIPLOMA_VIEWS = {
  EMPTY: "empty",
  PROCESSING: "processing",
  ISSUED: "issued",
};

async function requireStudentSession() {
  const session = await getSession();

  if (!session.user) {
    return {
      error: Response.json(
        { message: "Anda belum login." },
        { status: 401 }
      ),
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

function resolveStudentDiplomaView(status) {
  switch (status) {
    case "Belum Siap":
      return STUDENT_DIPLOMA_VIEWS.EMPTY;

    case "Siap":
    case "Menerbitkan":
    case "Gagal":
      return STUDENT_DIPLOMA_VIEWS.PROCESSING;

    case "Terbit":
      return STUDENT_DIPLOMA_VIEWS.ISSUED;

    default:
      return STUDENT_DIPLOMA_VIEWS.EMPTY;
  }
}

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

function sanitizeDiploma(diploma) {
  if (!diploma) {
    return null;
  }

  return {
    id: diploma._id.toString(),
    diploma_number: diploma.diploma_number,
    student_id: diploma.student_id?.toString(),
    issue_date: diploma.issue_date,
    diploma_hash: diploma.diploma_hash,
    created_at: diploma.created_at,
    updated_at: diploma.updated_at,
  };
}

function sanitizeDiplomaDocument(document, fileSize = null) {
  if (!document) {
    return null;
  }

  return {
    id: document._id.toString(),
    diploma_id: document.diploma_id?.toString(),
    ipfs_cid: document.ipfs_cid,
    file_url: getIPFSFileUrl(document.ipfs_cid),
    file_format: document.file_format,
    file_hash: document.file_hash,
    file_size: fileSize,
    created_at: document.created_at,
    updated_at: document.updated_at,
  };
}

function sanitizeBlockchainRecord(blockchainRecord) {
  if (!blockchainRecord) {
    return null;
  }

  return {
    id: blockchainRecord._id.toString(),
    diploma_id: blockchainRecord.diploma_id?.toString(),
    diploma_hash: blockchainRecord.diploma_hash,
    tx_hash: blockchainRecord.tx_hash,
    block_number: blockchainRecord.block_number,
    created_at: blockchainRecord.created_at,
    updated_at: blockchainRecord.updated_at,
  };
}

export async function GET() {
  try {
    const { error, session } = await requireStudentSession();

    if (error) {
      return error;
    }

    await connectMongoDB();

    const student = await Student.findOne({
      student_number: session.user.npm,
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

    const document = diploma
      ? await DiplomaDocument.findOne({
          diploma_id: diploma._id,
        }).lean()
      : null;

    const blockchainRecord = diploma
      ? await BlockchainRecord.findOne({
          diploma_id: diploma._id,
        })
          .sort({ created_at: -1 })
          .lean()
      : null;

    const fileSize = document?.ipfs_cid
      ? await getIPFSFileSize(document.ipfs_cid)
      : null;

    const status = student.issuance_status;

    const view = resolveStudentDiplomaView(status);

    const contractAddress =
      process.env.CONTRACT_ADDRESS ||
      process.env.NEXT_PUBLIC_CONTRACT_ADDRESS;

    const etherscanBaseUrl =
      process.env.NEXT_PUBLIC_ETHERSCAN_URL ||
      "https://sepolia.etherscan.io";

    const transactionUrl = blockchainRecord?.tx_hash
      ? `${etherscanBaseUrl}/tx/${blockchainRecord.tx_hash}`
      : null;

    const contractUrl = contractAddress
      ? `${etherscanBaseUrl}/address/${contractAddress}`
      : null;

    return Response.json({
      status,
      view,

      student: sanitizeStudent(student),

      diploma: sanitizeDiploma(diploma),

      document: sanitizeDiplomaDocument(document, fileSize),

      blockchain: blockchainRecord
        ? {
            ...sanitizeBlockchainRecord(blockchainRecord),

            contract_address: contractAddress,

            transaction_url: transactionUrl,

            contract_url: contractUrl,
          }
        : null,
    });
  } catch (error) {
    console.error("GET /api/student/diploma error:", error);

    return Response.json(
      { message: "Gagal mengambil data ijazah mahasiswa." },
      { status: 500 }
    );
  }
}
