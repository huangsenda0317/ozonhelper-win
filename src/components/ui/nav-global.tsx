import Link from 'next/link';
import { getCurrentUser } from '@/src/lib/auth';
import { signOut } from '../../../auth';

export async function NavGlobal() {
  const user = await getCurrentUser();

  return (
    <nav className="bg-surface-black text-body-on-dark h-11 flex items-center px-4 text-xs tracking-tight">
      <div className="max-w-[1440px] mx-auto w-full flex items-center justify-between">
        <Link href="/" className="font-display text-sm font-semibold">
          OzonHelper
        </Link>
        <div className="flex items-center gap-5">
          {user ? (
            <>
              <span className="text-body-muted">{user.name}</span>
              <form
                action={async () => {
                  'use server';
                  await signOut({ redirectTo: '/login' });
                }}
              >
                <button type="submit" className="text-primary-on-dark hover:text-primary transition-colors">
                  退出
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="text-primary-on-dark hover:text-primary transition-colors">
              登录
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
