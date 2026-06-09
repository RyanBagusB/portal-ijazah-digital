"use client";

import Modal from "./Modal";
import Card from "../Card";
import Button from "../Button";

export default function ConfirmDialog({
  open,
  onClose,
  onAfterClose,
  onConfirm,
  title = "Confirmation",
  description = "Are you sure you want to continue this action?",
  confirmText = "Yes, continue",
  cancelText = "Cancel",
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      onAfterClose={onAfterClose}
      size="sm"
    >
      <Card.Header bordered>
        <h2 className="text-lg font-semibold text-typography-primary">
          {title}
        </h2>
      </Card.Header>

      <Card.Body>
        <p className="text-sm leading-relaxed text-typography-secondary">
          {description}
        </p>
      </Card.Body>

      <Card.Footer
        className="
          flex justify-end gap-2
          max-[360px]:flex-col-reverse
        "
      >
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={loading}
          className="min-w-27.5"
        >
          {cancelText}
        </Button>

        <Button
          type="button"
          variant="danger"
          onClick={onConfirm}
          loading={loading}
          className="min-w-27.5"
        >
          {loading ? "Processing..." : confirmText}
        </Button>
      </Card.Footer>
    </Modal>
  );
}
