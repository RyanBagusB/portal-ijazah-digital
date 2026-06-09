export function truncateHash(hash, start = 12, end = 10) {
  if (!hash) {
    return "-";
  }

  const value = String(hash);

  if (value.length <= start + end) {
    return value;
  }

  return `${value.slice(0, start)}...${value.slice(-end)}`;
}

export function formatTimestamp(timestamp) {
  if (!timestamp) {
    return "-";
  }

  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(timestamp * 1000));
  } catch {
    return "-";
  }
}

export function getVerificationMeta(result) {
  if (!result) {
    return {
      title: "Belum Diverifikasi",
      description:
        "Upload dokumen PDF atau masukkan nomor ijazah untuk memulai verifikasi.",

      badge: "Belum Diverifikasi",
      badgeVariant: "gray",

      notice: null,
    };
  }

  if (
    result.valid &&
    result.reason === "VALID_WITH_WARNING"
  ) {
    return {
      title: "Ijazah Valid dengan Peringatan",

      description:
        "Dokumen valid secara blockchain, tetapi terdapat inkonsistensi metadata off-chain.",

      badge: "Valid dengan Peringatan",

      badgeVariant: "warning",

      notice: {
        title: "Peringatan Metadata",
        description:
          "Dokumen tetap valid karena hash blockchain sesuai, namun beberapa metadata database tidak tersedia atau tidak sinkron.",

        className: `
          rounded-xl border border-accent-yellow/30
          bg-accent-yellow/10
          px-4 py-4
        `,
      },
    };
  }

  if (result.valid) {
    return {
      title: "Ijazah Valid",

      description:
        "Dokumen berhasil diverifikasi melalui blockchain, IPFS, dan SHA-256.",

      badge: "Valid",

      badgeVariant: "success",

      notice: null,
    };
  }

  return {
    title: "Ijazah Tidak Valid",

    description:
      "Dokumen gagal diverifikasi atau tidak ditemukan pada blockchain.",

    badge: "Tidak Valid",

    badgeVariant: "danger",

    notice: {
      title: "Verifikasi Gagal",

      description:
        result?.reason === "HASH_NOT_FOUND_ON_CHAIN"
          ? "Hash dokumen tidak ditemukan pada blockchain. Dokumen mungkin telah berubah atau belum pernah diterbitkan."
          : result?.reason === "DIPLOMA_NUMBER_NOT_FOUND"
          ? "Nomor ijazah tidak ditemukan pada sistem."
          : "Dokumen tidak dapat diverifikasi.",

      className: `
        rounded-xl border border-accent-salmon/30
        bg-accent-salmon/10
        px-4 py-4
      `,
    },
  };
}

export function getCheckIconVariant(check) {
  if (check?.warning) {
    return {
      variant: "warning",
      className: "text-accent-yellow",
    };
  }

  if (check?.valid) {
    return {
      variant: "success",
      className: "text-accent-green",
    };
  }

  return {
    variant: "danger",
    className: "text-accent-salmon",
  };
}

export function getResultSections(result) {
  if (!result) {
    return [];
  }

  return [
    {
      key: "student",

      title: "Data Mahasiswa",

      description:
        "Informasi mahasiswa berdasarkan metadata off-chain.",

      rows: [
        {
          label: "Nama Lengkap",
          value:
            result?.offchain?.student?.full_name,
        },

        {
          label: "NIM",
          value:
            result?.offchain?.student?.student_number,
        },

        {
          label: "Angkatan",
          value:
            result?.offchain?.student?.entry_year,
        },
      ],
    },

    {
      key: "diploma",

      title: "Data Ijazah",

      description:
        "Informasi ijazah dan hash dokumen.",

      rows: [
        {
          label: "Nomor Ijazah",
          value:
            result?.offchain?.diploma?.diploma_number,
        },

        {
          label: "Tanggal Terbit",
          value:
            result?.offchain?.diploma?.issue_date,
        },

        {
          label: "Hash Dokumen",
          value: truncateHash(result?.input_hash),
        },
      ],
    },

    {
      key: "blockchain",

      title: "Detail Blockchain",

      description:
        "Data blockchain dan IPFS hasil verifikasi.",

      rows: [
        {
          label: "CID IPFS",
          value: truncateHash(
            result?.blockchain?.cid,
            14,
            12
          ),
        },

        {
          label: "Issuer",
          value: truncateHash(
            result?.blockchain?.issuer
          ),
        },

        {
          label: "Timestamp",
          value: formatTimestamp(
            result?.blockchain?.timestamp
          ),
        },

        {
          label: "Tx Hash",
          value: truncateHash(
            result?.blockchain?.tx_hash_from_event
          ),
        },
      ],
    },
  ];
}
