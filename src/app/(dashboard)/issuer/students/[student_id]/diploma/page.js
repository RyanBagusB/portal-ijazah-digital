"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { useFlash } from "@/context/FlashProvider";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ContentWrapper from "@/layout/ContentWrapper";

import DiplomaIssuedView from "@/components/issuer/diploma/DiplomaIssuedView";
import DiplomaUploadView from "@/components/issuer/diploma/DiplomaUploadView";
import DiplomaPreviewView from "@/components/issuer/diploma/DiplomaPreviewView";

import { ArrowLeftIcon } from "@/components/issuer/diploma/icons";

const PUBLISHABLE_STATUSES = ["Siap", "Gagal"];

function resolvePermissions({ state, studentStatus }) {
  return {
    canUpload: state === "empty" && studentStatus === "Belum Siap",
    canPublish:
      state === "preview" && PUBLISHABLE_STATUSES.includes(studentStatus),
    isPublishing: studentStatus === "Menerbitkan",
    isIssued: state === "issued" || studentStatus === "Terbit",
  };
}

export default function IssuerStudentDiplomaPage() {
  const params = useParams();
  const studentId = params.student_id;

  const { push } = useFlash();

  const [loading, setLoading] = useState(true);
  const [diplomaData, setDiplomaData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const state = diplomaData?.state || "empty";
  const studentStatus =
    diplomaData?.status || diplomaData?.student?.issuance_status;

  const permissions = useMemo(
    () =>
      resolvePermissions({
        state,
        studentStatus,
      }),
    [state, studentStatus]
  );

  const loadDiplomaData = useCallback(async () => {
    if (!studentId) return;

    try {
      setLoading(true);
      setErrorMessage("");

      const response = await fetch(`/api/issuer/students/${studentId}/diploma`, {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengambil data ijazah.");
      }

      setDiplomaData(result);
    } catch (error) {
      console.error("Load diploma data error:", error);

      const message = error?.message || "Gagal mengambil data ijazah.";

      setDiplomaData(null);
      setErrorMessage(message);

      push({
        type: "error",
        message,
      });
    } finally {
      setLoading(false);
    }
  }, [studentId, push]);

  useEffect(() => {
    if (!studentId) return;

    let cancelled = false;

    async function initialize() {
      try {
        setLoading(true);
        setErrorMessage("");

        const response = await fetch(
          `/api/issuer/students/${studentId}/diploma`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data ijazah.");
        }

        if (cancelled) return;

        setDiplomaData(result);
      } catch (error) {
        console.error("Load diploma data error:", error);

        if (cancelled) return;

        const message = error?.message || "Gagal mengambil data ijazah.";

        setDiplomaData(null);
        setErrorMessage(message);

        push({
          type: "error",
          message,
        });
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void initialize();

    return () => {
      cancelled = true;
    };
  }, [studentId, push]);

  const handleUploadSuccess = async () => {
    push({
      type: "success",
      message: "File ijazah berhasil diunggah ke IPFS.",
    });

    await loadDiplomaData();
  };

  const handlePublishSuccess = async (message) => {
    push({
      type: "success",
      message: message || "Ijazah berhasil diterbitkan ke blockchain.",
    });

    await loadDiplomaData();
  };

  if (loading) {
    return (
      <ContentWrapper>
        <Card className="overflow-hidden">
          <Card.Body className="flex min-h-80 items-center justify-center">
            <p className="text-sm text-typography-secondary sm:text-base">
              Memuat data ijazah...
            </p>
          </Card.Body>
        </Card>
      </ContentWrapper>
    );
  }

  if (!diplomaData) {
    return (
      <ContentWrapper>
        <Card className="mx-auto max-w-2xl overflow-hidden">
          <Card.Body className="flex min-h-80 flex-col items-center justify-center gap-4 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-background-red text-typography-red">
              <WarningIcon className="size-7" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-typography-primary sm:text-xl">
                Data ijazah belum dapat ditampilkan
              </h2>

              <p className="mt-2 max-w-md text-sm leading-relaxed text-typography-secondary sm:text-base">
                {errorMessage ||
                  "Terjadi kendala saat memuat data ijazah mahasiswa. Silakan coba lagi beberapa saat."}
              </p>
            </div>

            <Button type="button" onClick={loadDiplomaData}>
              Coba Lagi
            </Button>
          </Card.Body>
        </Card>
      </ContentWrapper>
    );
  }

  return (
    <ContentWrapper
      actions={
        <Link href="/issuer/students">
          <Button
            size="lg"
            variant="secondary"
            leftIcon={<ArrowLeftIcon />}
            aria-label="Kembali"
            title="Kembali"
          >
            <span className="hidden sm:inline">Kembali</span>
          </Button>
        </Link>
      }
    >
      {state === "empty" && (
        <DiplomaUploadView
          studentId={studentId}
          data={diplomaData}
          canUpload={permissions.canUpload}
          onSuccess={handleUploadSuccess}
        />
      )}

      {state === "preview" && (
        <DiplomaPreviewView
          studentId={studentId}
          data={diplomaData}
          canPublish={permissions.canPublish}
          isPublishing={permissions.isPublishing}
          onPublish={handlePublishSuccess}
          onRefresh={loadDiplomaData}
        />
      )}

      {state === "issued" && (
        <DiplomaIssuedView
          data={diplomaData}
          isIssued={permissions.isIssued}
        />
      )}
    </ContentWrapper>
  );
}

function WarningIcon({ className = "size-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
