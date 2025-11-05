import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mobile Banking Survey',
  description: 'Participate in the mobile banking app survey',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="container">
          <h1 className="title">Mobile Banking Survey</h1>
        </header>
        <main className="container">{children}</main>
        <footer className="footer container">? {new Date().getFullYear()} Survey</footer>
      </body>
    </html>
  );
}
