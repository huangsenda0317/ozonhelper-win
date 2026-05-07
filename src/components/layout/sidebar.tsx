'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface NavItem {
  label: string;
  href: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { label: '店铺管理', href: '/stores' },
  { label: '中国馆', href: '/sourcing/china' },
  { label: '热销商品', href: '/sourcing/hot' },
  { label: '关键词蓝海', href: '/analysis/blue-ocean' },
  { label: '热搜关键词', href: '/analysis/trending' },
  { label: '在线商品', href: '/listing' },
  { label: '商品上架', href: '/listing/create' },
  { label: '上架模板', href: '/listing/templates' },
  { label: '水印模板', href: '/listing/watermark' },
  { label: 'AI改图', href: '/ai-image' },
  { label: '定价精灵', href: '/pricing' },
  { label: '订单管理', href: '/orders' },
  { label: '消息管理', href: '/messages' },
  { label: '积分消费', href: '/points' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const menuContent = (
    <ul className="space-y-0.5">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className={`flex items-center justify-between px-4 py-2.5 rounded-md text-sm transition-colors ${
                isActive
                  ? 'bg-surface-pearl text-primary font-semibold'
                  : 'text-ink-muted-80 hover:bg-canvas-parchment'
              }`}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                  {item.badge}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className="lg:hidden fixed top-[52px] left-4 z-20 w-11 h-11 flex items-center justify-center bg-surface-black text-white rounded-full"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        <svg width="18" height="18" viewBox="0 0 18 18">
          {open ? (
            <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="2" />
          ) : (
            <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="2" />
          )}
        </svg>
      </button>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-10">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative w-64 h-full bg-canvas pt-16 px-4 overflow-y-auto">{menuContent}</aside>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-56 shrink-0 pt-8 px-3 border-r border-divider-soft min-h-screen">
        {menuContent}
      </aside>
    </>
  );
}
