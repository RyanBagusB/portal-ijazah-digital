"use client";

import { FlashProvider } from "@/context/FlashProvider";
import { ThemeProvider } from "@/context/ThemeProvider";

export default function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <FlashProvider>
        {children}
      </FlashProvider>
    </ThemeProvider>
  );
}
