const NP_URL = 'https://api.novaposhta.ua/v2.0/json/'

export async function np<T>(
  modelName: string,
  calledMethod: string,
  methodProperties: Record<string, unknown>,
): Promise<T[]> {
  const apiKey = process.env.NOVA_POSHTA_API_KEY
  if (!apiKey) throw new Error('NOVA_POSHTA_API_KEY is not set')

  const res = await fetch(NP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey, modelName, calledMethod, methodProperties }),
    cache: 'no-store',
  })
  const json = await res.json()
  return json?.success ? (json.data as T[]) : []
}
