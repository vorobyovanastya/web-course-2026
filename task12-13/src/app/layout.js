'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './globals.css';

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('zen_money_theme') === 'dark';
    setDark(saved);
    document.documentElement.setAttribute('data-theme', saved ? 'dark' : 'light');
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    localStorage.setItem('zen_money_theme', next ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
  }

  return (
    <html lang="ru" suppressHydrationWarning>
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">
              <span className="brand-dot" />
              <span>Zen-Money</span>
            </Link>
            <nav className="nav-links">
              <Link href="/" className={`nav-link ${pathname === '/' ? 'active' : ''}`}>
                Операции
              </Link>
              <Link href="/add" className={`nav-link ${pathname === '/add' ? 'active' : ''}`}>
                Добавить
              </Link>
              <button type="button" className="btn" onClick={toggleTheme}>
                {dark ? 'Светлая тема' : 'Тёмная тема'}
              </button>
            </nav>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}