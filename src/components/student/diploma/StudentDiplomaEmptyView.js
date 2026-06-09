"use client";

import DiplomaInfoSections from "@/components/shared/diploma/DiplomaInfoSections";
import DiplomaStatusCard from "@/components/shared/diploma/DiplomaStatusCard";

import {
  CalendarIcon,
  IdIcon,
  StudentIcon,
  UserIcon,
} from "@/components/shared/diploma/icons";

import {
  getDiplomaStatusIcon,
  getStatusVariant,
} from "@/lib/utils/diplomaStatusUtils";

export default function StudentDiplomaEmptyView({ data, status }) {
  const student = data?.student;
  const currentStatus = status || "Belum Siap";

  return (
    <div className="grid gap-6">
      <DiplomaStatusCard
        status={currentStatus}
        description="Ijazah Anda belum tersedia"
        statusVariant={getStatusVariant(currentStatus)}
        statusIcon={getDiplomaStatusIcon(currentStatus)}
      />

      <DiplomaInfoSections sections={getStudentInfoSections(student)} />
    </div>
  );
}

function getStudentInfoSections(student) {
  return [
    {
      icon: <StudentIcon className="size-6 text-primary sm:size-7" />,
      title: "Detail Mahasiswa",
      description: "Informasi dasar mahasiswa pemilik ijazah",
      rows: [
        { icon: <UserIcon />, label: "Nama Lengkap", value: student?.full_name },
        { icon: <IdIcon />, label: "NPM", value: student?.student_number },
        { icon: <CalendarIcon />, label: "Angkatan", value: student?.entry_year },
      ],
    },
  ];
}
