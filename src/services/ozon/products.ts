import { ozonRequest } from './client';
import { OzonProductListResponse } from './types/products';

export async function listProducts(
  storeId: string,
  clientId: string,
  params?: { limit?: number; lastId?: string },
) {
  return ozonRequest<OzonProductListResponse>(storeId, clientId, '/v2/product/list', {
    method: 'POST',
    body: {
      limit: params?.limit || 100,
      last_id: params?.lastId || '',
    },
  });
}

export async function getProductInfo(
  storeId: string,
  clientId: string,
  offerId: string,
) {
  return ozonRequest<{ result: unknown }>(storeId, clientId, '/v2/product/info', {
    method: 'POST',
    body: { offer_id: offerId },
  });
}

export async function createProduct(
  storeId: string,
  clientId: string,
  product: Record<string, unknown>,
) {
  return ozonRequest<{ result: { task_id: number } }>(storeId, clientId, '/v2/product/import', {
    method: 'POST',
    body: { items: [product] },
  });
}

export async function archiveProduct(
  storeId: string,
  clientId: string,
  productId: number,
) {
  return ozonRequest<{ result: boolean }>(storeId, clientId, '/v2/product/archive', {
    method: 'POST',
    body: { product_id: [productId] },
  });
}
