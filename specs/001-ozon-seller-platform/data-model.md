# Data Model: Ozon跨境卖家运营平台

**Feature**: 001-ozon-seller-platform
**Date**: 2026-05-07

## Entity Relationship Diagram

```
User (1) ──< (N) Store
User (1) ──< (N) ListingTemplate
User (1) ──< (N) WatermarkTemplate
User (1) ──< (N) AiImageTask
User (1) ──< (N) PricingRecord
User (1) ──< (N) PointsRecord

Store (1) ──< (N) Product
Store (1) ──< (N) Order
Store (1) ──< (N) Message
```

## Entities

### User (用户)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| email | String? | unique, indexed | At least one of email/phone required |
| phone | String? | unique, indexed | At least one of email/phone required |
| passwordHash | String | not null | bcrypt hash |
| name | String | not null | Display name |
| pointsBalance | Int | default 0 | Current points |
| createdAt | DateTime | not null, default now | |
| updatedAt | DateTime | not null, auto | |

### Store (店铺)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| name | String | not null | Store display name |
| clientId | String | not null | Ozon Client-Id |
| apiKeyEncrypted | String | not null | AES-256-GCM encrypted |
| status | StoreStatus | not null, default ACTIVE | ACTIVE / EXPIRED / REVOKED |
| lastSyncedAt | DateTime? | | Last successful API call |
| createdAt | DateTime | not null, default now | |
| updatedAt | DateTime | not null, auto | |

**State transitions**:
```
ACTIVE ──(API key expires)──→ EXPIRED
ACTIVE ──(user revokes)─────→ REVOKED
EXPIRED ──(user re-authorizes)──→ ACTIVE
```

### Product (商品)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| storeId | UUID | FK → Store.id, not null | |
| ozonProductId | String? | | Ozon-side product ID after listing |
| offerId | String | not null | Seller's internal SKU |
| title | String | not null | |
| description | String | | |
| price | Decimal | not null | RUB |
| oldPrice | Decimal? | | Original price (for discount display) |
| stock | Int | default 0 | |
| categoryId | String | | Ozon category ID |
| images | String[] | | Array of image URLs |
| status | ProductStatus | not null, default DRAFT | DRAFT / PENDING / ACTIVE / REJECTED / ARCHIVED |
| syncedAt | DateTime? | | Last sync with Ozon |
| createdAt | DateTime | not null, default now | |
| updatedAt | DateTime | not null, auto | |

**State transitions**:
```
DRAFT ──(submit to Ozon)──→ PENDING
PENDING ──(Ozon approves)──→ ACTIVE
PENDING ──(Ozon rejects)───→ REJECTED
ACTIVE ──(seller archives)──→ ARCHIVED
REJECTED ──(edit + resubmit)──→ PENDING
```

### Order (订单)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| storeId | UUID | FK → Store.id, not null | |
| ozonOrderId | String | unique, indexed | Ozon posting number |
| orderNumber | String | not null | Human-readable order number |
| status | OrderStatus | not null | AWAITING_PACKAGING / IN_DELIVERY / DELIVERED / CANCELLED |
| buyerName | String | | |
| buyerAddress | String | | |
| items | Json | not null | Array of {offerId, name, quantity, price} |
| totalAmount | Decimal | not null | RUB |
| logisticsProvider | String? | | |
| trackingNumber | String? | | |
| createdAt | DateTime | not null, default now | Order creation time from Ozon |
| syncedAt | DateTime | not null, default now | Last sync time |
| updatedAt | DateTime | not null, auto | |

### Message (消息)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| storeId | UUID | FK → Store.id, not null | |
| ozonChatId | String | not null | Ozon chat/conversation ID |
| senderName | String | not null | |
| content | String | not null | Latest message content |
| direction | Direction | not null | INCOMING / OUTGOING |
| isRead | Boolean | default false | |
| readAt | DateTime? | | |
| ozonCreatedAt | DateTime | not null | Original message time from Ozon |
| syncedAt | DateTime | not null, default now | |
| createdAt | DateTime | not null, default now | |

### ListingTemplate (上架模板)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| name | String | not null | Template name |
| categoryId | String | | Ozon category |
| brand | String? | | |
| logisticsProvider | String? | | |
| descriptionTemplate | String? | | Template with placeholders |
| priceMultiplier | Float? | | Auto-price markup from source |
| createdAt | DateTime | not null, default now | |
| updatedAt | DateTime | not null, auto | |

### WatermarkTemplate (水印模板)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| name | String | not null | |
| imageUrl | String | not null | Watermark image |
| position | WatermarkPosition | not null | TOP_LEFT / TOP_RIGHT / CENTER / BOTTOM_LEFT / BOTTOM_RIGHT / TILE |
| opacity | Float | default 0.5 | 0.0 – 1.0 |
| scale | Float | default 0.3 | Relative to image size |
| createdAt | DateTime | not null, default now | |
| updatedAt | DateTime | not null, auto | |

### AiImageTask (AI改图任务)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| originalImageUrl | String | not null | |
| resultImageUrl | String? | | Null until processing complete |
| taskType | AiTaskType | not null | REMOVE_BG / TRANSLATE_TEXT / ENHANCE |
| status | AiTaskStatus | not null, default PENDING | PENDING / PROCESSING / DONE / FAILED |
| errorMessage | String? | | Failure reason |
| costPoints | Int | default 0 | Points consumed |
| createdAt | DateTime | not null, default now | |
| completedAt | DateTime? | | |

**State transitions**:
```
PENDING ──(worker picks up)──→ PROCESSING
PROCESSING ──(success)───────→ DONE
PROCESSING ──(error)─────────→ FAILED
```

### PricingRecord (定价记录)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| productName | String | not null | Reference only |
| purchaseCostCny | Decimal | not null | Purchase cost in CNY |
| weightKg | Float | not null | |
| logisticsCostRub | Decimal | not null | Calculated logistics |
| exchangeRate | Decimal | not null | CNY→RUB rate used |
| commissionRate | Decimal | not null | Ozon commission % |
| targetMargin | Decimal | not null | Target profit margin % |
| suggestedPriceRub | Decimal | not null | Calculated result |
| actualProfitRub | Decimal | not null | Estimated profit |
| createdAt | DateTime | not null, default now | |

### PointsRecord (积分记录)

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| id | UUID | PK, default uuid | |
| userId | UUID | FK → User.id, not null | |
| type | PointsType | not null | EARN / SPEND |
| amount | Int | not null | Positive integer |
| balanceAfter | Int | not null | Balance after transaction |
| source | String | not null | Description (e.g., "AI改图消费", "充值") |
| referenceId | UUID? | | Link to related entity (e.g., AiImageTask.id) |
| createdAt | DateTime | not null, default now | |

## Enums

```prisma
enum StoreStatus       { ACTIVE EXPIRED REVOKED }
enum ProductStatus     { DRAFT PENDING ACTIVE REJECTED ARCHIVED }
enum OrderStatus       { AWAITING_PACKAGING IN_DELIVERY DELIVERED CANCELLED }
enum Direction         { INCOMING OUTGOING }
enum WatermarkPosition { TOP_LEFT TOP_RIGHT CENTER BOTTOM_LEFT BOTTOM_RIGHT TILE }
enum AiTaskType        { REMOVE_BG TRANSLATE_TEXT ENHANCE }
enum AiTaskStatus      { PENDING PROCESSING DONE FAILED }
enum PointsType        { EARN SPEND }
```

## Indexes

- `User`: email, phone (unique)
- `Store`: userId, status
- `Product`: storeId, status, ozonProductId (unique)
- `Order`: storeId, ozonOrderId (unique), status, createdAt
- `Message`: storeId, ozonChatId, isRead, createdAt
- `AiImageTask`: userId, status, createdAt
- `PointsRecord`: userId, createdAt
