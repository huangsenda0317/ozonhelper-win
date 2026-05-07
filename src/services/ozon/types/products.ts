export interface OzonProductInfo {
  offer_id: string;
  product_id: number;
  name: string;
  price: string;
  old_price?: string;
  quantity: number;
  status: string;
  images: string[];
  category_id: number;
  created_at: string;
}

export interface OzonProductListResponse {
  result: {
    items: OzonProductInfo[];
    total: number;
    last_id: string;
  };
}

export interface OzonProductCreateRequest {
  offer_id: string;
  name: string;
  price: string;
  old_price?: string;
  quantity: number;
  category_id: number;
  images: { file_name: string }[];
  barcode?: string;
  depth?: number;
  height?: number;
  width?: number;
  weight?: number;
}

export interface OzonProductCreateResponse {
  result: {
    task_id: number;
  };
}
