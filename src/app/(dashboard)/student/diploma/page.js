"use client";

import { useEffect, useState } from "react";

import { useFlash } from "@/context/FlashProvider";
import ContentWrapper from "@/layout/ContentWrapper";

import StudentDiplomaEmptyView from "@/components/student/diploma/StudentDiplomaEmptyView";
import StudentDiplomaProcessingView from "@/components/student/diploma/StudentDiplomaProcessingView";
import StudentDiplomaIssuedView from "@/components/student/diploma/StudentDiplomaIssuedView";
import StudentDiplomaSkeleton from "@/components/student/diploma/StudentDiplomaSkeleton";

import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";

export default function StudentDiplomaPage() {
  const { push } = useFlash();

  const [loading, setLoading] = useState(true);
  const [diplomaData, setDiplomaData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const view = diplomaData?.view || "empty";

  const status =
    diplomaData?.status ||
    diplomaData?.student?.issuance_status;

  async function loadDiplomaData() {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await fetch("/api/student/diploma", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Gagal mengambil data ijazah."
        );
      }

      setDiplomaData(result);
    } catch (error) {
      console.error(
        "Load student diploma data error:",
        error
      );

      const message =
        error?.message ||
        "Gagal mengambil data ijazah.";

      setDiplomaData(null);
      setErrorMessage(message);

      push({
        type: "error",
        message,
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      try {
        const response = await fetch(
          "/api/student/diploma",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message ||
              "Gagal mengambil data ijazah."
          );
        }

        if (cancelled) return;

        setDiplomaData(result);
      } catch (error) {
        console.error(
          "Load student diploma data error:",
          error
        );

        if (cancelled) return;

        const message =
          error?.message ||
          "Gagal mengambil data ijazah.";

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
  }, [push]);

  if (loading) {
    return (
      <ContentWrapper>
        <StudentDiplomaSkeleton variant="empty" />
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
                  "Terjadi kendala saat memuat data ijazah. Silakan coba lagi beberapa saat."}
              </p>
            </div>

            <Button
              type="button"
              onClick={loadDiplomaData}
            >
              Coba Lagi
            </Button>
          </Card.Body>
        </Card>
      </ContentWrapper>
    );
  }

  return (
    <ContentWrapper>
      {view === "empty" && (
        <StudentDiplomaEmptyView
          data={diplomaData}
          status={status}
        />
      )}

      {view === "processing" && (
        <StudentDiplomaProcessingView
          data={diplomaData}
          status={status}
        />
      )}

      {view === "issued" && (
        <StudentDiplomaIssuedView
          data={diplomaData}
          status={status}
        />
      )}
    </ContentWrapper>
  );
}

function WarningIcon({
  className = "size-5",
}) {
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
