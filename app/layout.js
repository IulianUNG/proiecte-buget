export const metadata = {
  title: "Proiecte & Buget",
  description: "Gestionare proiecte, buget, facturare și echipă",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ro">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
