// Proxy chat: giữ key Groq ở server, chỉ nhận request từ người dùng Supabase đã đăng nhập.
const MAX_TOKENS = 600;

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

    const body = await request.json();
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...body, max_tokens: Math.min(body.max_tokens ?? 512, MAX_TOKENS) }),
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: { 'Content-Type': 'application/json' },
    });
  },
};
