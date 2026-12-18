import type { EmailRequest, EmailResponse, HealthResponse, ResearchRequest, ResearchResponse } from "./types"

/** Base URL of the LeadPilot API (backend/). Set NEXT_PUBLIC_API_URL to change it. */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "")

export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError"
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong."
}

type ValidationItem = { loc?: (string | number)[]; msg?: string }

/** FastAPI sends `detail` as a string (502) or as a list of field errors (422). */
function detailText(detail: unknown): string | null {
  if (typeof detail === "string") return detail
  if (Array.isArray(detail)) {
    const lines = (detail as ValidationItem[]).map((d) => {
      const field = (d.loc ?? []).filter((p) => p !== "body").join(".")
      return field ? `${field}: ${d.msg}` : String(d.msg)
    })
    return lines.join("; ") || null
  }
  return null
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    })
  } catch (error) {
    if (isAbort(error)) throw error
    throw new ApiError(`Cannot reach the LeadPilot API at ${API_URL}. Check that the backend is running.`)
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const detail = detailText(payload?.detail)
    throw new ApiError(detail ?? `The API answered with status ${response.status}.`, response.status)
  }
  return response.json() as Promise<T>
}

export const api = {
  health: (signal?: AbortSignal) => request<HealthResponse>("/health", { signal }),
  research: (body: ResearchRequest, signal?: AbortSignal) =>
    request<ResearchResponse>("/research", { method: "POST", body: JSON.stringify(body), signal }),
  email: (body: EmailRequest) => request<EmailResponse>("/email", { method: "POST", body: JSON.stringify(body) }),
}
