import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const outfit = Outfit({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Multi-Shop Ordering System | Production V2",
  description: "Centralized management for multiple shops and orders",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={outfit.className}>
        <div className="min-h-screen flex flex-col">
          <header className="sticky top-0 z-50 glass border-b border-border px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-accent to-accent-2 flex items-center justify-center text-xl shadow-lg shadow-accent/20">
                📦
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">System Brain</h1>
                <p className="text-[10px] text-muted uppercase font-bold tracking-widest">Production V2</p>
              </div>
            </div>
            
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/admin" className="text-sm font-medium text-muted hover:text-accent transition-colors">Admin Dashboard</Link>
              <Link href="/shop" className="text-sm font-medium text-muted hover:text-accent transition-colors">Shop Panel</Link>
              <Link href="/order" className="text-sm font-medium text-muted hover:text-accent transition-colors">Customer Portal</Link>
              <Link href="/process-map" className="text-sm font-medium text-muted hover:text-accent transition-colors">System Flow</Link>
            </nav>
            
            <div className="flex items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-success/10 border border-success/20 text-success text-[10px] font-bold uppercase tracking-wider animate-pulse">
                Live
              </div>
              <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-xs">
                AD
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 lg:p-10 max-w-7xl mx-auto w-full">
            {children}
          </main>

          <footer className="p-8 border-t border-border text-center text-muted text-xs">
            © 2026 Centralized Multi-Shop Ordering System · Production SaaS V2
          </footer>
        </div>
      </body>
    </html>
  );
}
