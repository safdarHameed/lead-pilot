/* Choices offered by the research form. The API accepts any text for these fields. */

/** Most companies one run researches: the backend's MAX_LEADS setting (backend/app/config.py). */
export const MAX_LEADS = 5

export const industryOptions = [
  "B2B SaaS",
  "FinTech",
  "Healthcare SaaS",
  "Developer Tools",
  "Cybersecurity",
  "Logistics",
  "AI / ML",
  "Manufacturing",
  "Climate Tech",
  "E-commerce",
  "EdTech",
  "Insurance",
  "Retail Tech",
  "Life Sciences",
]

export const regionOptions = ["North America", "Europe", "UK & Ireland", "APAC", "LATAM"]

export const signalOptions = [
  "Hiring SDRs / AEs",
  "Recent funding",
  "New sales leadership",
  "Launching new product",
  "Expanding to new market",
  "Using competitor tools",
  "Tech stack match",
]

export const sizeOptions = [
  { value: "any", label: "Any size" },
  { value: "1-50", label: "1–50 employees" },
  { value: "50-200", label: "50–200 employees" },
  { value: "100-1500", label: "100–1,500 employees" },
  { value: "1000+", label: "1,000+ employees" },
]

export const toneOptions = [
  { value: "concise", label: "Concise" },
  { value: "friendly", label: "Friendly" },
  { value: "formal", label: "Formal" },
] as const
