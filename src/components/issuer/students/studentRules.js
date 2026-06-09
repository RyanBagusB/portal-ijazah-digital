export const initialStudentForm = {
  id: "",
  student_number: "",
  full_name: "",
  password: "",
  entry_year: "",
  issuance_status: "Belum Siap",
};

export const lockedStatuses = ["Siap", "Menerbitkan", "Terbit", "Gagal"];

export function isSpecialCondition(student) {
  return lockedStatuses.includes(student?.issuance_status);
}

export function canDeleteStudent(student) {
  return !isSpecialCondition(student);
}

export function getStudentPayload({ form, isEdit, isSpecial }) {
  if (isEdit && isSpecial) {
    return {
      password: form.password,
    };
  }

  return {
    student_number: form.student_number,
    full_name: form.full_name,
    password: form.password,
    entry_year: form.entry_year,
    issuance_status: form.issuance_status,
  };
}
