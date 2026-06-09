"use client";

import { useEffect, useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/form/FormField";
import ContentWrapper from "@/layout/ContentWrapper";
import { useFlash } from "@/context/FlashProvider";

function StudentIcon({ className = "size-6 text-primary sm:size-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M3.75 8.25 12 4.25l8.25 4-8.25 4-8.25-4Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M6.75 10.25v4.5c1.25 1.35 3.05 2 5.25 2s4-.65 5.25-2v-4.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UserIcon({ className = "size-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 12a3.25 3.25 0 1 0 0-6.5A3.25 3.25 0 0 0 12 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M5.75 19.25c.75-3.15 3.05-5 6.25-5s5.5 1.85 6.25 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IdIcon({ className = "size-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M5.75 6.75h12.5v10.5H5.75V6.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.75 10h3.5M8.75 13.5h6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CalendarIcon({ className = "size-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M7.75 4.75v2.5M16.25 4.75v2.5M5.75 8.75h12.5M6.75 6.25h10.5A1.75 1.75 0 0 1 19 8v9.25A1.75 1.75 0 0 1 17.25 19H6.75A1.75 1.75 0 0 1 5 17.25V8a1.75 1.75 0 0 1 1.75-1.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LockIcon({ className = "size-6 text-primary sm:size-7" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M7.75 10.25V8.5a4.25 4.25 0 0 1 8.5 0v1.75"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M6.75 10.25h10.5A1.75 1.75 0 0 1 19 12v6.25A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25V12a1.75 1.75 0 0 1 1.75-1.75Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SaveIcon({ className = "size-5" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none">
      <path
        d="M5.75 4.75h10.5L19.25 8v11.25H4.75V4.75h1Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.25 4.75v5h7.5v-5M8.25 19.25v-5.5h7.5v5.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div
      className="
        grid min-w-0 gap-2 py-3
        sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center sm:gap-5
        first:pt-0 last:pb-0
      "
    >
      <div className="flex min-w-0 items-center gap-3 text-typography-secondary">
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="truncate text-sm sm:text-base">{label}</span>
      </div>

      <p className="min-w-0 wrap-break-word pl-8 text-sm font-bold text-typography-primary sm:pl-0 sm:text-base">
        {value || "-"}
      </p>
    </div>
  );
}

export default function StudentAccountPage() {
  const flash = useFlash();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [student, setStudent] = useState(null);

  const [form, setForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    let cancelled = false;

    async function loadAccount() {
      try {
        const response = await fetch("/api/student/account", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data akun.");
        }

        if (!cancelled) {
          setStudent(result.student || null);
        }
      } catch (error) {
        if (!cancelled) {
          flash.push({
            type: "error",
            message: error?.message || "Gagal mengambil data akun.",
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAccount();

    return () => {
      cancelled = true;
    };
  }, [flash]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.old_password) {
      nextErrors.old_password = "Password lama wajib diisi.";
    }

    if (!form.new_password) {
      nextErrors.new_password = "Password baru wajib diisi.";
    } else if (form.new_password.length < 8) {
      nextErrors.new_password = "Password baru minimal 8 karakter.";
    }

    if (!form.confirm_password) {
      nextErrors.confirm_password = "Konfirmasi password wajib diisi.";
    } else if (form.confirm_password !== form.new_password) {
      nextErrors.confirm_password = "Konfirmasi password tidak sama.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      requestAnimationFrame(() => {
        const firstErrorField = document.querySelector('[aria-invalid="true"]');
        firstErrorField?.focus();
      });

      return false;
    }

    return true;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validate()) return;

    try {
      setSaving(true);

      const response = await fetch("/api/student/account", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal memperbarui password.");
      }

      setForm({
        old_password: "",
        new_password: "",
        confirm_password: "",
      });

      flash.push({
        type: "success",
        message: result.message || "Password berhasil diperbarui.",
      });
    } catch (error) {
      flash.push({
        type: "error",
        message: error?.message || "Gagal memperbarui password.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ContentWrapper
      title="Profil Mahasiswa"
      breadcrumbs={[
        { label: "Dashboard", href: "/student/dashboard" },
        { label: "Profil Mahasiswa" },
      ]}
    >
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <Card className="h-fit overflow-hidden">
          <Card.Header bordered>
            <div className="flex items-center gap-3">
              <StudentIcon />

              <div>
                <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
                  Detail Mahasiswa
                </h2>

                <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
                  Informasi dasar mahasiswa pemilik ijazah
                </p>
              </div>
            </div>
          </Card.Header>

          <Card.Body>
            {loading ? (
              <p className="text-sm text-typography-secondary sm:text-base">
                Memuat data mahasiswa...
              </p>
            ) : (
              <>
                <InfoRow
                  icon={<UserIcon />}
                  label="Nama Lengkap"
                  value={student?.full_name}
                />

                <InfoRow
                  icon={<IdIcon />}
                  label="NPM"
                  value={student?.student_number}
                />

                <InfoRow
                  icon={<CalendarIcon />}
                  label="Angkatan"
                  value={student?.entry_year}
                />
              </>
            )}
          </Card.Body>
        </Card>

        <Card className="h-fit overflow-hidden">
          <Card.Header bordered>
            <div className="flex items-center gap-3">
              <LockIcon />

              <div>
                <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
                  Ubah Password
                </h2>

                <p className="mt-1 text-sm font-normal leading-relaxed text-typography-secondary sm:text-base">
                  Perbarui password akun mahasiswa Anda
                </p>
              </div>
            </div>
          </Card.Header>

          <Card.Body>
            <form onSubmit={handleSubmit} noValidate className="grid gap-4">
              <FormField
                as="password"
                name="old_password"
                label="Password Lama"
                required
                value={form.old_password}
                onChange={handleChange}
                error={errors.old_password}
              />

              <FormField
                as="password"
                name="new_password"
                label="Password Baru"
                required
                value={form.new_password}
                onChange={handleChange}
                error={errors.new_password}
                helperText="Gunakan minimal 8 karakter."
              />

              <FormField
                as="password"
                name="confirm_password"
                label="Konfirmasi Password"
                required
                value={form.confirm_password}
                onChange={handleChange}
                error={errors.confirm_password}
              />

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  variant="adaptive"
                  loading={saving}
                  leftIcon={<SaveIcon />}
                  className="w-full sm:w-auto"
                >
                  Simpan Password
                </Button>
              </div>
            </form>
          </Card.Body>
        </Card>
      </div>
    </ContentWrapper>
  );
}
