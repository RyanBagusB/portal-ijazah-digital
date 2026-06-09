import mongoose from "mongoose";

import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";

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

    if (!diploma) {
      return Response.json(
        { message: "Data ijazah tidak ditemukan." },
        { status: 404 }
      );
    }

    const document = await DiplomaDocument.findOne({
      diploma_id: diploma._id,
    }).lean();

    if (!document?.ipfs_cid) {
      return Response.json(
        { message: "Dokumen ijazah tidak ditemukan." },
        { status: 404 }
      );
    }

    const gatewayUrl =
      process.env.GATEWAY_URL || "gateway.pinata.cloud";

    const fileUrl = `https://${gatewayUrl}/ipfs/${document.ipfs_cid}`;

    const response = await fetch(fileUrl);

    if (!response.ok) {
      throw new Error("Gagal mengambil file dari IPFS.");
    }

    const arrayBuffer = await response.arrayBuffer();

    const filename = `${student.student_number}-${student.full_name}.pdf`
      .replace(/\s+/g, "-")
      .toLowerCase();

    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error(
      "GET /api/issuer/students/[id]/diploma/download error:",
      error
    );

    return Response.json(
      { message: "Gagal mengunduh dokumen ijazah." },
      { status: 500 }
    );
  }
}
