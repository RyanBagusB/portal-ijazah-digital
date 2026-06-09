"use client";

import DiplomaDocumentPreviewCard from "@/components/shared/diploma/DiplomaDocumentPreviewCard";
import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

import StudentVerificationLogsCard from "@/components/student/diploma/StudentVerificationLogsCard";

import {
  BlockchainIcon,
  BlockIcon,
  CalendarIcon,
  CertificateIcon,
  DatabaseIcon,
  DocumentIcon,
  HashIcon,
  IdIcon,
  PublishedIcon,
  StudentIcon,
  UserIcon,
} from "@/components/shared/diploma/icons";

import {
  formatDate,
  formatFileSize,
  getDocumentFileName,
  getDocumentFileSize,
  normalizeFileUrl,
} from "@/lib/utils/fileUtils";

import {
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";

export default function StudentDiplomaIssuedView({
  data,
  status,
}) {
  const student = data?.student;
  const diploma = data?.diploma;
  const document = data?.document;
  const blockchain = data?.blockchain;

  const fileUrl = normalizeFileUrl(document?.file_url);

  const sections = getDiplomaInfoSections({
    student,
    diploma,
    document,
    blockchain,
    status,
  });

  return (
    <div className="grid min-w-0 gap-6 overflow-hidden">
      <DiplomaStatusCard
        status={status || "Terbit"}
        title="Status Ijazah"
        description="Ijazah Anda telah diterbitkan dan tercatat pada blockchain."
        statusVariant={getStatusVariant(
          status || "Terbit"
        )}
        statusIcon={getDiplomaStatusIcon(
          status || "Terbit"
        )}
      />

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <DiplomaInfoSections sections={sections} />
        </div>

        <div className="min-w-0">
          <DiplomaDocumentPreviewCard
            fileUrl={fileUrl}
            fileName={getDocumentFileName(
              document,
              student
            )}
            fileSize={formatFileSize(
              getDocumentFileSize(document)
            )}
            showSecondaryAction={false}
          />
        </div>
      </div>

      <div className="min-w-0 overflow-hidden">
        <StudentVerificationLogsCard />
      </div>
    </div>
  );
}

function getDiplomaInfoSections({
  student,
  diploma,
  document,
  blockchain,
  status,
}) {
  return [
    {
      icon: (
        <StudentIcon className="size-6 text-primary sm:size-7" />
      ),

      title: "Detail Mahasiswa",

      description:
        "Informasi dasar mahasiswa pemilik ijazah",

      rows: [
        {
          icon: <UserIcon />,
          label: "Nama Lengkap",
          value: student?.full_name,
        },

        {
          icon: <IdIcon />,
          label: "NPM",
          value: student?.student_number,
        },

        {
          icon: <CalendarIcon />,
          label: "Angkatan",
          value: student?.entry_year,
        },
      ],
    },

    {
      icon: (
        <CertificateIcon className="size-6 text-primary sm:size-7" />
      ),

      title: "Informasi Ijazah",

      description:
        "Data ijazah dan metadata dokumen yang telah diterbitkan",

      rows: [
        {
          icon: <DocumentIcon />,
          label: "Nomor Ijazah",
          value: diploma?.diploma_number,
        },

        {
          icon: <CalendarIcon />,
          label: "Tanggal Terbit",
          value: formatDate(diploma?.issue_date),
        },

        {
          icon: <PublishedIcon />,
          label: "Status",
          value: status || "Terbit",
        },

        {
          icon: <DatabaseIcon />,
          label: "IPFS CID",
          value: document?.ipfs_cid,
        },

        {
          icon: <HashIcon />,
          label: "Hash File",
          value: document?.file_hash,
        },
      ],
    },

    {
      icon: (
        <BlockchainIcon className="size-6 text-primary sm:size-7" />
      ),

      title: "Catatan Blockchain",

      description:
        "Informasi pencatatan ijazah pada blockchain",

      rows: [
        {
          icon: <HashIcon />,
          label: "Transaction Hash",
          value: blockchain?.tx_hash,
          href: blockchain?.transaction_url,
          external: true,
        },

        {
          icon: <DatabaseIcon />,
          label: "Contract Address",
          value: blockchain?.contract_address,
          href: blockchain?.contract_url,
          external: true,
        },

        {
          icon: <BlockIcon />,
          label: "Block Number",
          value: blockchain?.block_number,
        },

        {
          icon: <HashIcon />,
          label: "Diploma Hash",
          value: blockchain?.diploma_hash,
        },
      ],
    },
  ];
}
