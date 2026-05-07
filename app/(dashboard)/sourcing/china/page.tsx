import { NavSub } from '@/src/components/ui/nav-sub';
import { Card, CardGrid } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';

export default async function ChinaSourcingPage() {
  return (
    <div>
      <NavSub title="中国馆" links={[{ label: '热销商品', href: '/sourcing/hot' }]} />
      <div className="mt-8 space-y-6">
        <div className="flex gap-4">
          <Input placeholder="搜索商品..." className="max-w-sm" />
          <select className="rounded-pill px-4 py-3 border border-hairline bg-canvas text-ink text-sm">
            <option value="">全部分类</option>
            <option>电子产品</option>
            <option>服装鞋包</option>
            <option>家居用品</option>
            <option>美妆个护</option>
          </select>
        </div>
        <CardGrid>
          {Array.from({ length: 8 }).map((_, i) => (
            <Card key={i}>
              <div className="h-48 bg-canvas-parchment rounded-sm mb-4 flex items-center justify-center text-ink-muted-48 text-sm">
                商品图片
              </div>
              <h3 className="font-display text-[17px] font-semibold">中国馆商品 {i + 1}</h3>
              <p className="text-sm text-ink-muted-48 mt-1">供应商示例</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-ink font-semibold">¥50 - ¥200</span>
                <span className="text-xs text-primary">上架到Ozon →</span>
              </div>
            </Card>
          ))}
        </CardGrid>
      </div>
    </div>
  );
}
