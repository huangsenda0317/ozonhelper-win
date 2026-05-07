'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = new FormData(e.currentTarget);
    const body = {
      email: (form.get('email') as string) || undefined,
      phone: (form.get('phone') as string) || undefined,
      password: form.get('password') as string,
      name: form.get('name') as string,
    };

    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error?.message || '注册失败');
      setLoading(false);
    } else {
      router.push('/login?registered=true');
    }
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-display text-[34px] font-semibold tracking-[-0.374px]">注册 OzonHelper</h1>
        <p className="mt-2 text-ink-muted-80">创建您的卖家运营账号</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input name="name" label="姓名" placeholder="请输入姓名" required />
        <Input name="email" type="email" label="邮箱" placeholder="请输入邮箱" />
        <Input name="phone" type="tel" label="手机号" placeholder="请输入手机号" />
        <Input name="password" type="password" label="密码（至少8位）" placeholder="请输入密码" required minLength={8} />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <Button type="submit" disabled={loading} className="w-full">
          {loading ? '注册中...' : '注册'}
        </Button>
      </form>

      <p className="text-center text-sm text-ink-muted-48">
        已有账号？{' '}
        <Link href="/login" className="text-primary hover:underline">
          去登录
        </Link>
      </p>
    </div>
  );
}
