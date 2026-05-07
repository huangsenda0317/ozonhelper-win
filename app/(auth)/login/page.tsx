'use client';

import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'email' | 'phone'>('email');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = new FormData(e.currentTarget);
    const result = await signIn('credentials', {
      email: mode === 'email' ? (form.get('email') as string) : undefined,
      phone: mode === 'phone' ? (form.get('phone') as string) : undefined,
      password: form.get('password') as string,
      redirect: false,
    });

    if (result?.error) {
      setError('登录失败，请检查账号密码');
      setLoading(false);
    } else {
      router.push('/stores');
      router.refresh();
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-display text-[34px] font-semibold tracking-[-0.374px]">登录 OzonHelper</h1>
        <p className="mt-2 text-ink-muted-80">Ozon跨境电商卖家运营平台</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex gap-2 mb-4">
          <button type="button" onClick={() => setMode('email')} className={`flex-1 py-2 text-sm rounded-pill transition-colors ${mode === 'email' ? 'bg-primary text-white' : 'bg-canvas-parchment text-ink-muted-80'}`}>
            邮箱登录
          </button>
          <button type="button" onClick={() => setMode('phone')} className={`flex-1 py-2 text-sm rounded-pill transition-colors ${mode === 'phone' ? 'bg-primary text-white' : 'bg-canvas-parchment text-ink-muted-80'}`}>
            手机登录
          </button>
        </div>

        {mode === 'email' ? (
          <Input name="email" type="email" label="邮箱" placeholder="请输入邮箱" required />
        ) : (
          <Input name="phone" type="tel" label="手机号" placeholder="请输入手机号" required />
        )}
        <Input name="password" type="password" label="密码" placeholder="请输入密码" required />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? '登录中...' : '登录'}
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted-48">
        还没有账号？{' '}
        <Link href="/register" className="text-primary hover:underline">
          立即注册
        </Link>
      </p>
    </div>
  );
}
