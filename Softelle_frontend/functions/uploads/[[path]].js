export async function onRequest(context) {
  const { request, env, params } = context
  const origin = (env.API_ORIGIN || 'https://softelle-api.onrender.com').replace(/\/$/, '')
  const rest = Array.isArray(params.path) ? params.path.join('/') : ''
  const url = new URL(request.url)
  const target = `${origin}/uploads/${rest}${url.search}`

  const headers = new Headers(request.headers)
  headers.delete('host')

  const response = await fetch(target, {
    method: request.method,
    headers,
    redirect: 'manual',
  })

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  })
}
