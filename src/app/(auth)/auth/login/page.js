"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import FormField from "@/components/ui/form/FormField";

import { useFlash } from "@/context/FlashProvider";

export default function StudentLoginPage() {
  const router = useRouter();
  const flash = useFlash();

  const [form, setForm] = useState({
    npm: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((current) => ({
        ...current,
        [name]: "",
      }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.npm.trim()) {
      nextErrors.npm = "NPM wajib diisi.";
    }

    if (!form.password.trim()) {
      nextErrors.password = "Password wajib diisi.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/auth/student/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          npm: form.npm.trim(),
          password: form.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        flash.push({
          type: "error",
          message: result.message || "Login mahasiswa gagal.",
        });

        return;
      }

      flash.push({
        type: "success",
        message: result.message || "Login mahasiswa berhasil.",
      });

      router.push(result.redirectTo || "/student/dashboard");
      router.refresh();
    } catch {
      flash.push({
        type: "error",
        message: "Terjadi kesalahan koneksi. Silakan coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="w-full max-w-104 sm:max-w-md">
      <Card className="overflow-hidden">
        <Card.Header className="px-5 pb-0 pt-6 sm:px-6">
          <div className="flex flex-col items-center text-center gap-3">
            <div
              className="
                flex items-center justify-center
                text-typography-primary
              "
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
                className="size-14"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                />
              </svg>
            </div>

            <div className="space-y-0.5 sm:space-y-1">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-typography-primary">
                Login Mahasiswa
              </h1>

              <p className="text-sm sm:text-base font-normal text-typography-secondary">
                Masuk ke akun mahasiswa.
              </p>
            </div>
          </div>
        </Card.Header>

        <form onSubmit={handleSubmit} noValidate>
          <Card.Body className="space-y-4 px-5 py-8 sm:px-6">
            <FormField
              label="NPM"
              name="npm"
              value={form.npm}
              onChange={handleChange}
              placeholder="Masukkan NPM"
              error={errors.npm}
              autoComplete="username"
              inputMode="numeric"
              required
            />

            <FormField
              as="password"
              label="Password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Masukkan password"
              error={errors.password}
              autoComplete="current-password"
              required
            />

            <Button
              type="submit"
              variant="adaptive"
              size="lg"
              fullWidth
              loading={loading}
              className="mt-2"
            >
              Masuk
            </Button>
          </Card.Body>
        </form>
      </Card>
    </section>
  );
}
