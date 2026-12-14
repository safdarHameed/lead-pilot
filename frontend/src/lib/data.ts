import type { Activity, Criterion, Evidence, Lead, ResearchRun } from "./types"

/* ------------------------------------------------------------------ */
/* Sample data — every company, person and event here is fictional.    */
/* ------------------------------------------------------------------ */

type Seed = {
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
  status: Lead["status"]
  tags: string[]
  summary: string
  reasoning: string
  signal: { hiring: string; news: string; tech: string; funding: string }
  techStack: string[]
  contact: { name: string; title: string }
  pain: string
  hook: string
  emailStatus: Lead["email"]["status"]
  runId: string
  researchedAt: string
}

const seeds: Seed[] = [
  {
    id: "lumen-freight",
    company: "Lumen Freight",
    domain: "lumenfreight.io",
    color: "#6366f1",
    industry: "Logistics",
    employees: "420",
    location: "Chicago, IL",
    revenue: "$68M",
    funding: "Series C · $85M",
    founded: 2016,
    score: 94,
    status: "qualified",
    tags: ["Hiring SDRs", "New VP Sales", "Series C"],
    summary:
      "Digital freight brokerage connecting mid-market shippers with vetted carriers. Rapidly expanding its outbound team after a Series C round focused on enterprise shipper acquisition.",
    reasoning:
      "Lumen Freight is a near-perfect ICP match. They just raised a Series C earmarked for go-to-market expansion, hired a new VP of Sales from a high-velocity outbound org, and have 9 open SDR/BDR roles. Their current stack (HubSpot + Apollo) suggests manual research workflows that LeadPilot directly replaces.",
    signal: {
      hiring: "9 open SDR and BDR roles posted in the last 30 days across Chicago and Austin.",
      news: "Announced $85M Series C to expand enterprise shipper acquisition.",
      tech: "Uses HubSpot Sales Hub, Apollo and Gong — no dedicated research automation detected.",
      funding: "Series C led by a growth fund; total raised $132M.",
    },
    techStack: ["HubSpot", "Apollo", "Gong", "Snowflake", "Slack"],
    contact: { name: "Dana Whitfield", title: "VP of Sales" },
    pain: "ramping 9 new SDRs without drowning them in manual account research",
    hook: "your Series C announcement and the push into enterprise shippers",
    emailStatus: "draft",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
  {
    id: "arcadia-health",
    company: "Arcadia Health Cloud",
    domain: "arcadiahealth.co",
    color: "#10b981",
    industry: "Healthcare SaaS",
    employees: "860",
    location: "Boston, MA",
    revenue: "$140M",
    funding: "Series D · $120M",
    founded: 2014,
    score: 91,
    status: "qualified",
    tags: ["Expansion", "RevOps hire", "SOC 2"],
    summary:
      "Patient engagement platform for multi-site provider groups. Launching a new mid-market segment with a dedicated outbound motion.",
    reasoning:
      "Strong fit on size, budget and timing. A newly created 'Mid-Market Growth' team and a Head of RevOps hire indicate active process redesign. Compliance requirements (HIPAA, SOC 2) are a consideration but align with our enterprise tier.",
    signal: {
      hiring: "Posted Head of Revenue Operations and 6 Mid-Market AE roles.",
      news: "Launched a mid-market product tier for groups with 5–50 clinics.",
      tech: "Salesforce, Outreach and ZoomInfo detected on job descriptions.",
      funding: "Series D extension closed last quarter.",
    },
    techStack: ["Salesforce", "Outreach", "ZoomInfo", "Looker"],
    contact: { name: "Priya Raman", title: "Head of Revenue Operations" },
    pain: "standing up a mid-market outbound motion with consistent qualification",
    hook: "the new mid-market tier for multi-site groups",
    emailStatus: "approved",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
  {
    id: "vectorline",
    company: "Vectorline",
    domain: "vectorline.dev",
    color: "#f59e0b",
    industry: "Developer Tools",
    employees: "190",
    location: "San Francisco, CA",
    revenue: "$22M",
    funding: "Series B · $40M",
    founded: 2019,
    score: 88,
    status: "contacted",
    tags: ["PLG → Sales", "First AE team"],
    summary:
      "Observability platform for data pipelines. Transitioning from purely product-led growth to a sales-assisted motion for enterprise accounts.",
    reasoning:
      "Classic PLG-to-sales transition. They have a large free user base to mine and just hired their first enterprise AEs. Qualification of product signups against an ICP is an acute need. Slightly smaller than ideal, which lowers the budget score.",
    signal: {
      hiring: "First 4 Enterprise AE roles and a Sales Development Manager posted.",
      news: "Crossed 30,000 free workspaces; launching an Enterprise plan.",
      tech: "Segment, HubSpot and Clearbit; product analytics heavy.",
      funding: "Series B raised 8 months ago.",
    },
    techStack: ["Segment", "HubSpot", "Clearbit", "dbt", "Linear"],
    contact: { name: "Marcus Oyelaran", title: "Head of Growth" },
    pain: "separating high-intent product signups from the long tail",
    hook: "crossing 30,000 workspaces and launching Enterprise",
    emailStatus: "sent",
    runId: "run-2038",
    researchedAt: "Yesterday",
  },
  {
    id: "helix-robotics",
    company: "Helix Robotics",
    domain: "helixrobotics.ai",
    color: "#ef4444",
    industry: "Manufacturing",
    employees: "1,250",
    location: "Pittsburgh, PA",
    revenue: "$210M",
    funding: "Private equity",
    founded: 2011,
    score: 82,
    status: "qualified",
    tags: ["New markets", "Trade shows"],
    summary:
      "Collaborative robot arms for mid-sized factories. Expanding into food & beverage and pharma packaging verticals.",
    reasoning:
      "Good fit on budget and a clear expansion trigger into two new verticals. Sales cycle is longer and more field-driven, so outbound automation value is moderate. Decision-maker identified with strong engagement history on industry content.",
    signal: {
      hiring: "Hiring vertical sales leads for Food & Beverage and Pharma.",
      news: "Opened a demo center in Columbus focused on packaging automation.",
      tech: "Microsoft Dynamics, Pardot, LinkedIn Sales Navigator.",
      funding: "Recapitalized by a PE firm 14 months ago.",
    },
    techStack: ["Dynamics 365", "Pardot", "Sales Navigator"],
    contact: { name: "Elena Kovacs", title: "Director of Business Development" },
    pain: "building target account lists in brand-new verticals",
    hook: "the new Columbus demo center for packaging automation",
    emailStatus: "draft",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
  {
    id: "brightpath",
    company: "Brightpath Learning",
    domain: "brightpath.edu",
    color: "#0ea5e9",
    industry: "EdTech",
    employees: "340",
    location: "Austin, TX",
    revenue: "$45M",
    funding: "Series B · $55M",
    founded: 2017,
    score: 79,
    status: "new",
    tags: ["District sales", "New CRO"],
    summary:
      "K-12 tutoring platform selling to school districts. New CRO is restructuring the sales org toward account-based outbound.",
    reasoning:
      "Solid fit on team size and outbound intent. District buying cycles are seasonal, so timing is favorable heading into budget season. Public-sector procurement adds friction, keeping the score below the top tier.",
    signal: {
      hiring: "8 Account Executive roles focused on district partnerships.",
      news: "Appointed a new Chief Revenue Officer from an ed-tech unicorn.",
      tech: "Salesforce Education Cloud, Salesloft.",
      funding: "Series B; last raise 18 months ago.",
    },
    techStack: ["Salesforce", "Salesloft", "Gainsight"],
    contact: { name: "Jordan Ellis", title: "Chief Revenue Officer" },
    pain: "prioritizing 13,000 districts ahead of budget season",
    hook: "your move into account-based district outreach",
    emailStatus: "draft",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
  {
    id: "quanta-ledger",
    company: "Quanta Ledger",
    domain: "quantaledger.com",
    color: "#8b5cf6",
    industry: "FinTech",
    employees: "510",
    location: "New York, NY",
    revenue: "$96M",
    funding: "Series C · $70M",
    founded: 2015,
    score: 86,
    status: "qualified",
    tags: ["Outbound pivot", "Hiring"],
    summary:
      "Automated accounting close software for mid-market finance teams. Shifting acquisition from paid channels to outbound.",
    reasoning:
      "Paid CAC has risen sharply according to their CFO's public commentary, and they are rebuilding outbound. Mid-market focus mirrors our best customers. Champion identified with prior experience using AI research tools.",
    signal: {
      hiring: "SDR Manager and 5 SDR roles; job posts mention 'research-heavy outbound'.",
      news: "CFO interview cites rising paid CAC as a 2026 priority.",
      tech: "Salesforce, Outreach, 6sense.",
      funding: "Series C closed last year.",
    },
    techStack: ["Salesforce", "Outreach", "6sense", "Notion"],
    contact: { name: "Samuel Achebe", title: "Director of Sales Development" },
    pain: "shifting from paid acquisition to research-heavy outbound",
    hook: "the push to rebuild outbound as paid CAC climbs",
    emailStatus: "approved",
    runId: "run-2038",
    researchedAt: "Yesterday",
  },
  {
    id: "meridian-retail",
    company: "Meridian Retail Systems",
    domain: "meridianrs.com",
    color: "#ec4899",
    industry: "Retail Tech",
    employees: "2,100",
    location: "Atlanta, GA",
    revenue: "$380M",
    funding: "Public",
    founded: 2006,
    score: 64,
    status: "nurture",
    tags: ["Enterprise", "Long cycle"],
    summary:
      "Point-of-sale and inventory platform for specialty retailers. Large, established sales team with mature tooling.",
    reasoning:
      "Budget is not a concern, but they recently signed a multi-year contract with an incumbent sales intelligence vendor. Low urgency now — worth nurturing until their renewal window in Q3 next year.",
    signal: {
      hiring: "Steady hiring; no unusual sales expansion.",
      news: "Announced a 3-year partnership with a sales intelligence vendor.",
      tech: "Salesforce, Clari, enterprise data warehouse.",
      funding: "Publicly traded.",
    },
    techStack: ["Salesforce", "Clari", "Tableau"],
    contact: { name: "Rachel Thornton", title: "SVP, Sales Operations" },
    pain: "getting more value from an existing data stack",
    hook: "your expansion into specialty grocery",
    emailStatus: "draft",
    runId: "run-2032",
    researchedAt: "3 days ago",
  },
  {
    id: "fernhill-bio",
    company: "Fernhill Biotech",
    domain: "fernhillbio.com",
    color: "#14b8a6",
    industry: "Life Sciences",
    employees: "95",
    location: "San Diego, CA",
    revenue: "$9M",
    funding: "Series A · $18M",
    founded: 2020,
    score: 41,
    status: "disqualified",
    tags: ["Too early", "No sales team"],
    summary:
      "Lab automation reagents. Founder-led sales with no dedicated outbound function.",
    reasoning:
      "Below the minimum team size and no outbound function to support. Revisit after they build a commercial team.",
    signal: {
      hiring: "No sales roles open.",
      news: "Published peer-reviewed validation study.",
      tech: "Pipedrive.",
      funding: "Series A.",
    },
    techStack: ["Pipedrive", "Google Workspace"],
    contact: { name: "Owen Lindqvist", title: "Co-founder & CEO" },
    pain: "founder-led sales bandwidth",
    hook: "your recent validation study",
    emailStatus: "draft",
    runId: "run-2032",
    researchedAt: "3 days ago",
  },
  {
    id: "stackwise",
    company: "Stackwise",
    domain: "stackwise.app",
    color: "#22c55e",
    industry: "B2B SaaS",
    employees: "230",
    location: "Toronto, ON",
    revenue: "$31M",
    funding: "Series B · $35M",
    founded: 2018,
    score: 90,
    status: "contacted",
    tags: ["Replied", "Demo booked"],
    summary:
      "Spend management for SaaS subscriptions. Outbound-first growth model with a 25-person SDR team.",
    reasoning:
      "Excellent fit: outbound-first, mid-size, and their SDR leader publicly posted about research taking 40% of rep time. Already engaged — replied to our first email and booked a demo.",
    signal: {
      hiring: "Continuously hiring SDRs in Toronto and Remote-Canada.",
      news: "SDR leader posted about research time being the #1 bottleneck.",
      tech: "HubSpot, Apollo, Lavender.",
      funding: "Series B.",
    },
    techStack: ["HubSpot", "Apollo", "Lavender", "Zapier"],
    contact: { name: "Aisha Benali", title: "Head of Sales Development" },
    pain: "reps spending 40% of their week on account research",
    hook: "your post about research being the #1 SDR bottleneck",
    emailStatus: "sent",
    runId: "run-2038",
    researchedAt: "Yesterday",
  },
  {
    id: "cobalt-security",
    company: "Cobalt Shield",
    domain: "cobaltshield.io",
    color: "#3b82f6",
    industry: "Cybersecurity",
    employees: "640",
    location: "Denver, CO",
    revenue: "$110M",
    funding: "Series D · $150M",
    founded: 2013,
    score: 84,
    status: "new",
    tags: ["New segment", "Partner program"],
    summary:
      "Cloud security posture management. Launching an SMB tier and a channel partner program.",
    reasoning:
      "A new SMB tier means high-volume outbound to thousands of smaller accounts — a strong use case for automated qualification. Security buyers are cautious with new vendors; plan for a security review.",
    signal: {
      hiring: "Hiring 10 Commercial SDRs for a new SMB segment.",
      news: "Launched a partner program with 40 managed service providers.",
      tech: "Salesforce, Outreach, Bombora intent data.",
      funding: "Series D.",
    },
    techStack: ["Salesforce", "Outreach", "Bombora"],
    contact: { name: "Tomás Herrera", title: "VP, Commercial Sales" },
    pain: "qualifying thousands of SMB accounts for a brand-new tier",
    hook: "the new SMB tier and MSP partner program",
    emailStatus: "draft",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
  {
    id: "orbital-energy",
    company: "Orbital Energy Systems",
    domain: "orbitalenergy.co",
    color: "#f97316",
    industry: "Climate Tech",
    employees: "300",
    location: "Denver, CO",
    revenue: "$38M",
    funding: "Series B · $60M",
    founded: 2018,
    score: 73,
    status: "new",
    tags: ["Commercial launch"],
    summary:
      "Battery storage software for commercial buildings. Moving from pilots to commercial rollouts.",
    reasoning:
      "Good timing as they move from pilots to scaled sales. The sales team is still small and highly technical, so outbound volume is moderate today. Strong candidate for a pilot.",
    signal: {
      hiring: "First Commercial Sales Manager and 3 AE roles.",
      news: "Completed 40 pilot deployments; announced general availability.",
      tech: "HubSpot, Notion.",
      funding: "Series B.",
    },
    techStack: ["HubSpot", "Notion", "Slack"],
    contact: { name: "Grace Liu", title: "Head of Commercial" },
    pain: "turning 40 pilots into a repeatable commercial pipeline",
    hook: "moving to general availability after 40 pilots",
    emailStatus: "draft",
    runId: "run-2038",
    researchedAt: "Yesterday",
  },
  {
    id: "tidewater",
    company: "Tidewater Mutual",
    domain: "tidewatermutual.com",
    color: "#64748b",
    industry: "Insurance",
    employees: "3,400",
    location: "Charlotte, NC",
    revenue: "$1.1B",
    funding: "Mutual",
    founded: 1952,
    score: 52,
    status: "nurture",
    tags: ["Enterprise", "Procurement"],
    summary:
      "Regional commercial insurer modernizing broker distribution.",
    reasoning:
      "Modernization budget exists, but buying is procurement-led and the commercial team is broker-driven rather than outbound. Long cycle; nurture with thought leadership.",
    signal: {
      hiring: "Hiring digital distribution roles.",
      news: "Announced a broker portal modernization initiative.",
      tech: "Salesforce Financial Services Cloud.",
      funding: "Mutual company.",
    },
    techStack: ["Salesforce FSC", "Power BI"],
    contact: { name: "Henry Caldwell", title: "Director, Distribution Strategy" },
    pain: "identifying high-potential broker partners",
    hook: "the broker portal modernization initiative",
    emailStatus: "draft",
    runId: "run-2032",
    researchedAt: "3 days ago",
  },
  {
    id: "parcel-pine",
    company: "Parcel & Pine",
    domain: "parcelandpine.com",
    color: "#84cc16",
    industry: "E-commerce",
    employees: "150",
    location: "Portland, OR",
    revenue: "$27M",
    funding: "Series A · $22M",
    founded: 2019,
    score: 69,
    status: "new",
    tags: ["Wholesale push"],
    summary:
      "Sustainable home goods brand launching a B2B wholesale channel for boutique retailers.",
    reasoning:
      "Interesting new wholesale motion that needs lead lists of boutique retailers. The team is small and B2B is a secondary channel, which caps budget. Medium priority.",
    signal: {
      hiring: "Hiring a Wholesale Account Manager.",
      news: "Launched wholesale catalog for independent retailers.",
      tech: "Shopify Plus, Klaviyo, HubSpot Starter.",
      funding: "Series A.",
    },
    techStack: ["Shopify Plus", "Klaviyo", "HubSpot"],
    contact: { name: "Nina Morales", title: "Head of Wholesale" },
    pain: "finding and vetting boutique retail partners at scale",
    hook: "the new wholesale catalog",
    emailStatus: "draft",
    runId: "run-2032",
    researchedAt: "3 days ago",
  },
  {
    id: "kinetic-labs",
    company: "Kinetic Labs",
    domain: "kineticlabs.ai",
    color: "#a855f7",
    industry: "AI / ML",
    employees: "120",
    location: "Seattle, WA",
    revenue: "$14M",
    funding: "Series A · $30M",
    founded: 2021,
    score: 77,
    status: "new",
    tags: ["Fast growth", "Founding AE"],
    summary:
      "Model evaluation platform for enterprise AI teams. Revenue tripled year over year; building its first outbound team.",
    reasoning:
      "Hyper-growth and a brand-new outbound team make them receptive to tooling. Smaller headcount today, but trajectory suggests they'll fit the core ICP within two quarters.",
    signal: {
      hiring: "Founding AE, 2 SDRs and a Sales Ops generalist.",
      news: "Revenue tripled year over year according to founder keynote.",
      tech: "Attio, Apollo, Slack.",
      funding: "Series A, oversubscribed.",
    },
    techStack: ["Attio", "Apollo", "Slack", "Linear"],
    contact: { name: "Leo Park", title: "Co-founder & COO" },
    pain: "building a first outbound team without a research function",
    hook: "tripling revenue and building your first outbound team",
    emailStatus: "draft",
    runId: "run-2041",
    researchedAt: "2h ago",
  },
]

function buildCriteria(score: number, seed: Seed): Criterion[] {
  const scale = score / 100
  const c = (label: string, max: number, bias: number, note: string): Criterion => ({
    label,
    max,
    score: Math.max(1, Math.min(max, Math.round(max * Math.min(1, scale + bias)))),
    note,
  })
  return [
    c("ICP firmographic fit", 25, 0.04, `${seed.employees} employees in ${seed.industry} — within target range.`),
    c("Buying intent signals", 25, 0.02, seed.signal.hiring),
    c("Budget & funding", 20, -0.02, seed.funding === "Public" ? "Publicly traded; budget available." : seed.signal.funding),
    c("Timing & triggers", 15, 0.0, seed.signal.news),
    c("Tech stack compatibility", 15, -0.04, seed.signal.tech),
  ]
}

function buildEvidence(seed: Seed): Evidence[] {
  return [
    {
      id: `${seed.id}-e1`,
      type: "hiring",
      source: "Careers page",
      title: "Active sales hiring",
      snippet: seed.signal.hiring,
      date: "4 days ago",
      confidence: 96,
    },
    {
      id: `${seed.id}-e2`,
      type: "news",
      source: "Press release",
      title: "Recent company news",
      snippet: seed.signal.news,
      date: "2 weeks ago",
      confidence: 92,
    },
    {
      id: `${seed.id}-e3`,
      type: "tech",
      source: "Technographics",
      title: "Detected sales stack",
      snippet: seed.signal.tech,
      date: "1 week ago",
      confidence: 84,
    },
    {
      id: `${seed.id}-e4`,
      type: "funding",
      source: "Funding database",
      title: "Funding & financials",
      snippet: seed.signal.funding,
      date: "1 month ago",
      confidence: 98,
    },
    {
      id: `${seed.id}-e5`,
      type: "social",
      source: "LinkedIn",
      title: `${seed.contact.name} activity`,
      snippet: `${seed.contact.name.split(" ")[0]} recently engaged with posts about pipeline efficiency and ${seed.pain}.`,
      date: "6 days ago",
      confidence: 71,
    },
  ]
}

export function buildEmail(
  lead: Pick<Lead, "company" | "contact">,
  pain: string,
  hook: string,
  tone: Lead["email"]["tone"] = "friendly"
) {
  const first = lead.contact.name.split(" ")[0]
  const subjects = {
    friendly: `Idea for ${lead.company}'s outbound team`,
    concise: `${lead.company} + LeadPilot`,
    formal: `Supporting ${lead.company}'s go-to-market expansion`,
  }
  const bodies = {
    friendly: `Hi ${first},

Congrats on ${hook} — it's clear ${lead.company} is investing seriously in growth.

Teams in a similar spot often tell us the hardest part is ${pain}. LeadPilot's research agent does that work automatically: it finds accounts that match your ICP, explains why each one qualifies with cited evidence, and drafts outreach your reps can approve in one click.

Would it be useful if I sent over 10 accounts we've already qualified for ${lead.company}? Happy to share — no call required.

Best,
Alex`,
    concise: `Hi ${first},

Saw ${hook}. Usually that means ${pain} becomes the bottleneck.

LeadPilot researches and qualifies accounts against your ICP, with evidence, so reps only work the ones that matter.

Worth a 15-minute look next week?

Alex`,
    formal: `Dear ${first},

I noticed ${hook}, and wanted to reach out regarding a challenge many revenue leaders face at this stage: ${pain}.

LeadPilot is an AI research agent that identifies, researches and qualifies prospective accounts against your ideal customer profile, providing transparent reasoning and supporting evidence for every recommendation. All outreach remains subject to human review and approval.

I would welcome the opportunity to share a brief overview tailored to ${lead.company}. Would you be available for a short conversation in the coming weeks?

Kind regards,
Alex Morgan
Account Executive, LeadPilot`,
  }
  return { subject: subjects[tone], body: bodies[tone] }
}

export const leadHooks: Record<string, { pain: string; hook: string }> = Object.fromEntries(
  seeds.map((s) => [s.id, { pain: s.pain, hook: s.hook }])
)

export const initialLeads: Lead[] = seeds.map((s) => {
  const [firstName, ...rest] = s.contact.name.split(" ")
  const contact = {
    name: s.contact.name,
    title: s.contact.title,
    email: `${firstName.toLowerCase()}@${s.domain}`,
    initials: `${firstName[0]}${rest.at(-1)?.[0] ?? ""}`,
  }
  const email = buildEmail({ company: s.company, contact }, s.pain, s.hook)
  return {
    id: s.id,
    company: s.company,
    domain: s.domain,
    color: s.color,
    industry: s.industry,
    employees: s.employees,
    location: s.location,
    revenue: s.revenue,
    funding: s.funding,
    founded: s.founded,
    score: s.score,
    status: s.status,
    tags: s.tags,
    summary: s.summary,
    reasoning: s.reasoning,
    criteria: buildCriteria(s.score, s),
    evidence: buildEvidence(s),
    techStack: s.techStack,
    contact,
    email: { ...email, status: s.emailStatus, tone: "friendly", updatedAt: s.researchedAt },
    runId: s.runId,
    researchedAt: s.researchedAt,
  }
})

export const initialRuns: ResearchRun[] = [
  {
    id: "run-2041",
    name: "Series B–D GTM expansion",
    product: "AI research agent for outbound sales teams",
    icp: "B2B companies, 100–1,500 employees, actively hiring SDRs/AEs, raised in last 18 months",
    industries: ["Logistics", "Healthcare SaaS", "Cybersecurity", "AI / ML"],
    regions: ["North America"],
    companySize: "100–1,500",
    startedAt: "Today, 9:12 AM",
    duration: "6m 42s",
    sourcesScanned: 1284,
    leadsFound: 42,
    qualified: 18,
    avgScore: 81,
    status: "completed",
  },
  {
    id: "run-2038",
    name: "PLG companies adding sales",
    product: "AI research agent for outbound sales teams",
    icp: "Product-led SaaS with 10k+ free users hiring their first enterprise AEs",
    industries: ["Developer Tools", "B2B SaaS", "FinTech"],
    regions: ["North America", "Europe"],
    companySize: "50–500",
    startedAt: "Yesterday, 4:30 PM",
    duration: "5m 18s",
    sourcesScanned: 968,
    leadsFound: 31,
    qualified: 12,
    avgScore: 78,
    status: "completed",
  },
  {
    id: "run-2032",
    name: "Enterprise & mid-market sweep",
    product: "AI research agent for outbound sales teams",
    icp: "Companies with 1,000+ employees modernizing their commercial teams",
    industries: ["Retail Tech", "Insurance", "Life Sciences", "E-commerce"],
    regions: ["North America"],
    companySize: "1,000+",
    startedAt: "Dec 11, 11:05 AM",
    duration: "8m 03s",
    sourcesScanned: 1720,
    leadsFound: 55,
    qualified: 9,
    avgScore: 61,
    status: "completed",
  },
  {
    id: "run-2027",
    name: "EMEA fintech pilot",
    product: "AI research agent for outbound sales teams",
    icp: "European fintechs, Series A–C, building outbound",
    industries: ["FinTech"],
    regions: ["Europe"],
    companySize: "50–500",
    startedAt: "Dec 8, 2:47 PM",
    duration: "1m 12s",
    sourcesScanned: 210,
    leadsFound: 0,
    qualified: 0,
    avgScore: 0,
    status: "failed",
  },
  {
    id: "run-2019",
    name: "Climate tech commercial launch",
    product: "AI research agent for outbound sales teams",
    icp: "Climate tech companies moving from pilots to commercial rollout",
    industries: ["Climate Tech", "Manufacturing"],
    regions: ["North America"],
    companySize: "100–1,000",
    startedAt: "Dec 3, 10:20 AM",
    duration: "4m 55s",
    sourcesScanned: 744,
    leadsFound: 23,
    qualified: 8,
    avgScore: 74,
    status: "completed",
  },
]

export const initialActivity: Activity[] = [
  { id: "a1", kind: "reply", title: "Aisha Benali replied", detail: "Stackwise · “Thursday at 2pm works — send an invite.”", time: "12m ago", leadId: "stackwise" },
  { id: "a2", kind: "research", title: "Research run completed", detail: "Series B–D GTM expansion · 42 leads, 18 qualified", time: "2h ago" },
  { id: "a3", kind: "qualified", title: "Lumen Freight qualified", detail: "Score 94 · Series C, 9 open SDR roles", time: "2h ago", leadId: "lumen-freight" },
  { id: "a4", kind: "approved", title: "Email approved", detail: "Arcadia Health Cloud · by you", time: "3h ago", leadId: "arcadia-health" },
  { id: "a5", kind: "email", title: "6 drafts ready for review", detail: "Personalized outreach generated", time: "3h ago" },
  { id: "a6", kind: "sent", title: "Email sent to Marcus Oyelaran", detail: "Vectorline · Head of Growth", time: "Yesterday", leadId: "vectorline" },
  { id: "a7", kind: "qualified", title: "Quanta Ledger qualified", detail: "Score 86 · Outbound pivot", time: "Yesterday", leadId: "quanta-ledger" },
]

export const pipelineSeries = [
  { label: "Jul", leads: 120, qualified: 38 },
  { label: "Aug", leads: 164, qualified: 52 },
  { label: "Sep", leads: 210, qualified: 71 },
  { label: "Oct", leads: 248, qualified: 90 },
  { label: "Nov", leads: 312, qualified: 118 },
  { label: "Dec", leads: 386, qualified: 151 },
]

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
