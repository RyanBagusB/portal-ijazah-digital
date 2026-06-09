"use client";

import { useState } from "react";

import Button from "@/components/ui/Button";
import FormField from "@/components/ui/form/FormField";

export default function VerifyDiplomaNumberForm({
  loading = false,
  onVerify,
}) {
  const [form, setForm] =
    useState({
      diploma_number: "",
      student_number: "",
    });

  const [errors, setErrors] =
    useState({});

  const handleChange = (event) => {
    const { name, value } =
      event.target;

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

    if (
      !form.diploma_number.trim()
    ) {
      nextErrors.diploma_number =
        "Nomor ijazah wajib diisi.";
    }

    if (
      !form.student_number.trim()
    ) {
      nextErrors.student_number =
        "NPM mahasiswa wajib diisi.";
    }

    setErrors(nextErrors);

    if (
      Object.keys(nextErrors)
        .length > 0
    ) {
      requestAnimationFrame(() => {
        const firstErrorField =
          document.querySelector(
            '[aria-invalid="true"]'
          );

        firstErrorField?.focus();
      });

      return false;
    }

    return true;
  };

  const handleSubmit = (
    event
  ) => {
    event.preventDefault();

    if (loading) return;

    if (!validate()) return;

    onVerify?.({
      diploma_number:
        form.diploma_number,

      student_number:
        form.student_number,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-4"
    >
      <FormField
        as="text"
        name="diploma_number"
        label="Nomor Ijazah"
        required
        value={
          form.diploma_number
        }
        onChange={handleChange}
        error={
          errors.diploma_number
        }
        placeholder="Contoh: IJAZAH-2026-0001"
        helperText="Masukkan nomor ijazah yang akan diverifikasi."
      />

      <FormField
        as="text"
        name="student_number"
        label="NPM Mahasiswa"
        required
        value={
          form.student_number
        }
        onChange={handleChange}
        error={
          errors.student_number
        }
        placeholder="Contoh: 221011402317"
        helperText="Masukkan NPM mahasiswa sesuai data ijazah."
      />

      <p
        className="
          text-sm leading-relaxed
          text-typography-secondary
        "
      >
        Data ijazah akan
        diverifikasi menggunakan
        metadata database,
        hash dokumen,
        serta pencatatan
        blockchain Ethereum.
      </p>

      <div>
        <Button
          type="submit"
          loading={loading}
          disabled={loading}
        >
          Verifikasi Ijazah
        </Button>
      </div>
    </form>
  );
}
