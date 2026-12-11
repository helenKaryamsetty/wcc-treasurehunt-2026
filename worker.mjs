const MAX_REQUEST_SIZE = 3 * 1024 * 1024;

function response(message, status) {
  return Response.json({ result: 'error', message }, { status });
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/registration') {
      return env.ASSETS.fetch(request);
    }

    if (request.method !== 'POST') {
      return response('Method not allowed.', 405);
    }
    if (!request.headers.get('content-type')?.startsWith('application/json')) {
      return response('Expected a JSON request.', 415);
    }

    try {
      const body = await request.text();
      if (new TextEncoder().encode(body).length > MAX_REQUEST_SIZE) {
        return response('The screenshot is too large.', 413);
      }

      const health = await fetch(env.SCRIPT_URL);
      if (!health.ok || !(health.headers.get('content-type') || '').includes('application/json')) {
        return response('Registration service is not ready.', 503);
      }
      const version = await health.json();
      if (version.protocol !== 2) {
        return response('Registration service is not ready.', 503);
      }

      const upstream = await fetch(env.SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body
      });
      if (!upstream.ok) {
        console.error('Apps Script returned HTTP', upstream.status);
        return response('Registration service is unavailable.', 502);
      }
      const result = await upstream.json();
      if (result.result !== 'success' || result.paymentProofSaved !== true) {
        console.error('Apps Script rejected the registration:', JSON.stringify(result));
        return response('Registration could not be saved. Please try again.', 502);
      }
      return Response.json({ result: 'success' });
    } catch (error) {
      console.error('Registration request failed:', error);
      return response('Registration service is unavailable. Please try again.', 502);
    }
  }
};
