export async function sendResendEmail(input: { apiKey: string; from: string; to: string; subject: string; text: string; signal: AbortSignal; idempotencyKey?: string }) {
  const headers: Record<string, string> = { Authorization: `Bearer ${input.apiKey}`, 'Content-Type': 'application/json' }
  if (input.idempotencyKey) headers['Idempotency-Key'] = input.idempotencyKey
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers, body: JSON.stringify({from:input.from,to:[input.to],subject:input.subject,text:input.text}), signal:input.signal })
  if (!response.ok) throw new Error(`Resend notification request failed with status ${response.status}`)
}
