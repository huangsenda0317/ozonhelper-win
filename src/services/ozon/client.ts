import { logger } from '@/src/lib/logger';
import { decrypt } from '@/src/lib/crypto';
import { db } from '@/src/lib/db';

const BASE_URL = process.env.OZON_API_BASE_URL || 'https://api-seller.ozon.ru';
const MAX_RETRIES = 3;
const INITIAL_BACKOFF_MS = 1000;

export class OzonApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'OzonApiError';
  }
}

async function getApiKey(storeId: string): Promise<string> {
  const store = await db.store.findUnique({ where: { id: storeId } });
  if (!store) throw new Error(`Store ${storeId} not found`);
  return decrypt(store.apiKeyEncrypted);
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  params?: Record<string, string | number | undefined>;
}

export async function ozonRequest<T>(
  storeId: string,
  clientId: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const apiKey = await getApiKey(storeId);
  const { method = 'GET', body, params } = options;
  const traceId = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const startTime = Date.now();

  let url = `${BASE_URL}${path}`;
  if (params) {
    const searchParams = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined) searchParams.set(k, String(v));
    }
    url += `?${searchParams.toString()}`;
  }

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Client-Id': clientId,
          'Api-Key': apiKey,
          'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const duration = Date.now() - startTime;

      logger.info('Ozon API call', {
        traceId,
        storeId,
        method,
        path,
        status: response.status,
        duration,
        attempt: attempt + 1,
      });

      if (response.status === 429 && attempt < MAX_RETRIES) {
        const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt);
        logger.warn('Ozon API rate limited, retrying', { traceId, backoff, attempt: attempt + 1 });
        await sleep(backoff);
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.text();
        throw new OzonApiError(response.status, `Ozon API error: ${response.status}`, errorBody);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof OzonApiError) throw error;
      if (attempt === MAX_RETRIES) throw error;
      const backoff = INITIAL_BACKOFF_MS * Math.pow(2, attempt);
      logger.warn('Ozon API request failed, retrying', { traceId, error: String(error), backoff, attempt: attempt + 1 });
      await sleep(backoff);
    }
  }

  throw new Error('Unreachable');
}
