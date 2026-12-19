import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Финансовый дневник · Next.js",
  description: "Учёт доходов и расходов с API Route Handlers и SQLite"
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="topbar">
          <Link href="/">Сводка и операции</Link>
          <Link href="/add">Новая запись</Link>
        </header>
        <main className="page-wrap">{children}</main>
      </body>
    </html>
  );
}
