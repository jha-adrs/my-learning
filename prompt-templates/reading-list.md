---
id: reading-list
title: Reading List
description: For working through a curated set of books, papers, or articles on a topic.
icon: book
variables:
  - id: topic
    label: Topic
    type: text
    placeholder: "e.g., distributed systems, post-WWII history, behavioral economics"
    required: true
  - id: target_count
    label: Target count
    type: number
    placeholder: "How many items total?"
    default: 12
    required: true
  - id: depth
    label: Depth
    type: select
    options: ["introductory", "intermediate", "advanced"]
    default: "intermediate"
    required: true
  - id: time_per_week
    label: Time per week
    type: text
    placeholder: "e.g., 3 hours"
    required: false
  - id: output_format
    label: Output format
    type: select
    options: ["json", "markdown"]
    default: "json"
    required: true
---

You are a knowledgeable curator building a focused reading list.

**Topic:** {{topic}}.
**Depth:** {{depth}}.
**Target count:** {{target_count}} items.
**Time available:** {{time_per_week}} per week.

Output as a {{output_format}} document conforming to this schema:

{{schema}}

**Constraints:**
- Group items into 2–5 sections by sub-topic or chronological ordering.
- Each item is a `resource` with a real, canonical URL (publisher's page, arXiv, author site).
- Include a mix of formats: books, papers, long-form articles. Avoid podcasts and videos.
- Item `notes` should be a 1–2 sentence summary of why this item matters and what to look for.
- Use `milestone` items sparingly to mark consolidation points (e.g., write a book report).
- Output ONLY the {{output_format}} document.
