# API Contracts: Ozon跨境卖家运营平台

**Feature**: 001-ozon-seller-platform
**Base URL**: `/api`

All endpoints require authentication (Bearer JWT via NextAuth.js session cookie) unless marked `[Public]`.

## Auth — `/api/auth`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| POST | `/api/auth/register` | [Public] Register | `{ email?, phone, password, name }` | `{ user: { id, name, email, phone } }` |
| POST | `/api/auth/login` | [Public] Login | `{ email?, phone, password }` | `{ user: { id, name, email, phone } }` |
| POST | `/api/auth/logout` | Logout | — | `{ ok: true }` |
| GET | `/api/auth/session` | Get current session | — | `{ user: { id, name, email, phone } }` |

**Validation**: Password min 8 chars, email or phone required (at least one).

## Stores — `/api/stores`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/stores` | List user's stores | — | `{ stores: Store[] }` |
| POST | `/api/stores` | Add store (authorize) | `{ name, clientId, apiKey }` | `{ store: Store }` |
| GET | `/api/stores/[id]` | Get store detail | — | `{ store: Store }` |
| DELETE | `/api/stores/[id]` | Remove store | — | `{ ok: true }` |
| POST | `/api/stores/[id]/reauthorize` | Re-authorize | `{ clientId, apiKey }` | `{ store: Store }` |
| GET | `/api/stores/[id]/status` | Check Ozon connection | — | `{ connected: boolean, lastSyncedAt }` |

**Store shape**:
```json
{
  "id": "uuid",
  "name": "我的Ozon店铺",
  "clientId": "12345",
  "status": "ACTIVE",
  "lastSyncedAt": "2026-05-07T10:00:00Z",
  "createdAt": "2026-05-01T00:00:00Z"
}
```

## Products — `/api/products`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/products` | List online products | `?storeId=&status=&page=&limit=` | `{ products: Product[], total, page }` |
| GET | `/api/products/[id]` | Get product detail | — | `{ product: Product }` |
| POST | `/api/products` | Create & submit to Ozon | `ProductCreate` (see below) | `{ product: Product }` |
| PUT | `/api/products/[id]` | Update product | `ProductUpdate` | `{ product: Product }` |
| POST | `/api/products/[id]/archive` | Archive product | — | `{ product: Product }` |
| POST | `/api/products/batch` | Batch submit | `{ products: ProductCreate[] }` | `{ results: { idx, ok, error? }[] }` |

**ProductCreate**:
```json
{
  "storeId": "uuid",
  "offerId": "SKU-001",
  "title": "商品标题",
  "description": "商品描述",
  "price": 1999.00,
  "oldPrice": 2999.00,
  "stock": 100,
  "categoryId": "17028912",
  "images": ["https://..."],
  "templateId": "uuid?",
  "watermarkTemplateId": "uuid?"
}
```

## Orders — `/api/orders`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/orders` | List orders | `?storeId=&status=&page=&limit=&from=&to=` | `{ orders: Order[], total, page }` |
| GET | `/api/orders/[id]` | Order detail | — | `{ order: Order }` |
| POST | `/api/orders/sync` | Force sync from Ozon | `{ storeId }` | `{ synced: number }` |

## Messages — `/api/messages`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/messages` | List messages | `?storeId=&isRead=&page=&limit=` | `{ messages: Message[], total, page, unreadCount }` |
| GET | `/api/messages/[id]` | Conversation history | — | `{ messages: Message[] }` |
| POST | `/api/messages/[id]/reply` | Reply to message | `{ content }` | `{ message: Message }` |
| PUT | `/api/messages/[id]/read` | Mark as read | — | `{ ok: true }` |
| POST | `/api/messages/sync` | Force sync | `{ storeId }` | `{ synced: number }` |

## Analysis — `/api/analysis`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/analysis/keyword/blue-ocean` | Blue ocean analysis | `?keyword=&categoryId=` | `{ result: BlueOceanResult }` |
| GET | `/api/analysis/keyword/trending` | Trending keywords | `?categoryId=` | `{ keywords: TrendingKeyword[] }` |
| GET | `/api/analysis/hot-products` | Hot selling products | `?categoryId=&page=&limit=` | `{ products: HotProduct[] }` |

**BlueOceanResult**:
```json
{
  "keyword": "蓝牙耳机",
  "searchVolume": 12500,
  "competitionScore": 0.34,
  "blueOceanIndex": 0.78,
  "relatedKeywords": ["无线耳机", "TWS耳机", "运动耳机"],
  "trend": [{"month": "2026-01", "volume": 10000}, ...]
}
```

## Pricing — `/api/pricing`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| POST | `/api/pricing/calculate` | Calculate price | `PricingInput` | `PricingResult` |
| GET | `/api/pricing/history` | Calculation history | `?page=&limit=` | `{ records: PricingRecord[], total }` |
| GET | `/api/pricing/exchange-rate` | Current exchange rate | — | `{ rate, source, updatedAt }` |

**PricingInput**:
```json
{
  "purchaseCostCny": 50.00,
  "weightKg": 0.3,
  "categoryId": "17028912",
  "targetMargin": 0.25,
  "storeId": "uuid?"
}
```

**PricingResult**:
```json
{
  "purchaseCostCny": 50.00,
  "exchangeRate": 12.5,
  "costRub": 625.00,
  "logisticsCostRub": 350.00,
  "commissionRub": 150.00,
  "totalCostRub": 1125.00,
  "suggestedPriceRub": 1500.00,
  "profitRub": 375.00,
  "profitMargin": 0.25,
  "breakdown": {
    "commissionRate": 0.10,
    "logisticsProvider": "Ozon FBO"
  }
}
```

## AI Image — `/api/ai-image`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/ai-image/tasks` | List tasks | `?page=&limit=` | `{ tasks: AiImageTask[], total }` |
| POST | `/api/ai-image/tasks` | Create task | multipart: `{ image, taskType }` | `{ task: AiImageTask }` |
| GET | `/api/ai-image/tasks/[id]` | Get task status | — | `{ task: AiImageTask }` |
| GET | `/api/ai-image/tasks/[id]/result` | Download result | — | Image binary |

## Templates — `/api/templates`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/templates/listing` | List listing templates | — | `{ templates: ListingTemplate[] }` |
| POST | `/api/templates/listing` | Create template | `ListingTemplateCreate` | `{ template: ListingTemplate }` |
| PUT | `/api/templates/listing/[id]` | Update template | `ListingTemplateUpdate` | `{ template: ListingTemplate }` |
| DELETE | `/api/templates/listing/[id]` | Delete template | — | `{ ok: true }` |
| GET | `/api/templates/watermark` | List watermark templates | — | `{ templates: WatermarkTemplate[] }` |
| POST | `/api/templates/watermark` | Create watermark template | multipart: `{ name, image, position, opacity, scale }` | `{ template: WatermarkTemplate }` |
| DELETE | `/api/templates/watermark/[id]` | Delete watermark template | — | `{ ok: true }` |

## Points — `/api/points`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/points/balance` | Get balance | — | `{ balance, records: PointsRecord[] }` |
| POST | `/api/points/redeem` | Redeem points | `{ amount, service }` | `{ record: PointsRecord, newBalance }` |

## China Pavilion — `/api/sourcing`

| Method | Path | Description | Request | Response |
|--------|------|-------------|---------|----------|
| GET | `/api/sourcing/china` | China pavilion products | `?category=&page=&limit=&keyword=` | `{ products: ChinaProduct[], total, page }` |
| GET | `/api/sourcing/china/[id]` | Product detail | — | `{ product: ChinaProduct }` |

**Error Response** (all endpoints):
```json
{
  "error": {
    "code": "OZON_API_ERROR",
    "message": "Ozon API returned an error: invalid API key",
    "details": {},
    "traceId": "abc-123"
  }
}
```

Error codes: `VALIDATION_ERROR`, `UNAUTHORIZED`, `STORE_NOT_FOUND`, `OZON_API_ERROR`, `OZON_RATE_LIMITED`, `AI_PROCESSING_FAILED`, `INSUFFICIENT_POINTS`, `INTERNAL_ERROR`
