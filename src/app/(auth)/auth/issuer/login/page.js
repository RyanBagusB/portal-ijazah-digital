"use client";

import { getAddress } from "ethers";
import { SiweMessage } from "siwe";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useFlash } from "@/context/FlashProvider";

export default function IssuerLoginPage() {
  const router = useRouter();
  const flash = useFlash();

  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);

    try {
      if (!window.ethereum) {
        flash.push({
          type: "error",
          message: "MetaMask belum terpasang di browser.",
        });
        return;
      }

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const rawAddress = accounts?.[0];

      if (!rawAddress) {
        flash.push({
          type: "error",
          message: "Wallet tidak ditemukan.",
        });
        return;
      }

      const address = getAddress(rawAddress);

      const chainIdHex = await window.ethereum.request({
        method: "eth_chainId",
      });

      const chainId = Number.parseInt(chainIdHex, 16);

      const nonceResponse = await fetch("/api/auth/issuer/nonce", {
        method: "GET",
        cache: "no-store",
      });

      const nonceResult = await nonceResponse.json();

      if (!nonceResponse.ok) {
        flash.push({
          type: "error",
          message: nonceResult.message || "Gagal mengambil nonce.",
        });
        return;
      }

      const siweMessage = new SiweMessage({
        domain: window.location.host,
        address,
        statement: "Login sebagai issuer Portal Ijazah Digital.",
        uri: window.location.origin,
        version: "1",
        chainId,
        nonce: nonceResult.nonce,
      });

      const message = siweMessage.prepareMessage();

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, address],
      });

      const loginResponse = await fetch("/api/auth/issuer/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          signature,
        }),
      });

      const loginResult = await loginResponse.json();

      if (!loginResponse.ok) {
        flash.push({
          type: "error",
          message: loginResult.message || "Login issuer gagal.",
        });
        return;
      }

      flash.push({
        type: "success",
        message: loginResult.message || "Login issuer berhasil.",
      });

      router.push(loginResult.redirectTo || "/issuer/dashboard");
      router.refresh();
    } catch (error) {
      flash.push({
        type: "error",
        message:
          error?.message || "Terjadi kesalahan saat login menggunakan wallet.",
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
            <div className="flex items-center justify-center text-typography-primary">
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
                  d="M21 7.5V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25h13.5A2.25 2.25 0 0 0 21 18v-1.5m0-9h-9.75A2.25 2.25 0 0 0 9 9.75v4.5a2.25 2.25 0 0 0 2.25 2.25H21m-3-4.5h.008v.008H18V12Z"
                />
              </svg>
            </div>

            <div className="space-y-0.5 sm:space-y-1">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-typography-primary">
                Login Issuer
              </h1>

              <p className="text-sm sm:text-base font-normal text-typography-secondary">
                Masuk menggunakan wallet MetaMask.
              </p>
            </div>
          </div>
        </Card.Header>

        <Card.Body className="space-y-5 px-5 py-8 sm:px-6">
          <Button
            type="button"
            variant="adaptive"
            size="lg"
            fullWidth
            loading={loading}
            onClick={handleLogin}
          >
            Login dengan MetaMask
          </Button>

          <p className="text-center text-xs sm:text-sm text-typography-secondary">
            Hanya wallet issuer yang terdaftar yang dapat masuk.
          </p>
        </Card.Body>
      </Card>
    </section>
  );
}
