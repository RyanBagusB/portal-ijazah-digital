import { connectMongoDB } from "@/lib/mongodb";
import { verifyDocumentOnChain } from "@/lib/blockchain/documentVerification";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";
import VerificationRequest from "@/models/VerificationRequest";
import VerificationLog from "@/models/VerificationLog";

function with0x(hash) {
  const value = String(hash || "")
    .trim()
    .toLowerCase();

  if (!value) return "";

  return value.startsWith("0x")
    ? value
    : `0x${value}`;
}

function normalizeHash(hash) {
  return String(hash || "")
    .replace(/^0x/i, "")
    .toLowerCase();
}

function isSameHash(a, b) {
  return normalizeHash(a) === normalizeHash(b);
}

function addCheck({
  checks,
  key,
  label,
  valid,
  warning = false,
  message,
}) {
  checks.push({
    key,
    label,
    valid,
    warning,
    message,
  });
}

function sanitizeStudent(student) {
  if (!student) return null;

  return {
    id: student._id?.toString(),
    student_number: student.student_number,
    full_name: student.full_name,
    entry_year: student.entry_year,
    issuance_status: student.issuance_status,
  };
}

function sanitizeDiploma(diploma) {
  if (!diploma) return null;

  return {
    id: diploma._id?.toString(),
    diploma_number: diploma.diploma_number,
    diploma_hash: diploma.diploma_hash,
    issue_date: diploma.issue_date,
  };
}

function sanitizeBlockchainRecord(
  blockchainRecord
) {
  if (!blockchainRecord) return null;

  return {
    id: blockchainRecord._id?.toString(),
    diploma_hash:
      blockchainRecord.diploma_hash,
    tx_hash: blockchainRecord.tx_hash,
    block_number:
      blockchainRecord.block_number,
  };
}

function buildOffchain({
  student = null,
  diploma = null,
  blockchainRecord = null,
}) {
  return {
    student: sanitizeStudent(student),

    diploma: sanitizeDiploma(diploma),

    blockchain_record:
      sanitizeBlockchainRecord(
        blockchainRecord
      ),
  };
}

function buildBlockchain({
  blockchainCid,
  onChainResult,
  txHashFromEvent,
  blockchainRecord = null,
}) {
  if (!blockchainCid) return null;

  const etherscanBaseUrl =
    process.env
      .NEXT_PUBLIC_ETHERSCAN_URL ||
    "https://sepolia.etherscan.io";

  const contractAddress =
    process.env.CONTRACT_ADDRESS ||
    process.env
      .NEXT_PUBLIC_CONTRACT_ADDRESS;

  const txHash =
    txHashFromEvent ||
    blockchainRecord?.tx_hash ||
    null;

  return {
    cid: blockchainCid,

    issuer: onChainResult.document.issuer,

    timestamp:
      onChainResult.document.timestamp,

    tx_hash: txHash,

    tx_hash_from_event:
      txHashFromEvent,

    tx_hash_from_database:
      blockchainRecord?.tx_hash || null,

    block_number:
      blockchainRecord?.block_number || null,

    transaction_url: txHash
      ? `${etherscanBaseUrl}/tx/${txHash}`
      : null,

    contract_address:
      contractAddress,

    contract_url: contractAddress
      ? `${etherscanBaseUrl}/address/${contractAddress}`
      : null,
  };
}

async function saveVerification({
  diplomaId = null,
  inputValue = null,
  method = null,
  result,
  message,
}) {
  const verificationRequest =
    await VerificationRequest.create({
      diploma_id: diplomaId,

      input_hash:
        method === "Hash"
          ? inputValue
          : null,

      input_diploma_number:
        method === "Nomor Ijazah"
          ? inputValue
          : null,

      method,

      result,

      verifier: null,

      verified_at: new Date(),
    });

  await VerificationLog.create({
    verification_id:
      verificationRequest._id,

    diploma_id: diplomaId,

    document_hash:
      method === "Hash"
        ? inputValue
        : null,

    message,

    created_at: new Date(),
  });

  return verificationRequest;
}

export async function POST(request) {
  try {
    await connectMongoDB();

    const body = await request.json();

    const diplomaNumber = String(
      body?.diploma_number || ""
    ).trim();

    const studentNumber = String(
      body?.student_number || ""
    ).trim();

    const diplomaHash = String(
      body?.diploma_hash || ""
    ).trim();

    if (
      !diplomaHash &&
      (!diplomaNumber || !studentNumber)
    ) {
      return Response.json(
        {
          valid: false,

          status: "invalid",

          reason: "INPUT_REQUIRED",

          message:
            "Nomor ijazah dan NPM mahasiswa wajib diisi.",
        },
        { status: 400 }
      );
    }

    const checks = [];

    let diploma = null;
    let student = null;

    if (diplomaHash) {
      diploma = await Diploma.findOne({
        diploma_hash: normalizeHash(
          diplomaHash
        ),
      }).lean();

      if (!diploma) {
        addCheck({
          checks,

          key: "verification_data",

          label: "Validasi data verifikasi",

          valid: false,

          message:
            "Data verifikasi tidak valid atau tidak terdaftar.",
        });

        await saveVerification({
          inputValue: diplomaHash,

          method: "Hash",

          result: "Tidak Valid",

          message:
            "Data verifikasi tidak valid atau tidak terdaftar.",
        });

        return Response.json({
          valid: false,

          status: "invalid",

          reason: "DIPLOMA_NOT_FOUND",

          message:
            "Ijazah tidak valid.",

          blockchain: null,

          offchain: buildOffchain({}),

          checks,
        });
      }

      student = diploma.student_id
        ? await Student.findById(
            diploma.student_id
          ).lean()
        : null;
    } else {
      student = await Student.findOne({
        student_number: studentNumber,
      }).lean();

      diploma = student
        ? await Diploma.findOne({
            diploma_number:
              diplomaNumber,
            student_id: student._id,
          }).lean()
        : null;

      if (!student || !diploma) {
        addCheck({
          checks,

          key: "verification_data",

          label: "Validasi data verifikasi",

          valid: false,

          message:
            "Data verifikasi tidak valid atau tidak terdaftar.",
        });

        await saveVerification({
          inputValue: diplomaNumber,

          method: "Nomor Ijazah",

          result: "Tidak Valid",

          message:
            "Data verifikasi tidak valid atau tidak terdaftar.",
        });

        return Response.json({
          valid: false,

          status: "invalid",

          reason:
            "VERIFICATION_DATA_INVALID",

          message:
            "Ijazah tidak valid.",

          blockchain: null,

          offchain: buildOffchain({}),

          checks,
        });
      }

      addCheck({
        checks,

        key: "verification_data",

        label: "Validasi data verifikasi",

        valid: true,

        message:
          "Data verifikasi berhasil divalidasi.",
      });
    }

    const [document, blockchainRecord] =
      await Promise.all([
        DiplomaDocument.findOne({
          diploma_id: diploma._id,
        }).lean(),

        BlockchainRecord.findOne({
          diploma_id: diploma._id,
        })
          .sort({ created_at: -1 })
          .lean(),
      ]);

    if (!document?.file_hash) {
      addCheck({
        checks,

        key: "document_hash",

        label:
          "Hash dokumen database",

        valid: false,

        message:
          "Hash dokumen tidak tersedia.",
      });

      return Response.json({
        valid: false,

        status: "invalid",

        reason:
          "DOCUMENT_HASH_NOT_FOUND",

        message:
          "Hash dokumen tidak tersedia.",

        blockchain: null,

        offchain: buildOffchain({
          student,
          diploma,
          blockchainRecord,
        }),

        checks,
      });
    }

    const documentHash = with0x(
      document.file_hash
    );

    const onChainResult =
      await verifyDocumentOnChain(
        documentHash
      );

    if (!onChainResult.exists) {
      addCheck({
        checks,

        key: "blockchain_hash",

        label:
          "Hash dokumen blockchain",

        valid: false,

        message:
          "Hash dokumen tidak ditemukan di blockchain.",
      });

      return Response.json({
        valid: false,

        status: "invalid",

        reason:
          "HASH_NOT_FOUND_ON_CHAIN",

        message:
          "Data ijazah tidak valid.",

        blockchain: null,

        offchain: buildOffchain({
          student,
          diploma,
          blockchainRecord,
        }),

        checks,
      });
    }

    addCheck({
      checks,

      key: "blockchain_hash",

      label:
        "Hash dokumen blockchain",

      valid: true,

      message:
        "Hash dokumen ditemukan di blockchain.",
    });

    const blockchainCid =
      onChainResult.document.cid;

    const txHashFromEvent =
      onChainResult.event?.tx_hash ||
      null;

    const blockchain =
      buildBlockchain({
        blockchainCid,

        onChainResult,

        txHashFromEvent,

        blockchainRecord,
      });

    if (
      document.ipfs_cid &&
      blockchainCid
    ) {
      const valid =
        document.ipfs_cid ===
        blockchainCid;

      addCheck({
        checks,

        key: "database_cid",

        label:
          "CID database dan CID blockchain",

        valid,

        warning: !valid,

        message: valid
          ? "CID database cocok dengan CID blockchain."
          : "CID database tidak cocok dengan CID blockchain.",
      });
    }

    if (
      diploma?.diploma_hash &&
      blockchainRecord?.diploma_hash
    ) {
      const valid = isSameHash(
        diploma.diploma_hash,
        blockchainRecord.diploma_hash
      );

      addCheck({
        checks,

        key: "database_diploma_hash",

        label:
          "Hash ijazah database dan blockchain record",

        valid,

        warning: !valid,

        message: valid
          ? "Hash ijazah database cocok dengan blockchain record."
          : "Hash ijazah database tidak cocok dengan blockchain record.",
      });
    }

    if (
      blockchainRecord?.tx_hash &&
      txHashFromEvent
    ) {
      const valid =
        normalizeHash(
          blockchainRecord.tx_hash
        ) ===
        normalizeHash(
          txHashFromEvent
        );

      addCheck({
        checks,

        key: "database_tx_hash",

        label:
          "Tx hash database dan event blockchain",

        valid,

        warning: !valid,

        message: valid
          ? "Tx hash database cocok dengan event blockchain."
          : "Tx hash database tidak cocok dengan event blockchain.",
      });
    }

    const hasWarning = checks.some(
      (check) => check.warning
    );

    await saveVerification({
      diplomaId: diploma._id,

      inputValue:
        diplomaHash || diplomaNumber,

      method: diplomaHash
        ? "Hash"
        : "Nomor Ijazah",

      result: "Valid",

      message: hasWarning
        ? "Ijazah valid dengan peringatan metadata."
        : "Ijazah valid dan terverifikasi.",
    });

    return Response.json({
      valid: true,

      status: "valid",

      reason: hasWarning
        ? "VALID_WITH_WARNING"
        : "VALID",

      message: hasWarning
        ? "Ijazah valid secara blockchain dengan peringatan metadata."
        : "Ijazah valid dan terverifikasi.",

      blockchain,

      offchain: buildOffchain({
        student,
        diploma,
        blockchainRecord,
      }),

      checks,
    });
  } catch (error) {
    console.error(
      "POST /api/verify/diploma-number error:",
      error
    );

    return Response.json(
      {
        valid: false,

        status: "invalid",

        reason: "SERVER_ERROR",

        message:
          error?.reason ||
          error?.shortMessage ||
          error?.message ||
          "Terjadi kesalahan saat verifikasi ijazah.",
      },
      { status: 500 }
    );
  }
}
