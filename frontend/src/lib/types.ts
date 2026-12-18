/* Shapes follow backend/app/schemas.py. Fields marked "client" exist only in the browser. */

export type EvidenceType = "news" | "hiring" | "tech" | "funding" | "social" | "website"
export type Tone = "concise" | "friendly" | "formal"
export type CriterionStatus = "met" | "not_met" | "unknown"

export interface Criterion {
  label: string
  score: number
  max: number
  status: CriterionStatus
  note: string
}

export interface Evidence {
  id: string
  type: EvidenceType
  source: string
  url: string
  title: string
  snippet: string
  date: string
  confidence: number
  criterion: string
}

export interface Usage {
  llm_calls: number
  prompt_tokens: number
  completion_tokens: number
  searches: number
  seconds: number
}

/** A lead exactly as POST /research returns it. */
export interface ApiLead {
  id: string
  company: string
  domain: string
  industry: string
  location: string
  summary: string
  reasoning: string
  score: number
  status: "new"
  tags: string[]
  criteria: Criterion[]
  evidence: Evidence[]
  runId: string
  researchedAt: string
}

export interface ResearchRequest {
  product: string
  icp: string
  industries: string[]
  regions: string[]
  signals: string[]
  company_size: string | null
  max_leads: number
}

export interface ResearchResponse {
  run_id: string
  leads: ApiLead[]
  notes: string[]
  usage: Usage
}

export interface EmailRequest {
  product: string
  company: string
  summary: string
  evidence: { id: string; snippet: string; title: string; url: string }[]
  tone: Tone
  sender_name: string | null
}

export interface EmailResponse {
  subject: string
  body: string
  status: "draft"
  tone: Tone
  used_evidence_ids: string[]
  warnings: string[]
  usage: Usage
}

export interface HealthResponse {
  status: string
  model: string
}

export interface EmailDraft {
  subject: string
  body: string
  tone: Tone
  usedEvidenceIds: string[]
  warnings: string[]
  updatedAt: string // ISO time
}

export interface Lead extends Omit<ApiLead, "researchedAt"> {
  researchedAt: string // ISO time, set when the response arrived
  excludedEvidence: string[] // client: evidence ids the founder rejected
  email: EmailDraft | null // client: the last draft from POST /email
}

export interface ResearchRun {
  id: string
  request: ResearchRequest
  startedAt: string // ISO time
  status: "completed" | "failed"
  leadsFound: number
  avgScore: number
  notes: string[]
  usage: Usage | null
  error: string | null
}
