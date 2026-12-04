/**
 * Minimal OpenAI-compatible chat client for the platform AI proxy.
 * Credentials come from the runtime environment only — never from source code.
 * The platform exposes Gemini through this endpoint; MANUS_API_* is used on
 * Manus Webdev hosts, OPENAI_API_* on the sandbox proxy.
 */
export interface ChatMsg {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface JsonSchemaFormat {
  name: string;
  schema: Record<string, unknown>;
  strict?: boolean;
}

const TIMEOUT_MS = 90_000;

function endpoint(): { url: string; key: string; model: string } {
  const manusUrl = process.env.MANUS_API_URL?.trim();
  const manusKey = process.env.MANUS_API_KEY?.trim();
  const openaiUrl = process.env.OPENAI_API_BASE?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const base = manusUrl || openaiUrl;
  const key = manusKey || openaiKey;
  if (!base) throw new Error("AI endpoint is not configured (MANUS_API_URL / OPENAI_API_BASE missing)");
  if (!key) throw new Error("AI credentials are not configured");
  const url = base.replace(/\/$/, "").endsWith("/v1")
    ? `${base.replace(/\/$/, "")}/chat/completions`
    : `${base.replace(/\/$/, "")}/v1/chat/completions`;
  return { url, key, model: process.env.AI_MODEL?.trim() || "gemini-3.8-flash" };
}

async function callOnce(
  messages: ChatMsg[],
  opts: { jsonSchema?: JsonSchemaFormat; maxTokens?: number; jsonObject?: boolean }
): Promise<string> {
  const { url, key, model } = endpoint();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const body: Record<string, unknown> = {
    model,
    messages,
    temperature: 0.4,
    max_tokens: opts.maxTokens ?? 2400,
  };
  if (opts.jsonSchema) {
    body.response_format = { type: "json_schema", json_schema: { ...opts.jsonSchema, strict: true } };
  } else if (opts.jsonObject) {
    body.response_format = { type: "json_object" };
  }
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await res.text();
    if (!res.ok) {
      const err = new Error(`AI upstream ${res.status}: ${text.slice(0, 300)}`) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    const data = JSON.parse(text) as {
      choices?: { message?: { content?: string | { text?: string }[] } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (typeof content === "string" && content.trim()) return content;
    if (Array.isArray(content)) {
      const joined = content.map(p => p.text ?? "").join("");
      if (joined.trim()) return joined;
    }
    throw new Error("AI returned an empty response");
  } finally {
    clearTimeout(timer);
  }
}

export function stripJson(text: string): string {
  let cleaned = text.trim();
  const fence = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) cleaned = fence[1].trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) return cleaned.slice(start, end + 1);
  return cleaned;
}

/** Call Gemini and parse JSON, retrying once without strict schema support. */
export async function askJson<T>(
  messages: ChatMsg[],
  schema: JsonSchemaFormat,
  maxTokens = 2400
): Promise<T> {
  let raw: string;
  try {
    raw = await callOnce(messages, { jsonSchema: schema, maxTokens });
  } catch (err) {
    const status = (err as { status?: number }).status;
    // Some proxies reject json_schema; fall back to a plain JSON instruction.
    if (status === 400 || status === 422) {
      const retryMsgs: ChatMsg[] = [
        ...messages.slice(0, -1),
        {
          ...messages[messages.length - 1],
          content: `${messages[messages.length - 1].content}\n\nRespond with a single valid JSON object only, matching this schema:\n${JSON.stringify(schema.schema)}`,
        },
      ];
      raw = await callOnce(retryMsgs, { jsonObject: true, maxTokens });
    } else {
      throw err;
    }
  }
  try {
    return JSON.parse(stripJson(raw)) as T;
  } catch {
    throw new Error("The AI response could not be read. Please try again.");
  }
}

export async function askText(messages: ChatMsg[], maxTokens = 900): Promise<string> {
  const raw = await callOnce(messages, { maxTokens });
  return raw.trim();
}
