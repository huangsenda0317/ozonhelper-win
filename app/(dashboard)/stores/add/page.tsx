'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { NavSub } from '@/src/components/ui/nav-sub';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

export default function AddStorePage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get('name') as string,
      clientId: form.get('clientId') as string,
      apiKey: form.get('apiKey') as string,
    };

    const res = await fetch('/api/stores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.push('/stores');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error?.message || '添加失败，请检查API密钥');
      setLoading(false);
    }
  }

  return (
    <div>
      <NavSub title="添加店铺" />
      <div className="mt-8 max-w-lg">
        <Card>
          <form onSubmit={handleSubmit} className="space-y-5">
            <Input name="name" label="店铺名称" placeholder="例如：我的Ozon店铺" required />
            <Input name="clientId" label="Client ID" placeholder="Ozon API Client-Id" required />
            <Input name="apiKey" label="API Key" type="password" placeholder="Ozon API Key" required />
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <div className="flex gap-3">
              <Button type="submit" disabled={loading}>
                {loading ? '验证中...' : '验证并添加'}
              </Button>
              <Button
                type="button"
                variant="secondary-pill"
                onClick={() => router.back()}
              >
                取消
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
