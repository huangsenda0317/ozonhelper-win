export interface OzonStoreInfo {
  id: number;
  name: string;
  status: string;
  // Additional fields from Ozon API response
}

export interface OzonApiErrorResponse {
  code: string;
  message: string;
  details?: unknown;
}
