import { NavSub } from '@/src/components/ui/nav-sub';
import { Card } from '@/src/components/ui/card';

export default async function OrdersPage() {
  return (
    <div>
      <NavSub title="订单管理" />
      <div className="mt-8">
        <Card>
          <div className="text-center py-16">
            <p className="text-ink-muted-48 text-lg">暂无订单数据</p>
            <p className="text-ink-muted-48 text-sm mt-2">授权店铺后订单将自动同步至此</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
