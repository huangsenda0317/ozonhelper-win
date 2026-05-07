export interface OzonChatMessage {
  id: string;
  chat_id: string;
  direction: string;
  text: string;
  created_at: string;
  user?: {
    id: number;
    name: string;
  };
}

export interface OzonChat {
  chat_id: string;
  chat_type: string;
  status: string;
  last_message?: OzonChatMessage;
  unread_count: number;
  created_at: string;
  updated_at: string;
}

export interface OzonChatListResponse {
  result: {
    chats: OzonChat[];
    total: number;
  };
}

export interface OzonChatMessagesResponse {
  result: {
    messages: OzonChatMessage[];
    total: number;
  };
}
