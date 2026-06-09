import ConfirmDialog from "@/components/ui/modal/ConfirmDialog";

export default function StudentDeleteDialog({
  open,
  student,
  loading,
  onClose,
  onAfterClose,
  onConfirm,
}) {
  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      onAfterClose={onAfterClose}
      onConfirm={onConfirm}
      title="Hapus Mahasiswa"
      description={`Apakah Anda yakin ingin menghapus ${
        student?.full_name || "mahasiswa ini"
      }? Tindakan ini tidak dapat dibatalkan.`}
      confirmText="Ya, hapus"
      loading={loading}
    />
  );
}
