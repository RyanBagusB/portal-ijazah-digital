"use client";

import DiplomaDocumentPreviewCard from "@/components/shared/diploma/DiplomaDocumentPreviewCard";
import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

import {
  CalendarIcon,
  CertificateIcon,
  DatabaseIcon,
  DocumentIcon,
 HashIcon,
  IdIcon,
 StudentIcon,
  UserIcon,
} from "@/components/shared/diploma/icons";

import {
  formatFileSize,
  getDocumentFileName,
  getDocumentFileSize,
  normalizeFileUrl,
} from "@/lib/utils/fileUtils";

import {
  createStatusNotice,
  getDiplomaProcessingMeta,
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";

export default function StudentDiplomaProcessingView({
  data,
  status,
}) {
  const student = data?.student;
  const diploma = data?.diploma;
  const document = data?.document;
  const blockchain = data?.blockchain;

  const meta = getDiplomaProcessingMeta(status);

  const sections = getDiplomaInfoSections({
    student,
    diploma,
    document,
    blockchain,
  });

  const fileUrl = normalizeFileUrl(document?.file_url);

  return (
    <div className="grid gap-6">
      <DiplomaStatusCard
        status={status}
        description={meta.description}
        statusVariant={getStatusVariant(status)}
        statusIcon={getDiplomaStatusIcon(status)}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <DiplomaInfoSections sections={sections} />

        <DiplomaDocumentPreviewCard
          fileUrl={fileUrl}
          fileName={getDocumentFileName(
            document,
            student
          )}
          fileSize={formatFileSize(
            getDocumentFileSize(document)
          )}
          notice={getStatusNotice(status)}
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
        "Data ijazah yang sedang dalam proses penerbitan",

      rows: [
        {
          icon: <DocumentIcon />,
          label: "Nomor Ijazah",
          value: diploma?.diploma_number,
        },
        {
          icon: <HashIcon />,
          label: "Hash Dokumen",
          value:
            document?.file_hash ||
            diploma?.diploma_hash,
        },
        {
          icon: <DatabaseIcon />,
          label: "IPFS CID",
          value: document?.ipfs_cid,
        },
      ],
    },

    ...(blockchain
      ? [
          {
            icon: (
              <DatabaseIcon className="size-6 text-primary sm:size-7" />
            ),

            title: "Informasi Blockchain",

            description:
              "Informasi transaksi blockchain ijazah digital",

            rows: [
              {
                icon: <HashIcon />,
                label: "Transaction Hash",
                value: blockchain?.tx_hash,
                href:
                  blockchain?.transaction_url,
                external: true,
              },

              {
                icon: <DatabaseIcon />,
                label: "Contract Address",
                value:
                  blockchain?.contract_address,
                href: blockchain?.contract_url,
                external: true,
              },

              {
                icon: <DatabaseIcon />,
                label: "Block Number",
                value:
                  blockchain?.block_number,
              },
            ],
          },
        ]
      : []),
  ];
}

function getStatusNotice(status) {
  const notices = {
    Siap: createStatusNotice({
      title: "Ijazah siap diterbitkan.",

      description:
        "Dokumen ijazah sudah tersedia dan sedang menunggu proses pencatatan ke blockchain.",
    }),

    Menerbitkan: createStatusNotice({
      title:
        "Ijazah sedang dicatat ke blockchain.",

      description:
        "Sistem sedang memproses penerbitan ijazah. Mohon tunggu hingga transaksi selesai.",

      variant: "warning",
    }),

    Gagal: createStatusNotice({
      title:
        "Penerbitan ijazah mengalami kendala.",

      description:
        "Silakan hubungi pihak penerbit agar proses penerbitan ijazah dapat diperiksa atau dilakukan ulang.",

      variant: "danger",
    }),
  };

  return notices[status] || notices.Siap;
}
