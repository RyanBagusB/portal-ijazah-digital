"use client";

import FlashItem from "./FlashItem";

export default function FlashContainer({ messages, onRemove }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-6 right-6 z-999 flex flex-col items-end gap-3"
    >
      <div className="pointer-events-auto flex flex-col gap-3">
        {messages.map((m) => (
          <FlashItem key={m.id} msg={m} onRemove={onRemove} />
        ))}
      </div>
    </div>
  );
}
