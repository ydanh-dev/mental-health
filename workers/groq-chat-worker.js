// Proxy chat: giữ key Groq ở server, chỉ nhận request từ người dùng Supabase đã đăng nhập.
const MAX_TOKENS = 600;
const LOCAL_MAX_TOKENS = 320;
const LOCAL_TIMEOUT_MS = 22000;
// Giới hạn rộng để không chặn người đang cần nói chuyện; chỉ nhằm tránh lạm dụng và chi phí vượt tầm.
const DAILY_LIMIT = 100;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Not found', { status: 404 });
    }

    const authorization = request.headers.get('Authorization') ?? '';
    const whoami = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: env.SUPABASE_ANON_KEY },
    });

    if (!whoami.ok) {
      return new Response('Unauthorized', { status: 401 });
    }

    if (await isOverDailyLimit(env, authorization)) {
      return Response.json({ error: 'daily_limit' }, { status: 429 });
    }

    const body = await request.json();
    const maxTokens = Math.min(body.max_tokens ?? 512, MAX_TOKENS);
    const { reasoning_effort: _ignored, ...restBody } = body;
    let upstream = null;

    if (env.LOCAL_AI_URL) {
      const localEndpoint = env.LOCAL_AI_URL.endsWith('/chat/completions')
        ? env.LOCAL_AI_URL
        : `${env.LOCAL_AI_URL.replace(/\/$/, '')}/v1/chat/completions`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), LOCAL_TIMEOUT_MS);

      try {
        const localResponse = await fetch(localEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Pinggy-No-Screen': 'true',
            'ngrok-skip-browser-warning': 'true',
          },
          body: JSON.stringify({
            ...restBody,
            messages: normalizeForGemma(body.messages),
            model: env.LOCAL_AI_MODEL || 'solen-gemma3-12b-mlx',
            max_tokens: Math.min(maxTokens, LOCAL_MAX_TOKENS),
          }),
          signal: controller.signal,
        });

        const contentType = localResponse.headers.get('content-type') ?? '';
        // Chỉ dùng kết quả local khi 2xx JSON chuẩn; mọi lỗi 4xx/5xx/HTML/timeout tự động chuyển sang Groq.
        if (localResponse.ok && contentType.includes('application/json')) {
          upstream = localResponse;
        }
      } catch {
        // Tunnel lỗi mạng, timeout hoặc hết hạn -> tự động chuyển sang Groq.
      } finally {
        clearTimeout(timer);
      }
    }

    if (!upstream) {
      const groqModel = env.GROQ_MODEL || body.model || 'openai/gpt-oss-120b';
      const groqPayload = groqModel.startsWith('openai/gpt-oss')
        ? { ...body, model: groqModel, max_tokens: maxTokens }
        : { ...restBody, model: groqModel, max_tokens: maxTokens };

      upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(groqPayload),
      });
    }

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};

// Đếm tin nhắn người dùng gửi hôm nay (giờ Việt Nam) bằng chính JWT của họ, nên RLS chỉ cho thấy hàng của họ.
async function isOverDailyLimit(env, authorization) {
  const startOfDay = new Date(Date.now() + VN_OFFSET_MS);

  startOfDay.setUTCHours(0, 0, 0, 0);
  const since = new Date(startOfDay.getTime() - VN_OFFSET_MS).toISOString();

  try {
    const response = await fetch(
      `${env.SUPABASE_URL}/rest/v1/ai_chat_messages?select=id&role=eq.user&created_at=gte.${encodeURIComponent(since)}`,
      { headers: { Authorization: authorization, Prefer: 'count=exact', Range: '0-0', apikey: env.SUPABASE_ANON_KEY } },
    );
    const total = Number((response.headers.get('content-range') ?? '').split('/')[1]);

    return Number.isFinite(total) && total >= DAILY_LIMIT;
  } catch {
    return false; // shortcut: lỗi đếm thì cho qua, ưu tiên không chặn người dùng
  }
}

// Gemma 3 yêu cầu các lượt sau system phải xen kẽ chặt user / assistant.
function normalizeForGemma(messages = []) {
  const system = messages.filter((m) => m.role === 'system');
  const turns = [];

  for (const msg of messages) {
    if (msg.role === 'system') continue;
    if (!turns.length && msg.role === 'assistant') continue;
    const prev = turns[turns.length - 1];

    if (prev && prev.role === msg.role) {
      prev.content = `${prev.content}\n${msg.content}`;
    } else {
      turns.push({ role: msg.role, content: msg.content });
    }
  }

  return [...system, ...turns];
}
