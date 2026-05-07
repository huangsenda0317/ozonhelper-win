import { ozonRequest } from './client';
import { OzonStoreInfo } from './types/auth';

export async function verifyApiKey(
  storeId: string,
  clientId: string,
): Promise<OzonStoreInfo> {
  // Use the warehouse list endpoint to verify credentials
  const data = await ozonRequest<{ result: OzonStoreInfo[] }>(
    storeId,
    clientId,
    '/v1/warehouse/list',
  );
  if (!data.result?.[0]) {
    throw new Error('无法获取店铺信息');
  }
  return data.result[0];
}

export async function getStoreInfo(
  storeId: string,
  clientId: string,
): Promise<OzonStoreInfo> {
  const data = await ozonRequest<{ result: OzonStoreInfo[] }>(
    storeId,
    clientId,
    '/v1/warehouse/list',
  );
  if (!data.result?.[0]) {
    throw new Error('无法获取店铺信息');
  }
  return data.result[0];
}
