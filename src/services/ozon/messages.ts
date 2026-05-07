import { ozonRequest } from './client';
import { OzonChatListResponse, OzonChatMessagesResponse } from './types/messages';

export async function listChats(
  storeId: string,
  clientId: string,
  params?: { limit?: number; offset?: number; unreadOnly?: boolean },
) {
  return ozonRequest<OzonChatListResponse>(storeId, clientId, '/v1/chat/list', {
    method: 'POST',
    body: {
      limit: params?.limit || 50,
      offset: params?.offset || 0,
      unread_only: params?.unreadOnly || false,
    },
  });
}

export async function getChatMessages(
  storeId: string,
  clientId: string,
  chatId: string,
  params?: { limit?: number; offset?: number },
) {
  return ozonRequest<OzonChatMessagesResponse>(storeId, clientId, '/v1/chat/message/list', {
    method: 'POST',
    body: {
      chat_id: chatId,
      limit: params?.limit || 100,
      offset: params?.offset || 0,
    },
  });
}

export async function sendMessage(
  storeId: string,
  clientId: string,
  chatId: string,
  text: string,
) {
  return ozonRequest<{ result: unknown }>(storeId, clientId, '/v1/chat/message/send', {
    method: 'POST',
    body: { chat_id: chatId, text },
  });
}
