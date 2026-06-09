"use client";

import Modal from "./Modal";
import Card from "../Card";
import Button from "../Button";

export default function FormModal({
  open,
  onClose,
  onAfterClose,
  onSubmit,
  title,
  description,
  children,
  submitText = "Save",
  cancelText = "Cancel",
  loading = false,
  size = "md",
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      onAfterClose={onAfterClose}
      size={size}
    >
      <form onSubmit={onSubmit}>
        <Card.Header
          bordered
          className="flex items-start justify-between gap-4"
        >
          <div className="space-y-1">
            {title && (
              <h2 className="text-lg font-semibold text-typography-primary sm:text-xl">
                {title}
              </h2>
            )}

            {description && (
              <p className="text-sm font-normal text-typography-secondary">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="
              shrink-0 rounded-sm p-1.5
              cursor-pointer
              text-typography-secondary
              transition-colors duration-200
              hover:bg-background-gray
              hover:text-typography-primary
              dark:hover:bg-(--color-background-unit-2-gray)
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-primary
            "
          >
            ✕
          </button>
        </Card.Header>

        <Card.Body className="space-y-4">{children}</Card.Body>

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
            type="submit"
            variant="adaptive"
            loading={loading}
            className="min-w-27.5"
          >
            {loading ? "Saving..." : submitText}
          </Button>
        </Card.Footer>
      </form>
    </Modal>
  );
}
