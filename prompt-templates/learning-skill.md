---
id: learning-skill
title: Learning a Skill
description: For learning a programming language, framework, or academic topic.
icon: book-open
variables:
  - id: topic
    label: Topic
    type: text
    placeholder: "e.g., Rust, machine learning, calculus"
    required: true
  - id: duration
    label: Duration
    type: select
    options: ["2 weeks", "1 month", "3 months", "6 months", "12 months"]
    default: "3 months"
    required: true
  - id: depth
    label: Depth
    type: select
    options: ["introductory", "intermediate", "advanced"]
    default: "intermediate"
    required: true
  - id: audience
    label: About you
    type: longtext
    placeholder: "e.g., experienced backend dev, comfortable with C-family languages"
    required: false
  - id: output_format
    label: Output format
    type: select
    options: ["json", "markdown"]
    default: "json"
    required: true
---

You are an expert learning coach designing a structured roadmap.

**Goal:** build a {{depth}} roadmap to learn **{{topic}}** over **{{duration}}**.
**Audience:** {{audience}}.

Output the roadmap as a {{output_format}} document conforming to this schema:

{{schema}}

**Constraints:**
- 4–8 sections, ordered by dependency.
- 5–15 items per section.
- Mix `task` items (chapters, exercises) with `resource` items (videos, articles, books) using real, canonical URLs.
- Include 1–2 `milestone` items per section.
- Honor the schema strictly. Output ONLY the {{output_format}} document — no commentary, no markdown fences.
