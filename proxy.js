const PRIVATE = [
  /^\/(?:server|db|shipping|stock_alerts|stock_journal|telegram|utils|warm|carriers|proxy)\.(?:js|mjs)$/i,
  /^\/(?:routes|middleware|docs|\.agents|\.git|node_modules|\.vercel)(?:\/|$)/i,
  /^\/(?:package|package-lock|vercel|skills-lock)\.json$/i,
  /^\/(?:README\.md|\.env\.example|\.gitignore|\.vercelignore)$/i,
];

export default function proxy(request) {
  const { pathname } = new URL(request.url);

  if (PRIVATE.some((re) => re.test(pathname))) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'x-robots-tag': 'noindex',
      },
    });
  }

  const headers = new Headers();
  headers.set('x-middleware-next', '1');
  return new Response(null, { headers });
}
