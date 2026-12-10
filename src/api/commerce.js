export async function commerceRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api/${path}`, {
    method,
    credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 204) return null

  let result
  try {
    result = await response.json()
  } catch {
    throw new Error('The commerce service returned an unreadable response.')
  }
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}
