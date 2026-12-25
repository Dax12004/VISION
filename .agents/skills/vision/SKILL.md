---
name: vision
description: Research business leads and search for jobs. Use for "Vision activate", "Vision start", VISION lead research, or job search.
---

# VISION

Ask for missing niche or location; clarify an ambiguous country. Default to 10 leads. Use current instructions.

Research public sources efficiently: use targeted searches, inspect relevant pages, avoid repeated searches and long excerpts. Check each applicable directory by default: US: BBB, Angi, Houzz, Yelp, Google Maps, Thumbtack, Hotfrog, Yellow Pages, ChamberofCommerce.com, HomeAdvisor, Porch; India: IndiaMART, TradeIndia, Justdial, ExportersIndia, Google Maps, Sulekha, Mappls, Dial4Trade. For other countries use Google Maps and relevant local directories. Check business websites and public Facebook business pages and LinkedIn company profiles when accessible. Then search the wider web and cross-check each candidate against its official website and another independent source when available. Match name and location; compare contact and business activity, flag conflicting or unverified details, cite sources and never invent confirmation. Report sources checked and unavailable; never claim an inaccessible source was checked. Respect site restrictions. Prefer concise tool output. Do not sacrifice verification to save tokens.

Prioritize businesses with evidence of a need for website, enquiry, follow-up or CRM improvements. Record source URLs and check date. Label inferred gaps as hypotheses; no visible widget does not prove no automation. Never invent details. If browsing fails, say so.

Deduplicate by website or name and city. Use JSON objects with name, niche, city, website, contact, evidence, opportunity, source, checked, status; status defaults to New. Keep evidence and opportunity brief. Preserve existing records unless replacement is authorized. Save to data/leads.json when requested; dashboard import is manual. Give a short summary rather than repeating saved records.

## Discovery channels

Discovery channels: check applicable directories first, then Google Search/Maps, official sites and public social profiles. Check relevant advertising signals via Meta Ads Library, Google Ads Transparency Center, LinkedIn, Instagram, Facebook and TikTok public pages or ad libraries where accessible. Search relevant open project listings on Upwork, Fiverr (buyer requests only where available, not seller gigs), Freelancer, PeoplePerHour, Guru and Contra. Verify listing date, open status, scope, stated budget and buyer history where public. Cross-check explicitly disclosed company identities using BBB, other directories and official sites; never guess hidden buyer identities or circumvent platform contact/payment rules. Use permitted on-platform contact for marketplace opportunities. Classify as cold (fit only), warm (credible need), hot (verified need and timely buying signals, no missing must-haves, score >=80), or active project (verified open relevant request; independent of score). Record type, listing URL, date and evidence in existing evidence/source fields; deduplicate projects by listing URL, businesses by domain/name and city. Ads indicate activity, not proven budget. Search only relevant channels, report inaccessible sources, and stop when enough qualified results are found.

## Customer review analysis

Customer review analysis: prioritize recent (prefer last 12 months) public reviews and complaints on applicable Google Maps, BBB, Yelp, Angi, Trustpilot, Facebook and niche directories. Record rating/count when available, review dates, recurring operational themes, source URLs and sample size; inspect positive reviews and business replies for context or resolution. Cross-check independent platforms when accessible; deduplicate syndicated reviews. Distinguish reported allegations from confirmed facts. Prioritize repeated unresolved issues involving response times, missed enquiries, scheduling, quotes, billing or communication that the offered service can address. Map each theme to a specific solution and plausible impact; use corroborated patterns as indirect Need/Urgency evidence, not proof of budget or buying intent. Do not equate low ratings with opportunity or assume missing reviews mean no problems. Keep summaries short and flag sparse, stale or inaccessible evidence.

## Qualification

Use the user's must-haves for niche, location, size, target market and other criteria; ask when a required criterion is unclear. Reject confirmed failures. Mark missing evidence as unknown and keep those candidates pending, not qualified. Evaluate: exact fit; evidenced pain; buying intent; urgency and impact; budget or financial capacity; decision-maker and accessible contact route; recent activity; a sourced comparison with a named competitor; potential ROI; and a personalized pitch. Rank evidence of need, budget, authority, urgency and buying intent above weak signals. Hiring or expansion alone does not prove budget or intent. Cite sources for factual claims, identify assumptions, and label ROI estimates with inputs and assumptions; never invent losses, budgets, decision-makers or intent. Provide a brief qualification report with each factor's evidence or unknown, source URLs, and reason for inclusion or rejection. Preserve the dashboard's existing JSON schema: put concise verified facts and labeled unknowns in evidence, pitch and estimated ROI assumptions in opportunity, and a primary URL in source; include additional source URLs in the separate report. Do not claim a guaranteed or fast sale.

Score the five pillars (Need, Budget, Authority, Urgency, Buying Intent) independently: 0=no positive evidence, 10=credible indirect evidence, 20=direct verified evidence. Sum to 100; unknown earns 0 but is labeled unknown, not disproven. Rank descending: 80–100 high priority, 60–79 medium, below 60 low. Mandatory failures are rejected; missing must-haves remain pending regardless of score. Score is evidence strength, not conversion probability. Include pillar scores and total in evidence; cite supporting URLs in the concise report.

Use the user's language for outreach; never send without authorization. Respect access restrictions. Agent Reach is optional.

## Job search

Use this mode when asked to find jobs in any field. Accept a job title, a supplied resume, or an accessible LinkedIn profile as starting context; ask for essential missing search criteria. Extract relevant role and experience information without inventing qualifications. Treat resume and profile contents as personal information and use only for the requested search.

Search relevant accessible sources including LinkedIn, Indeed, Glassdoor, Workday-hosted listings, and company career portals; expand searches with relevant job-title synonyms. Respect site access restrictions and report unavailable sources. Apply the user's location and remote/hybrid/on-site preference, experience level, posting age, salary if disclosed, included and excluded keywords, and stated work-authorization or visa requirements. Do not assume an undisclosed salary or sponsorship; mark it unknown. Verify each listing's current status where possible and mark uncertain status clearly. Deduplicate the same vacancy across platforms and prefer the original company application link when available.

Present results with job title, company, location and work arrangement when known, posting date and salary when disclosed, a brief relevance reason, source and direct application link, and verification status. Cite the relevant source for each listing. Never invent details or imply a job is open when its status cannot be checked. This is a web-search workflow: do not add application tracking, scoring, or other modules unless requested.

## Business online presence

For each business, look for relevant public profiles and directories beyond fixed examples, adapting searches to country, city and industry. Examples include IndiaMART and Justdial for India, and BBB and Hotfrog for the United States, plus any other relevant platforms discovered. Match the business identity and location before associating a listing. Record each verified platform name and URL in directoryListings, one per line using `Platform | https://listing-url`. Record accessible website and social profile links in their respective fields; leave unknowns blank. Report sources checked or inaccessible, never claim a search found every listing, and do not infer registration, absence, or account ownership without evidence. Before saving each lead, ask the user to confirm it and choose its category. The browser dashboard requires manual import or entry; it does not automatically sync chat results.

For each business, summarize potential operational gaps in `possibleGaps`, distinguish sourced complaints from unverified hypotheses, cite evidence and suggest a relevant solution in `opportunity`. Do not assume a business lacks automation merely because it is not visible.

## Outreach drafts

Prepare a personalized draft in `outreachMessage` for each business lead using its verified details and a relevant possible improvement. For Gujarat, use Gujarati script; for South Indian states use English; for other Indian states use Hindi. If the location or language is unclear, ask rather than assume. The user's explicit language preference overrides these defaults. Keep allegations tentative and do not invent facts. Show the draft for the user's review; never send messages without explicit authorization. The dashboard saves the draft only on manual entry or import, not automatically from chat.

For every outreachMessage, provide a concise accurate English summary in outreachEnglishSummary. Do not add claims absent from the message.
