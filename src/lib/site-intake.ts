export type IntakeContact = { name: string; email: string; phone: string; interest: string; consent: boolean };
export function intakeUrl(config: unknown): string | null {
  if (typeof config !== "string") return null;
  try {
    const url = new URL(config);
    if (url.origin !== "https://sky-api.alan-alves.com" || url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url.origin;
  } catch { return null; }
}
export function validateIntake(input: IntakeContact) {
  if (!input.consent) throw new Error("Autorize o envio dos dados para atendimento.");
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.replace(/[^\d+]/g, "");
  const interest = input.interest.trim().slice(0, 300);
  if (name.length < 2 || name.length > 120 || /[<>]/.test(name)) throw new Error("Informe um nome válido.");
  if (!email && !phone) throw new Error("Informe seu e-mail ou telefone.");
  if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) throw new Error("Informe um e-mail válido.");
  if (phone && !/^\+?\d{10,15}$/.test(phone)) throw new Error("Informe um telefone com DDD.");
  return { name, email, phone, interest, consent: true };
}

// Per-form ephemeral session: retrying a lost response reuses the original
// session, letting the backend's unique conversation key prevent duplicates.
export function createIntakeClient(base: string, fetcher: typeof fetch = fetch) {
  if (intakeUrl(base) !== base) throw new Error("Canal de atendimento indisponível.");
  let token: string | null = null;
  let fingerprint: string | null = null;
  let delivered = false;
  let busy = false;
  async function post(path: string, body: unknown, bearer?: string) {
    const response = await fetcher(base + path, {
      method: "POST", credentials: "omit", redirect: "error", cache: "no-store",
      headers: { "Content-Type": "application/json", ...(bearer ? { Authorization: "Bearer " + bearer } : {}) },
      body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error("Não foi possível confirmar o envio. Tente novamente ou use o WhatsApp.");
    return await response.json();
  }
  return async (contact: IntakeContact) => {
    const payload = validateIntake(contact);
    if (busy) throw new Error("Envio já em andamento.");
    const key = JSON.stringify(payload);
    if (fingerprint && key !== fingerprint && token && !delivered) {
      throw new Error("O envio anterior não foi confirmado. Confira os dados originais e tente novamente ou utilize o WhatsApp.");
    }
    if (key === fingerprint && delivered) return;
    if (key !== fingerprint) { token = null; delivered = false; fingerprint = key; }
    busy = true;
    try {
      if (!token) {
        const session = await post("/v1/sessions", {});
        if (typeof session?.token !== "string" || !session.token) throw new Error("Sessão indisponível.");
        token = session.token;
      }
      if (!token) throw new Error("Sessão indisponível.");
      const result = await post("/v1/leads", payload, token);
      if (result?.received !== true) throw new Error("O atendimento não confirmou o recebimento.");
      delivered = true;
    } finally { busy = false; }
  };
}
