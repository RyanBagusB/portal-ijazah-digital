import { connectMongoDB } from "@/lib/mongodb";
import { verifyDocumentOnChain } from "@/lib/blockchain/documentVerification";
import { generateSHA256Hash } from "@/lib/sha256";

import Student from "@/models/Student";
import Diploma from "@/models/Diploma";
import DiplomaDocument from "@/models/DiplomaDocument";
import BlockchainRecord from "@/models/BlockchainRecord";
import VerificationRequest from "@/models/VerificationRequest";
import VerificationLog from "@/models/VerificationLog";

function hashBuffer(buffer) {
  return `0x${generateSHA256Hash(buffer)}`;
}

function hashForDatabase(hash) {
  return String(hash || "")
    .replace(/^0x/i, "")
    .toLowerCase();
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
    issuance_status:
      student.issuance_status,
    created_at: student.created_at,
    updated_at: student.updated_at,
  };
}

function sanitizeDiploma(diploma) {
  if (!diploma) return null;

  return {
    id: diploma._id?.toString(),
    student_id:
      diploma.student_id?.toString(),
    diploma_number:
      diploma.diploma_number,
    issue_date:
      diploma.issue_date,
    diploma_hash:
      diploma.diploma_hash,
    created_at:
      diploma.created_at,
    updated_at:
      diploma.updated_at,
  };
}

function sanitizeDocument(document) {
  if (!document) return null;

  return {
    id: document._id?.toString(),
    diploma_id:
      document.diploma_id?.toString(),
    ipfs_cid:
      document.ipfs_cid,
    file_format:
      document.file_format,
    file_hash:
      document.file_hash,
    created_at:
      document.created_at,
    updated_at:
      document.updated_at,
  };
}

function sanitizeBlockchainRecord(
  blockchainRecord
) {
  if (!blockchainRecord)
    return null;

  return {
    id:
      blockchainRecord._id?.toString(),
    diploma_id:
      blockchainRecord.diploma_id?.toString(),
    diploma_hash:
      blockchainRecord.diploma_hash,
    tx_hash:
      blockchainRecord.tx_hash,
    block_number:
      blockchainRecord.block_number,
    created_at:
      blockchainRecord.created_at,
    updated_at:
      blockchainRecord.updated_at,
  };
}

function buildOffchain({
  student = null,
  diploma = null,
  document = null,
  blockchainRecord = null,
}) {
  return {
    student:
      sanitizeStudent(student),

    diploma:
      sanitizeDiploma(diploma),

    document:
      sanitizeDocument(document),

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
  if (!blockchainCid)
    return null;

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

    issuer:
      onChainResult.document.issuer,

    timestamp:
      onChainResult.document
        .timestamp,

    tx_hash: txHash,

    tx_hash_from_event:
      txHashFromEvent,

    tx_hash_from_database:
      blockchainRecord?.tx_hash ||
      null,

    diploma_hash:
      blockchainRecord?.diploma_hash ||
      null,

    block_number:
      blockchainRecord?.block_number ||
      null,

    transaction_url: txHash
      ? `${etherscanBaseUrl}/tx/${txHash}`
      : null,

    contract_address:
      contractAddress,

    contract_url:
      contractAddress
        ? `${etherscanBaseUrl}/address/${contractAddress}`
        : null,
  };
}

async function fetchIPFSBuffer(
  cid
) {
  const gatewayUrl =
    process.env.IPFS_GATEWAY_URL ||
    "gateway.pinata.cloud";

  const fileUrl = `https://${gatewayUrl}/ipfs/${cid}`;

  const response = await fetch(
    fileUrl,
    {
      cache: "no-store",
    }
  );

  if (!response.ok) {
    throw new Error(
      "File IPFS tidak dapat diakses."
    );
  }

  return Buffer.from(
    await response.arrayBuffer()
  );
}

async function saveVerification({
  diplomaId = null,
  inputHash = null,
  result,
  message,
}) {
  const verificationRequest =
    await VerificationRequest.create(
      {
        diploma_id: diplomaId,
        input_hash: inputHash,
        input_diploma_number:
          null,
        method: "Hash",
        result,
        verifier: null,
        verified_at:
          new Date(),
      }
    );

  await VerificationLog.create({
    verification_id:
      verificationRequest._id,
    diploma_id: diplomaId,
    document_hash:
      inputHash,
    message,
    created_at: new Date(),
  });

  return verificationRequest;
}

async function findOffchainData({
  uploadedHash,
  txHash,
}) {
  let blockchainRecord =
    null;

  let diploma = null;

  let document = null;

  let student = null;

  const uploadedHashForDb =
    hashForDatabase(
      uploadedHash
    );

  if (txHash) {
    blockchainRecord =
      await BlockchainRecord.findOne(
        {
          tx_hash: txHash,
        }
      ).lean();
  }

  if (
    blockchainRecord?.diploma_id
  ) {
    diploma =
      await Diploma.findById(
        blockchainRecord.diploma_id
      ).lean();

    document =
      await DiplomaDocument.findOne(
        {
          diploma_id:
            blockchainRecord.diploma_id,
        }
      ).lean();
  }

  if (!document) {
    document =
      await DiplomaDocument.findOne(
        {
          file_hash:
            uploadedHashForDb,
        }
      ).lean();
  }

  if (
    !diploma &&
    document?.diploma_id
  ) {
    diploma =
      await Diploma.findById(
        document.diploma_id
      ).lean();
  }

  if (
    !blockchainRecord &&
    diploma?._id
  ) {
    blockchainRecord =
      await BlockchainRecord.findOne(
        {
          diploma_id:
            diploma._id,
        }
      )
        .sort({
          created_at: -1,
        })
        .lean();
  }

  if (diploma?.student_id) {
    student =
      await Student.findById(
        diploma.student_id
      ).lean();
  }

  return {
    student,
    diploma,
    document,
    blockchainRecord,
  };
}

export async function POST(
  request
) {
  try {
    await connectMongoDB();

    const formData =
      await request.formData();

    const file =
      formData.get("file");

    if (!file) {
      return Response.json(
        {
          valid: false,
          status: "invalid",
          reason:
            "FILE_REQUIRED",
          message:
            "File dokumen wajib diunggah.",
        },
        { status: 400 }
      );
    }

    if (
      file.type !==
      "application/pdf"
    ) {
      return Response.json(
        {
          valid: false,
          status: "invalid",
          reason:
            "INVALID_FILE_TYPE",
          message:
            "File harus berformat PDF.",
        },
        { status: 400 }
      );
    }

    const uploadedBuffer =
      Buffer.from(
        await file.arrayBuffer()
      );

    const uploadedHash =
      hashBuffer(
        uploadedBuffer
      );

    const uploadedHashForDb =
      hashForDatabase(
        uploadedHash
      );

    const checks = [];

    const onChainResult =
      await verifyDocumentOnChain(
        uploadedHash
      );

    if (
      !onChainResult.exists
    ) {
      addCheck({
        checks,
        key: "blockchain_hash",
        label:
          "Hash dokumen blockchain",
        valid: false,
        message:
          "Hash dokumen tidak ditemukan di blockchain.",
      });

      await saveVerification({
        inputHash:
          uploadedHashForDb,
        result:
          "Tidak Valid",
        message:
          "Dokumen tidak valid karena hash tidak ditemukan di blockchain.",
      });

      return Response.json({
        valid: false,
        status: "invalid",
        reason:
          "HASH_NOT_FOUND_ON_CHAIN",
        message:
          "Dokumen tidak valid, telah berubah, atau belum terdaftar.",
        input_hash:
          uploadedHash,
        ipfs_hash: null,
        blockchain: null,
        offchain:
          buildOffchain({}),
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
      onChainResult.document
        .cid;

    const txHashFromEvent =
      onChainResult.event
        ?.tx_hash || null;

    const offchainData =
      await findOffchainData(
        {
          uploadedHash,
          txHash:
            txHashFromEvent,
        }
      );

    const blockchain =
      buildBlockchain({
        blockchainCid,
        onChainResult,
        txHashFromEvent,
        blockchainRecord:
          offchainData?.blockchainRecord,
      });

    let ipfsHash = null;

    try {
      const ipfsBuffer =
        await fetchIPFSBuffer(
          blockchainCid
        );

      ipfsHash =
        hashBuffer(
          ipfsBuffer
        );
    } catch {
      addCheck({
        checks,
        key: "ipfs_access",
        label:
          "Akses file IPFS",
        valid: false,
        message:
          "File IPFS tidak dapat diakses.",
      });

      await saveVerification({
        inputHash:
          uploadedHashForDb,
        result:
          "Tidak Valid",
        message:
          "Dokumen tidak valid karena file IPFS tidak dapat diakses.",
      });

      return Response.json({
        valid: false,
        status: "invalid",
        reason:
          "IPFS_FETCH_FAILED",
        message:
          "File IPFS tidak dapat diakses.",
        input_hash:
          uploadedHash,
        ipfs_hash: null,
        blockchain,
        offchain:
          buildOffchain({}),
        checks,
      });
    }

    const uploadMatchesIpfs =
      isSameHash(
        uploadedHash,
        ipfsHash
      );

    addCheck({
      checks,
      key: "upload_vs_ipfs",
      label:
        "Hash upload dan hash file IPFS",
      valid:
        uploadMatchesIpfs,
      message:
        uploadMatchesIpfs
          ? "Hash upload cocok dengan hash file IPFS."
          : "Hash upload tidak cocok dengan hash file IPFS.",
    });

    if (
      !uploadMatchesIpfs
    ) {
      await saveVerification({
        inputHash:
          uploadedHashForDb,
        result:
          "Tidak Valid",
        message:
          "Dokumen tidak valid karena hash upload tidak cocok dengan hash IPFS.",
      });

      return Response.json({
        valid: false,
        status: "invalid",
        reason:
          "IPFS_HASH_MISMATCH",
        message:
          "Dokumen tidak valid karena file IPFS tidak sesuai.",
        input_hash:
          uploadedHash,
        ipfs_hash:
          ipfsHash,
        blockchain,
        offchain:
          buildOffchain({}),
        checks,
      });
    }

    const diplomaId =
      offchainData
        .diploma?._id ||
      null;

    if (
      !offchainData.student &&
      !offchainData.diploma &&
      !offchainData.document &&
      !offchainData.blockchainRecord
    ) {
      addCheck({
        checks,
        key: "offchain_metadata",
        label:
          "Metadata database",
        valid: false,
        warning: true,
        message:
          "Metadata off-chain tidak ditemukan, tetapi dokumen valid secara blockchain.",
      });
    } else {
      addCheck({
        checks,
        key: "offchain_metadata",
        label:
          "Metadata database",
        valid: true,
        message:
          "Metadata off-chain ditemukan.",
      });
    }

    if (
      offchainData.document
        ?.file_hash
    ) {
      const valid =
        isSameHash(
          offchainData.document
            .file_hash,
          uploadedHash
        );

      addCheck({
        checks,
        key:
          "database_document_hash",
        label:
          "Hash dokumen database",
        valid,
        warning: !valid,
        message: valid
          ? "Hash dokumen database cocok dengan hash upload."
          : "Hash dokumen database tidak cocok dengan hash upload.",
      });
    }

    if (
      offchainData.diploma
        ?.diploma_hash &&
      offchainData
        .blockchainRecord
        ?.diploma_hash
    ) {
      const valid =
        isSameHash(
          offchainData.diploma
            .diploma_hash,
          offchainData
            .blockchainRecord
            .diploma_hash
        );

      addCheck({
        checks,
        key:
          "database_diploma_hash",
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
      offchainData.document
        ?.ipfs_cid
    ) {
      const valid =
        offchainData.document
          .ipfs_cid ===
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
      offchainData
        .blockchainRecord
        ?.tx_hash &&
      txHashFromEvent
    ) {
      const valid =
        normalizeHash(
          offchainData
            .blockchainRecord
            .tx_hash
        ) ===
        normalizeHash(
          txHashFromEvent
        );

      addCheck({
        checks,
        key:
          "database_tx_hash",
        label:
          "Tx hash database dan event blockchain",
        valid,
        warning: !valid,
        message: valid
          ? "Tx hash database cocok dengan event blockchain."
          : "Tx hash database tidak cocok dengan event blockchain.",
      });
    }

    const hasWarning =
      checks.some(
        (check) =>
          check.warning
      );

    await saveVerification({
      diplomaId,
      inputHash:
        uploadedHashForDb,
      result: "Valid",
      message: hasWarning
        ? "Dokumen valid secara blockchain dengan peringatan metadata off-chain."
        : "Dokumen valid dan terverifikasi.",
    });

    return Response.json({
      valid: true,
      status: "valid",
      reason: hasWarning
        ? "VALID_WITH_WARNING"
        : "VALID",

      message: hasWarning
        ? "Dokumen valid secara blockchain, tetapi terdapat peringatan metadata off-chain."
        : "Dokumen valid dan terverifikasi.",

      input_hash:
        uploadedHash,

      ipfs_hash:
        ipfsHash,

      blockchain,

      offchain:
        buildOffchain({
          student:
            offchainData.student,
          diploma:
            offchainData.diploma,
          document:
            offchainData.document,
          blockchainRecord:
            offchainData.blockchainRecord,
        }),

      checks,
    });
  } catch (error) {
    console.error(
      "POST /api/verify/document error:",
      error
    );

    return Response.json(
      {
        valid: false,
        status: "invalid",
        reason:
          "SERVER_ERROR",
        message:
          error?.reason ||
          error?.shortMessage ||
          error?.message ||
          "Terjadi kesalahan saat verifikasi dokumen.",
      },
      { status: 500 }
    );
  }
}
