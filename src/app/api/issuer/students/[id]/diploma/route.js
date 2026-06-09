import mongoose from "mongoose";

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

const ISSUER_DIPLOMA_STATES = {
  EMPTY: "empty",
  PREVIEW: "preview",
  ISSUED: "issued",
};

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

function resolveIssuerDiplomaState({
  diploma,
  document,
  blockchainRecord,
  student,
}) {
  if (!diploma || !document) {
    return ISSUER_DIPLOMA_STATES.EMPTY;
  }

  if (student.issuance_status === "Terbit" || blockchainRecord) {
    return ISSUER_DIPLOMA_STATES.ISSUED;
  }

  return ISSUER_DIPLOMA_STATES.PREVIEW;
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

export async function GET(_request, { params }) {
  try {
    const { error } = await requireIssuerSession();

    if (error) {
      return error;
    }

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    const student = await Student.findById(id).lean();

    if (!student) {
      return Response.json(
        { message: "Mahasiswa tidak ditemukan." },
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

    const state = resolveIssuerDiplomaState({
      diploma,
      document,
      blockchainRecord,
      student,
    });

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
      state,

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
    console.error("GET /api/issuer/students/[id]/diploma error:", error);

    return Response.json(
      { message: "Gagal mengambil data ijazah mahasiswa." },
      { status: 500 }
    );
  }
}
