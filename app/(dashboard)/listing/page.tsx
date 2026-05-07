import Link from 'next/link';
import { NavSub } from '@/src/components/ui/nav-sub';
import { Card } from '@/src/components/ui/card';
import { Badge } from '@/src/components/ui/badge';
import { Button } from '@/src/components/ui/button';

export default async function ListingPage() {
  return (
    <div>
      <NavSub
        title="在线商品"
        links={[
          { label: '上架模板', href: '/listing/templates' },
          { label: '水印模板', href: '/listing/watermark' },
        ]}
        cta={{ label: '上架商品', href: '/listing/create' }}
      />
      <div className="mt-8">
        <Card>
          <div className="text-center py-16">
            <p className="text-ink-muted-48 text-lg">暂无在线商品</p>
            <p className="text-ink-muted-48 text-sm mt-2 mb-6">添加Ozon店铺后开始上架商品</p>
            <Link href="/listing/create">
              <Button>上架商品</Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
