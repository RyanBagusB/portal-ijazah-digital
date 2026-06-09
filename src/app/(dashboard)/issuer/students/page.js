"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ContentWrapper from "@/layout/ContentWrapper";
import Table from "@/components/ui/table/Table";
import { useFlash } from "@/context/FlashProvider";

import StudentFormModal from "@/components/issuer/students/StudentFormModal";
import StudentDeleteDialog from "@/components/issuer/students/StudentDeleteDialog";
import {
  DeleteIcon,
  DiplomaIcon,
  EditIcon,
  FailedIcon,
  PendingIcon,
  PlusIcon,
  PublishedIcon,
  PublishingIcon,
  ReadyIcon,
  StudentsIcon,
} from "@/components/issuer/students/StudentIcons";

import {
  canDeleteStudent,
  getStudentPayload,
  initialStudentForm,
  isSpecialCondition,
} from "@/components/issuer/students/studentRules";

function getStatusVariant(status) {
  const variants = {
    "Belum Siap": "gray",
    Siap: "secondary",
    Menerbitkan: "warning",
    Terbit: "primary",
    Gagal: "danger",
  };

  return variants[status] || "gray";
}

function getStatusIcon(status) {
  const icons = {
    "Belum Siap": <PendingIcon />,
    Siap: <ReadyIcon />,
    Menerbitkan: <PublishingIcon />,
    Terbit: <PublishedIcon />,
    Gagal: <FailedIcon />,
  };

  return icons[status] || <PendingIcon />;
}

export default function IssuerStudentsPage() {
  const flash = useFlash();
  const lastFetchParamsRef = useRef({});

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [openForm, setOpenForm] = useState(false);
  const [formMode, setFormMode] = useState("create");
  const [form, setForm] = useState(initialStudentForm);
  const [formSpecialCondition, setFormSpecialCondition] = useState(false);

  const [openConfirm, setOpenConfirm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = useCallback(
    async ({ search, sortKey, sortDirection } = {}) => {
      lastFetchParamsRef.current = { search, sortKey, sortDirection };
      setStudentsLoading(true);

      try {
        const params = new URLSearchParams();

        if (search) params.set("q", search);
        if (sortKey) params.set("s", sortKey);
        if (sortDirection) params.set("o", sortDirection);

        const url = `/api/issuer/students${
          params.toString() ? `?${params.toString()}` : ""
        }`;

        const response = await fetch(url, {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data mahasiswa.");
        }

        setStudents(result.students || []);
      } catch (error) {
        setStudents([]);

        flash.push({
          type: "error",
          message: error?.message || "Gagal mengambil data mahasiswa.",
        });
      } finally {
        setStudentsLoading(false);
      }
    },
    [flash]
  );

  const refreshStudents = () => {
    fetchStudents(lastFetchParamsRef.current);
  };

  const resetFormState = () => {
    setForm(initialStudentForm);
    setFormMode("create");
    setFormSpecialCondition(false);
  };

  const closeForm = () => {
    setOpenForm(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleOpenCreate = () => {
    if (formLoading || deleteLoading) return;

    setFormMode("create");
    setForm(initialStudentForm);
    setFormSpecialCondition(false);
    setOpenForm(true);
  };

  const handleOpenEdit = (student) => {
    if (formLoading || deleteLoading) return;

    setFormMode("edit");
    setFormSpecialCondition(isSpecialCondition(student));
    setForm({
      id: student.id,
      student_number: student.student_number,
      full_name: student.full_name,
      password: "",
      entry_year: student.entry_year,
      issuance_status: student.issuance_status,
    });
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (formLoading) return;
    closeForm();
  };

  const handleAfterCloseForm = () => {
    if (formLoading) return;
    resetFormState();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormLoading(true);

    try {
      const isEdit = formMode === "edit";

      const response = await fetch(
        isEdit ? `/api/issuer/students/${form.id}` : "/api/issuer/students",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            getStudentPayload({
              form,
              isEdit,
              isSpecial: formSpecialCondition,
            })
          ),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            (isEdit
              ? "Gagal memperbarui mahasiswa."
              : "Gagal menambahkan mahasiswa.")
        );
      }

      flash.push({
        type: "success",
        message:
          result.message ||
          (isEdit
            ? "Mahasiswa berhasil diperbarui."
            : "Mahasiswa berhasil ditambahkan."),
      });

      closeForm();
      refreshStudents();
    } catch (error) {
      flash.push({
        type: "error",
        message: error?.message || "Gagal menyimpan mahasiswa.",
      });
    } finally {
      setFormLoading(false);
    }
  };

  const handleOpenDeleteConfirm = (student) => {
    if (formLoading || deleteLoading) return;
    if (!canDeleteStudent(student)) return;

    setSelectedStudent(student);
    setOpenConfirm(true);
  };

  const handleCloseDeleteConfirm = () => {
    if (deleteLoading) return;
    setOpenConfirm(false);
  };

  const handleAfterCloseDeleteConfirm = () => {
    if (deleteLoading) return;
    setSelectedStudent(null);
  };

  const handleDelete = async () => {
    if (!selectedStudent) return;

    setDeleteLoading(true);

    try {
      const response = await fetch(`/api/issuer/students/${selectedStudent.id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal menghapus mahasiswa.");
      }

      flash.push({
        type: "success",
        message: result.message || "Mahasiswa berhasil dihapus.",
      });

      setOpenConfirm(false);
      refreshStudents();
    } catch (error) {
      flash.push({
        type: "error",
        message: error?.message || "Gagal menghapus mahasiswa.",
      });
    } finally {
      setDeleteLoading(false);
    }
  };

  const tableData = students.map((student) => {
    const deletable = canDeleteStudent(student);
    const actionDisabled = formLoading || deleteLoading;

    return {
      ...student,
      issuance_status: (
        <Badge variant={getStatusVariant(student.issuance_status)} rounded="full">
          <span className="inline-flex items-center gap-1.5">
            {getStatusIcon(student.issuance_status)}
            {student.issuance_status}
          </span>
        </Badge>
      ),
      actions: (
        <div className="flex items-center justify-center gap-2">
          <Link href={`/issuer/students/${student.id}/diploma`}>
            <Button
              variant="adaptive"
              leftIcon={<DiplomaIcon />}
              disabled={actionDisabled}
              aria-label="Kelola ijazah"
              title="Ijazah"
            >
              <span className="hidden sm:inline">Ijazah</span>
            </Button>
          </Link>

          <Button
            variant="secondary"
            leftIcon={<EditIcon />}
            disabled={actionDisabled}
            onClick={() => handleOpenEdit(student)}
            aria-label="Edit mahasiswa"
            title="Edit"
          >
            <span className="hidden sm:inline">Edit</span>
          </Button>

          <Button
            variant="danger"
            leftIcon={<DeleteIcon />}
            disabled={!deletable || actionDisabled}
            onClick={() => handleOpenDeleteConfirm(student)}
            aria-label="Hapus mahasiswa"
            title="Hapus"
          >
            <span className="hidden sm:inline">Hapus</span>
          </Button>
        </div>
      ),
    };
  });

  return (
    <ContentWrapper
      actions={
        <Button
          size="lg"
          variant="adaptive"
          leftIcon={<PlusIcon />}
          disabled={formLoading || deleteLoading}
          onClick={handleOpenCreate}
          aria-label="Tambah mahasiswa"
          title="Tambah Mahasiswa"
        >
          <span className="hidden sm:inline">Tambah Mahasiswa</span>
        </Button>
      }
    >
      <Table
        id="issuer-students-table"
        title="Daftar Mahasiswa"
        searchPlaceholder="Cari..."
        icon={<StudentsIcon />}
        columns={[
          { key: "student_number", label: "NPM" },
          { key: "full_name", label: "Nama Lengkap" },
          { key: "entry_year", label: "Angkatan" },
          {
            key: "issuance_status",
            label: "Status",
            sortable: false,
            center: true,
          },
          {
            key: "actions",
            label: "Aksi",
            sortable: false,
            center: true,
          },
        ]}
        data={tableData}
        loading={studentsLoading}
        onFetch={fetchStudents}
        enableUrlSync
        onDebounceStart={() => setStudentsLoading(true)}
      />

      <StudentFormModal
        open={openForm}
        form={form}
        mode={formMode}
        loading={formLoading}
        isSpecial={formSpecialCondition}
        onClose={handleCloseForm}
        onAfterClose={handleAfterCloseForm}
        onSubmit={handleSubmit}
        onChange={handleChange}
      />

      <StudentDeleteDialog
        open={openConfirm}
        student={selectedStudent}
        loading={deleteLoading}
        onClose={handleCloseDeleteConfirm}
        onAfterClose={handleAfterCloseDeleteConfirm}
        onConfirm={handleDelete}
      />
    </ContentWrapper>
  );
}
