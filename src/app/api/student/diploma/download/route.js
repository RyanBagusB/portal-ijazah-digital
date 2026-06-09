import { getSession } from "@/lib/session";
import { connectMongoDB } from "@/lib/mongodb";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";

async function requireStudentSession() {
  const session = await getSession();

  if (!session.user) {
    return {
      error: Response.json(
        {
          message: "Anda belum login.",
        },
        {
          status: 401,
        }
      ),
    };
  }

  if (session.user.role !== "student") {
    return {
      error: Response.json(
        {
          message: "Anda tidak memiliki akses.",
        },
        {
          status: 403,
        }
      ),
    };
  }

  return { session };
}

export async function GET() {
  try {
    const { session, error } =
      await requireStudentSession();

    if (error) {
      return error;
    }

    await connectMongoDB();

    const student = await Student.findById(
      session.user.id
    ).lean();

    if (!student) {
      return Response.json(
        {
          message: "Data mahasiswa tidak ditemukan.",
        },
        {
          status: 404,
        }
      );
    }

    const diploma = await Diploma.findOne({
      student_id: student._id,
    }).lean();

    if (!diploma) {
      return Response.json(
        {
          message: "Data ijazah tidak ditemukan.",
        },
        {
          status: 404,
        }
      );
    }

    const diplomaDocument =
      await DiplomaDocument.findOne({
        diploma_id: diploma._id,
      }).lean();

    if (!diplomaDocument?.ipfs_cid) {
      return Response.json(
        {
          message: "Dokumen ijazah tidak ditemukan.",
        },
        {
          status: 404,
        }
      );
    }

    const gatewayUrl =
      process.env.GATEWAY_URL ||
      "gateway.pinata.cloud";

    const fileUrl =
      `https://${gatewayUrl}/ipfs/${diplomaDocument.ipfs_cid}`;

    const response = await fetch(fileUrl);

    if (!response.ok) {
      throw new Error(
        "Gagal mengambil file dari IPFS."
      );
    }

    const arrayBuffer =
      await response.arrayBuffer();

    const filename =
      `${student.student_number}-${student.full_name}.pdf`
        .replace(/\s+/g, "-")
        .toLowerCase();

    return new Response(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error(
      "GET /api/student/diploma/download error:",
      error
    );

    return Response.json(
      {
        message:
          "Gagal mengunduh dokumen ijazah.",
      },
      {
        status: 500,
      }
    );
  }
}
