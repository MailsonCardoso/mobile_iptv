export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Responde ao preflight CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': '*',
        },
      });
    }

    // Rota proxy: /proxy?url=http://servidor-iptv/...
    if (url.pathname === '/proxy') {
      const target = url.searchParams.get('url');
      if (!target) {
        return new Response('Parâmetro ?url= obrigatório', { status: 400 });
      }

      try {
        const res = await fetch(target, {
          method: request.method,
          headers: {
            'User-Agent': 'IPTVSmartersPro/1.0',
            'Accept': '*/*',
          },
        });

        const headers = new Headers(res.headers);
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        headers.set('Access-Control-Allow-Headers', '*');

        return new Response(res.body, {
          status: res.status,
          statusText: res.statusText,
          headers,
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 502,
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }
    }

    return new Response('Worker ativo. Use /proxy?url=...', { status: 200 });
  },
};