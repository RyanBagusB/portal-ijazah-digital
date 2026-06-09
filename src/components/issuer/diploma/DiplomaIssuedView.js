"use client";

import DiplomaDocumentPreviewCard from "@/components/shared/diploma/DiplomaDocumentPreviewCard";
import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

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
  formatFileSize,
  getDocumentFileName,
  getDocumentFileSize,
  normalizeFileUrl,
  formatDate
} from "@/lib/utils/fileUtils";

import {
  createStatusNotice,
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";
import Button from "@/components/ui/Button";
import { useFlash } from "@/context/FlashProvider";

export default function DiplomaIssuedView({ data, isIssued = false }) {
  const { push } = useFlash();
  const student = data?.student;
  const diploma = data?.diploma;
  const document = data?.document;
  const blockchain = data?.blockchain;

  const status = data?.status || student?.issuance_status;
  const sections = getDiplomaInfoSections({
    student,
    diploma,
    document,
    blockchain,
  });

const handleDownload = () => {
  if (!student?.id) return;

  push({
    type: "success",
    message: "Download dokumen ijazah dimulai.",
  });

  const link = window.document.createElement("a");

  link.href =
    `/api/issuer/students/${student.id}/diploma/download`;

  link.target = "_blank";

  window.document.body.appendChild(link);

  link.click();

  link.remove();
};

  const fileUrl = normalizeFileUrl(document?.file_url);

  return (
    <div className="grid gap-6">
      <DiplomaStatusCard
        status={status}
        description={
          isIssued
            ? "Ijazah telah diterbitkan dan tercatat pada blockchain."
            : "Data ijazah tersedia, namun status penerbitan belum terkonfirmasi sepenuhnya."
        }
        statusVariant={getStatusVariant(status)}
        statusIcon={getDiplomaStatusIcon(status)}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <DiplomaInfoSections sections={sections} />

        <DiplomaDocumentPreviewCard
          title="Dokumen Ijazah"
          description="Pratinjau halaman pertama ijazah"
          fileUrl={fileUrl}
          fileName={getDocumentFileName(document, student)}
          fileSize={formatFileSize(getDocumentFileSize(document))}
          notice={getIssuedNotice(isIssued)}
          actions={
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
              <a
                href={fileUrl || "#"}
                target="_blank"
                rel="noreferrer"
                className={!fileUrl ? "pointer-events-none opacity-60" : ""}
                onClick={() => {
                  push({
                    type: "info",
                    message: "Dokumen IPFS berhasil dibuka.",
                  });
                }}
              >
                <Button variant="secondary" fullWidth disabled={!fileUrl}>
                  Buka di IPFS
                </Button>
              </a>

              <Button
                variant="adaptive"
                fullWidth
                disabled={!fileUrl}
                onClick={handleDownload}
              >
                Download PDF
              </Button>
            </div>
          }
        />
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
  const fileUrl = normalizeFileUrl(document?.file_url);

  return [
    {
      icon: <StudentIcon className="size-6 text-primary sm:size-7" />,
      title: "Detail Mahasiswa",
      description: "Informasi dasar mahasiswa pemilik ijazah",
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
      icon: <CertificateIcon className="size-6 text-primary sm:size-7" />,
      title: "Informasi Ijazah",
      description: "Data ijazah dan metadata dokumen yang telah diterbitkan",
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
          href: fileUrl,
          external: true,
        },
        {
          icon: <HashIcon />,
          label: "Hash File",
          value: document?.file_hash,
        },
      ],
    },
    {
      icon: <BlockchainIcon className="size-6 text-primary sm:size-7" />,
      title: "Catatan Blockchain",
      description: "Informasi pencatatan ijazah pada blockchain",
      rows: [
        {
          icon: <HashIcon />,
          label: "Transaction Hash",
          value: blockchain?.tx_hash,
          href: blockchain?.transaction_url,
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
        {
          icon: <BlockchainIcon />,
          label: "Contract Address",
          value: blockchain?.contract_address,
          href: blockchain?.contract_url,
          external: true,
        },
      ],
    },
  ];
}

function getIssuedNotice(isIssued) {
  if (!isIssued) {
    return createStatusNotice({
      title: "Status penerbitan belum sepenuhnya terkonfirmasi.",
      description:
        "Data dokumen tersedia, namun catatan penerbitan blockchain belum lengkap atau status mahasiswa belum terbit.",
      variant: "warning",
    });
  }

  return createStatusNotice({
    title: "Ijazah telah diterbitkan.",
    description:
      "Hash dokumen dan CID IPFS telah dicatat pada blockchain sebagai bukti integritas dokumen.",
  });
}