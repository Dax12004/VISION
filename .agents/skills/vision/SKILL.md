---
name: vision
description: Research and qualify business leads for a user-selected niche and location. Use when the user says Vision activate, Vision start, or asks for VISION lead research.
---

# VISION

Ask for the niche and location if missing. Use the current request without relying on prior chat memory. Default to 10 leads if no count is supplied. Ask before assuming a country when location is unclear.

Research public business information with available search or browser tools. Prioritize active businesses with a visible need for website, enquiry handling, follow-up or CRM automation. Check official websites and relevant directories such as BBB for US businesses or IndiaMART for Indian businesses when accessible. Record source URLs and the date checked. Distinguish observed gaps from hypotheses. An absent visible widget does not prove the company has no automation. Never invent contact details, reviews, revenue, or decision makers.

Return a table and optionally save JSON in data/leads.json with objects containing name, niche, city, website, contact, evidence, opportunity, source, checked, status. Use status New for new leads. Deduplicate by website or business name and city. Preserve existing records unless asked to replace them. The dashboard imports this JSON manually.

For outreach drafts use the business-specific evidence and the user's language. Do not send messages without explicit authorization. Respect platform access restrictions and stop when blocked. Agent Reach is optional if installed and permitted. Its supplied skill is under .agents/skills/agent-reach.
