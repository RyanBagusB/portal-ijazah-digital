"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback
} from "react";
import FlashContainer from "../components/ui/FlashContainer";

const FlashContext = createContext(null);

export function FlashProvider({ children }) {
  const [messages, setMessages] = useState([]);

  const remove = useCallback((id) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const push = useCallback(({ message, type = "success", duration = 3000 }) => {
    const id = Date.now() + Math.random();
    const payload = { id, message, type, duration };
    setMessages((prev) => [payload, ...prev]);
    return id;
  }, []);

  return (
    <FlashContext.Provider value={{ push, remove }}>
      {children}
      <FlashContainer messages={messages} onRemove={remove} />
    </FlashContext.Provider>
  );
}

export function useFlash() {
  const ctx = useContext(FlashContext);
  if (!ctx) throw new Error("useFlash must be used inside FlashProvider");
  return ctx;
}
