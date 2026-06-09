import mongoose from "mongoose";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";
import { storeDocumentOnChain } from "@/lib/blockchain/documentVerification";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";

const PUBLISHABLE_STATUSES = ["Siap", "Gagal"];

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

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

export async function POST(_request, { params }) {
  let student = null;

  try {
    const { error } = await requireIssuerSession();
    if (error) return error;

    const { id } = await params;

    if (!id || !isValidObjectId(id)) {
      return Response.json(
        { message: "ID mahasiswa tidak valid." },
        { status: 400 }
      );
    }

    await connectMongoDB();

    student = await Student.findOneAndUpdate(
      {
        _id: id,
        issuance_status: { $in: PUBLISHABLE_STATUSES },
      },
      {
        $set: { issuance_status: "Menerbitkan" },
      },
      {
        new: true,
      }
    );

    if (!student) {
      return Response.json(
        {
          message:
            "Mahasiswa tidak ditemukan atau status ijazah tidak dapat diterbitkan.",
        },
        { status: 400 }
      );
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

      return Response.json({
        message: "Ijazah sudah tercatat di blockchain.",
        blockchain: {
          tx_hash: existingRecord.tx_hash,
          block_number: existingRecord.block_number,
        },
      });
    }

    const blockchainResult = await storeDocumentOnChain({
      file_hash: document.file_hash,
      ipfs_cid: document.ipfs_cid,
    });

    const blockchainRecord = await BlockchainRecord.create({
      diploma_id: diploma._id,
      diploma_hash: diploma.diploma_hash,
      tx_hash: blockchainResult.transaction_hash,
      block_number: blockchainResult.block_number,
    });

    diploma.issue_date = new Date();
    await diploma.save();

    student.issuance_status = "Terbit";
    await student.save();

    return Response.json({
      message: "Ijazah berhasil diterbitkan dan tervalidasi di blockchain.",
      blockchain: {
        id: blockchainRecord._id.toString(),
        diploma_hash: blockchainRecord.diploma_hash,
        tx_hash: blockchainRecord.tx_hash,
        block_number: blockchainRecord.block_number,
        created_at: blockchainRecord.created_at,
      },
    });
  } catch (error) {
    console.error(
      "POST /api/issuer/students/[id]/diploma/publish error:",
      error
    );

    if (student) {
      student.issuance_status = "Gagal";
      await student.save();
    }

    return Response.json(
      {
        message:
          error?.reason ||
          error?.shortMessage ||
          error?.message ||
          "Gagal menerbitkan ijazah ke blockchain.",
      },
      { status: 500 }
    );
  }
}
