export const routesConfig = [
  {
    path: "/student/dashboard",
    label: "Dashboard",
    roles: ["student"],
    iconKey: "dashboard",
    sidebar: true,
    children: [
      {
        path: "/student/diploma",
        label: "Ijazah Saya",
        roles: ["student"],
        iconKey: "diploma",
        sidebar: true,
      },
      {
        path: "/student/account",
        label: "Akun",
        roles: ["student"],
        iconKey: "account",
        sidebar: true,
      },
    ],
  },
  {
    path: "/issuer/dashboard",
    label: "Dashboard",
    roles: ["issuer"],
    iconKey: "dashboard",
    sidebar: true,
    children: [
      {
        path: "/issuer/students",
        label: "Mahasiswa",
        roles: ["issuer"],
        iconKey: "students",
        sidebar: true,
        children: [
          {
            path: "/issuer/students/[id]/diploma",
            label: "Detail Ijazah",
            roles: ["issuer"],
            dynamic: true,
            sidebar: false,
          },
        ],
      },
      {
        path: "/issuer/publish",
        label: "Publikasi Ijazah",
        roles: ["issuer"],
        iconKey: "publish",
        sidebar: true,
      },
      {
        path: "/issuer/logs",
        label: "Log Verifikasi",
        roles: ["issuer"],
        iconKey: "logs",
        sidebar: true,
      },
    ],
  },
];
