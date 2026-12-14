export type LeadStatus = "new" | "qualified" | "contacted" | "nurture" | "disqualified"

export type EmailStatus = "draft" | "approved" | "sent"

export type EvidenceType = "news" | "hiring" | "tech" | "funding" | "social" | "website"

export interface Evidence {
  id: string
  type: EvidenceType
  source: string
  title: string
  snippet: string
  date: string
  confidence: number
}

export interface Criterion {
  label: string
  score: number
  max: number
  note: string
}

export interface Contact {
  name: string
  title: string
  email: string
  initials: string
}

export interface EmailDraft {
  subject: string
  body: string
  status: EmailStatus
  tone: "concise" | "friendly" | "formal"
  updatedAt: string
}

export interface Lead {
  id: string
  company: string
  domain: string
  color: string
  industry: string
  employees: string
  location: string
  revenue: string
  funding: string
  founded: number
  score: number
  status: LeadStatus
  tags: string[]
  summary: string
  reasoning: string
  criteria: Criterion[]
  evidence: Evidence[]
  techStack: string[]
  contact: Contact
  email: EmailDraft
  runId: string
  researchedAt: string
}

export interface ResearchRun {
  id: string
  name: string
  product: string
  icp: string
  industries: string[]
  regions: string[]
  companySize: string
  startedAt: string
  duration: string
  sourcesScanned: number
  leadsFound: number
  qualified: number
  avgScore: number
  status: "completed" | "running" | "failed"
}

export interface Activity {
  id: string
  kind: "research" | "qualified" | "email" | "approved" | "sent" | "reply"
  title: string
  detail: string
  time: string
  leadId?: string
}
