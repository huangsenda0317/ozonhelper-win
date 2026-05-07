import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OzonHelper - Ozon跨境卖家运营平台',
  description: '一站式Ozon跨境电商运营工具',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-canvas text-ink font-body antialiased">{children}</body>
    </html>
  );
}
