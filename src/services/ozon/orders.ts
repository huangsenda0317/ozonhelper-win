import { ozonRequest } from './client';
import { OzonPostingListResponse } from './types/orders';

export async function listOrders(
  storeId: string,
  clientId: string,
  params?: { status?: string; limit?: number; offset?: number; since?: string; to?: string },
) {
  const body: Record<string, unknown> = {
    dir: 'desc',
    limit: params?.limit || 50,
    offset: params?.offset || 0,
  };
  if (params?.status && params.status !== 'ALL') {
    body.filter = { status: params.status };
  }
  if (params?.since) body.since = params.since;
  if (params?.to) body.to = params.to;

  return ozonRequest<OzonPostingListResponse>(storeId, clientId, '/v3/posting/fbs/list', {
    method: 'POST',
    body,
  });
}

export async function getOrder(
  storeId: string,
  clientId: string,
  postingNumber: string,
) {
  return ozonRequest<{ result: unknown }>(storeId, clientId, '/v3/posting/fbs/get', {
    method: 'POST',
    body: { posting_number: postingNumber },
  });
}
