import Link from 'next/link';
import { db } from '@/src/lib/db';
import { getCurrentUser } from '@/src/lib/auth';
import { NavSub } from '@/src/components/ui/nav-sub';
import { Card } from '@/src/components/ui/card';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';

export default async function StoresPage() {
  const user = await getCurrentUser();
  if (!user?.id) return null;

  const stores = await db.store.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
  });

  const statusVariant: Record<string, 'success' | 'danger' | 'warning'> = {
    ACTIVE: 'success',
    EXPIRED: 'warning',
    REVOKED: 'danger',
  };

  const statusLabel: Record<string, string> = {
    ACTIVE: '已授权',
    EXPIRED: '已过期',
    REVOKED: '已撤销',
  };

  return (
    <div>
      <NavSub
        title="店铺管理"
        cta={{ label: '添加店铺', href: '/stores/add' }}
      />

      <div className="mt-8 space-y-4">
        {stores.length === 0 ? (
          <Card>
            <div className="text-center py-16">
              <p className="text-ink-muted-48 text-lg">暂无已授权店铺</p>
              <p className="text-ink-muted-48 text-sm mt-2 mb-6">添加Ozon店铺API Key开始使用</p>
              <Link href="/stores/add">
                <Button>添加店铺</Button>
              </Link>
            </div>
          </Card>
        ) : (
          stores.map((store) => (
            <Card key={store.id}>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-[21px] font-semibold">{store.name}</h3>
                  <p className="text-ink-muted-48 text-sm mt-1">
                    Client ID: {store.clientId} · 添加于 {store.createdAt.toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={statusVariant[store.status] || 'default'}>
                    {statusLabel[store.status] || store.status}
                  </Badge>
                  {store.lastSyncedAt && (
                    <span className="text-xs text-ink-muted-48">
                      最后同步: {store.lastSyncedAt.toLocaleString('zh-CN')}
                    </span>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
