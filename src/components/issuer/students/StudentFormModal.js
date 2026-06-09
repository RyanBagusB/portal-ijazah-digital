import FormField from "@/components/ui/form/FormField";
import FormModal from "@/components/ui/modal/FormModal";

export default function StudentFormModal({
  open,
  form,
  mode,
  loading,
  isSpecial,
  onClose,
  onAfterClose,
  onSubmit,
  onChange,
}) {
  const isEdit = mode === "edit";

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onAfterClose={onAfterClose}
      onSubmit={onSubmit}
      title={isEdit ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
      description={
        isEdit
          ? isSpecial
            ? "Data utama mahasiswa sudah terkunci. Anda hanya dapat mengubah password."
            : "Perbarui data mahasiswa yang belum diterbitkan."
          : "Masukkan data mahasiswa yang akan didaftarkan."
      }
      submitText={isEdit ? "Simpan Perubahan" : "Simpan"}
      cancelText="Batal"
      loading={loading}
      size="md"
    >
      {!isSpecial && (
        <>
          <FormField
            label="NPM"
            name="student_number"
            value={form.student_number}
            onChange={onChange}
            placeholder="Masukkan NPM"
            autoComplete="off"
            inputMode="numeric"
            required
          />

          <FormField
            label="Nama Lengkap"
            name="full_name"
            value={form.full_name}
            onChange={onChange}
            placeholder="Masukkan nama lengkap"
            autoComplete="off"
            required
          />
        </>
      )}

      <FormField
        as="password"
        label={isEdit ? "Password Baru (Opsional)" : "Password"}
        name="password"
        value={form.password}
        onChange={onChange}
        placeholder={
          isEdit
            ? "Kosongkan jika tidak ingin mengubah password"
            : "Masukkan password"
        }
        autoComplete="new-password"
        required={!isEdit}
      />

      {!isSpecial && (
        <FormField
          as="number"
          label="Angkatan"
          name="entry_year"
          value={form.entry_year}
          onChange={onChange}
          placeholder="Contoh: 2022"
          autoComplete="off"
          required
        />
      )}
    </FormModal>
  );
}
