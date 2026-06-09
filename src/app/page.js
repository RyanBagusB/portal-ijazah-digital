"use client";

import { useEffect, useMemo, useState } from "react";

import Card from "@/components/ui/Card";
import { useFlash } from "@/context/FlashProvider";

import VerifierLayout from "@/components/verify/VerifierLayout";
import VerifyHeroSection from "@/components/verify/VerifyHeroSection";
import VerifyTabs from "@/components/verify/VerifyTabs";
import VerifyDocumentForm from "@/components/verify/VerifyDocumentForm";
import VerifyDiplomaNumberForm from "@/components/verify/VerifyDiplomaNumberForm";
import VerifyEmptyState from "@/components/verify/VerifyEmptyState";
import VerifyResultSkeleton from "@/components/verify/VerifyResultSkeleton";
import VerifyResultSection from "@/components/verify/VerifyResultSection";

export default function VerifyPage() {
  const flash = useFlash();

  const [method, setMethod] = useState("document");
  const [loading, setLoading] = useState(false);

  const [file, setFile] = useState(null);

  const [result, setResult] = useState(null);

  const uploadedFileUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (uploadedFileUrl) {
        URL.revokeObjectURL(uploadedFileUrl);
      }
    };
  }, [uploadedFileUrl]);

  const handleVerifyDocument = async () => {
    if (!file || loading) return;

    try {
      setLoading(true);
      setResult(null);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/verify/document", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      setResult(data);

      flash.push({
        type: data.valid ? "success" : "error",
        message: data.message || "Verifikasi dokumen selesai.",
      });
    } catch {
      flash.push({
        type: "error",
        message: "Terjadi kesalahan jaringan saat verifikasi dokumen.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDiplomaNumber = async (payload) => {
    if (loading) return;

    try {
      setLoading(true);
      setResult(null);

      const response = await fetch("/api/verify/diploma-number", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          diploma_number: payload.diploma_number,
          student_number: payload.student_number,
        }),
      });

      const data = await response.json();

      setResult(data);

      flash.push({
        type: data.valid ? "success" : "error",
        message:
          data.message || "Verifikasi nomor ijazah selesai.",
      });
    } catch {
      flash.push({
        type: "error",
        message:
          "Terjadi kesalahan jaringan saat verifikasi nomor ijazah.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <VerifierLayout>
      <div className="mx-auto grid max-w-5xl gap-5">
        <VerifyHeroSection />

        <Card>
          <Card.Body className="grid gap-4 p-3 sm:p-5">
            <VerifyTabs method={method} setMethod={setMethod} />

            {method === "document" ? (
              <VerifyDocumentForm
                file={file}
                setFile={setFile}
                loading={loading}
                onVerify={handleVerifyDocument}
              />
            ) : (
              <VerifyDiplomaNumberForm
                loading={loading}
                onVerify={handleVerifyDiplomaNumber}
              />
            )}
          </Card.Body>
        </Card>

        {loading ? (
          <VerifyResultSkeleton />
        ) : result ? (
          <VerifyResultSection
            result={result}
            uploadedFile={method === "document" ? file : null}
            uploadedFileUrl={
              method === "document"
                ? uploadedFileUrl
                : null
            }
          />
        ) : (
          <VerifyEmptyState />
        )}
      </div>
    </VerifierLayout>
  );
}
