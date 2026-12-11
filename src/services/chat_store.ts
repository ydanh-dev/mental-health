import type { AIChatMessage } from './ai_chat';
import { getSupabaseClient } from './supabase';

export type ChatConversation = {
  id: string;
  messages: AIChatMessage[];
  title: string;
  updatedAt: number;
};

type ConversationRow = { id: string; title: string | null; updated_at: string };
type MessageRow = { content: string; conversation_id: string; id: string; role: 'assistant' | 'user' };

const UNTITLED = 'Đoạn chat mới';

export function makeTitle(firstUserMessage: string) {
  const text = firstUserMessage.replace(/\s+/g, ' ').trim();

  if (!text) {
    return UNTITLED;
  }

  if (text.length <= 42) {
    return text;
  }

  const sliced = text.slice(0, 42);
  const lastSpace = sliced.lastIndexOf(' ');
  const clean = lastSpace >= 16 ? sliced.slice(0, lastSpace) : sliced;

  return `${clean.trim()}…`;
}

async function requireUserId(expected: string) {
  const { data, error } = await getSupabaseClient().auth.getSession();
  const id = data.session?.user?.id;

  if (error || !id || id !== expected) {
    throw new Error('Phiên đăng nhập không khớp. Hãy đăng nhập lại rồi thử tiếp.');
  }
}

export async function createConversation(userId: string, title: string): Promise<ChatConversation> {
  await requireUserId(userId);
  const { data, error } = await getSupabaseClient()
    .from('ai_chat_conversations')
    .insert({ title, user_id: userId })
    .select('id, title, updated_at')
    .single<ConversationRow>();

  if (error) {
    throw new Error(`Không tạo được đoạn chat: ${error.message}`);
  }

  return { id: data.id, messages: [], title: data.title || UNTITLED, updatedAt: Date.parse(data.updated_at) };
}

export async function insertMessage(input: {
  content: string;
  conversationId: string;
  role: AIChatMessage['role'];
  userId: string;
}): Promise<AIChatMessage> {
  await requireUserId(input.userId);
  const { data, error } = await getSupabaseClient()
    .from('ai_chat_messages')
    .insert({
      content: input.content,
      conversation_id: input.conversationId,
      role: input.role,
      user_id: input.userId,
    })
    .select('id, conversation_id, role, content')
    .single<MessageRow>();

  if (error) {
    throw new Error(`Không lưu được tin nhắn: ${error.message}`);
  }

  return { content: data.content, id: data.id, role: data.role };
}

export async function updateConversationTitle(conversationId: string, title: string) {
  const { error } = await getSupabaseClient()
    .from('ai_chat_conversations')
    .update({ title, updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  if (error) {
    throw new Error(`Không cập nhật được đoạn chat: ${error.message}`);
  }
}

export async function deleteConversation(conversationId: string) {
  const { error } = await getSupabaseClient().from('ai_chat_conversations').delete().eq('id', conversationId);

  if (error) {
    throw new Error(`Không xoá được đoạn chat: ${error.message}`);
  }
}

export async function loadConversations(userId: string): Promise<ChatConversation[]> {
  const client = getSupabaseClient();
  const { data: rows, error } = await client
    .from('ai_chat_conversations')
    .select('id, title, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) {
    throw new Error(`Không đọc được đoạn chat: ${error.message}`);
  }

  if (!rows || rows.length === 0) {
    return [];
  }

  const { data: messageRows, error: messageError } = await client
    .from('ai_chat_messages')
    .select('id, conversation_id, role, content')
    .in('conversation_id', rows.map((row) => row.id))
    .order('created_at', { ascending: true });

  if (messageError) {
    throw new Error(`Không đọc được tin nhắn: ${messageError.message}`);
  }

  const byConversation = new Map<string, AIChatMessage[]>();

  for (const row of (messageRows ?? []) as MessageRow[]) {
    const list = byConversation.get(row.conversation_id) ?? [];
    list.push({ content: row.content, id: row.id, role: row.role });
    byConversation.set(row.conversation_id, list);
  }

  return rows.map((row: ConversationRow) => ({
    id: row.id,
    messages: byConversation.get(row.id) ?? [],
    title: row.title || UNTITLED,
    updatedAt: Date.parse(row.updated_at),
  }));
}
