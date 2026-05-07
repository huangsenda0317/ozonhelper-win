export interface OzonOrderItem {
  offer_id: string;
  name: string;
  quantity: number;
  price: string;
}

export interface OzonPosting {
  posting_number: string;
  order_number: string;
  status: string;
  in_process_at: string;
  shipped_at?: string;
  delivered_at?: string;
  cancellation?: { cancel_reason: string };
  products: OzonOrderItem[];
  analytics_data?: {
    region: string;
    city: string;
    delivery_type: string;
    warehouse_name: string;
  };
}

export interface OzonPostingListResponse {
  result: {
    postings: OzonPosting[];
    total: number;
  };
}
