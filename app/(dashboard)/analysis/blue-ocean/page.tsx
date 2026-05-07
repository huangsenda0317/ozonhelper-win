'use client';

import { useState } from 'react';
import { NavSub } from '@/src/components/ui/nav-sub';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';
import { Skeleton } from '@/src/components/ui/skeleton';

export default function BlueOceanPage() {
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);

  async function analyze() {
    if (!keyword.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/analysis/keyword/blue-ocean?keyword=${encodeURIComponent(keyword)}`);
    const data = await res.json();
    setResult(data.result);
    setLoading(false);
  }

  return (
    <div>
      <NavSub title="关键词蓝海分析" links={[{ label: '热搜关键词', href: '/analysis/trending' }]} />
      <div className="mt-8 max-w-2xl space-y-6">
        <div className="flex gap-3">
          <Input
            placeholder="输入关键词（如：蓝牙耳机）"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && analyze()}
            className="flex-1"
          />
          <Button onClick={analyze} disabled={loading}>
            {loading ? '分析中...' : '分析'}
          </Button>
        </div>

        {loading && <Skeleton className="h-64 w-full" />}

        {result && (
          <Card>
            <h3 className="font-display text-[28px] font-semibold">{result.keyword as string}</h3>
            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="text-center p-4 bg-canvas-parchment rounded-lg">
                <p className="text-3xl font-display font-semibold text-primary">{result.searchVolume as number}</p>
                <p className="text-xs text-ink-muted-48 mt-1">月搜索量</p>
              </div>
              <div className="text-center p-4 bg-canvas-parchment rounded-lg">
                <p className="text-3xl font-display font-semibold">{(result.competitionScore as number * 100).toFixed(0)}%</p>
                <p className="text-xs text-ink-muted-48 mt-1">竞争度</p>
              </div>
              <div className="text-center p-4 bg-canvas-parchment rounded-lg">
                <p className="text-3xl font-display font-semibold text-green-600">{(result.blueOceanIndex as number).toFixed(1)}</p>
                <p className="text-xs text-ink-muted-48 mt-1">蓝海指数</p>
              </div>
            </div>
            {(result.relatedKeywords as string[])?.length > 0 && (
              <div className="mt-6">
                <p className="text-sm text-ink-muted-48 mb-2">相关推荐词</p>
                <div className="flex flex-wrap gap-2">
                  {(result.relatedKeywords as string[]).map((kw) => (
                    <button
                      key={kw}
                      onClick={() => setKeyword(kw)}
                      className="rounded-pill px-4 py-1.5 bg-canvas-parchment text-sm hover:bg-primary hover:text-white transition-colors"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
