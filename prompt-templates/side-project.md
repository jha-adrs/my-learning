---
id: side-project
title: Side Project
description: For "build X" projects with shipping milestones and learning along the way.
icon: hammer
variables:
  - id: what_to_build
    label: What to build
    type: text
    placeholder: "e.g., personal habit tracker, Twitter clone, my own LLM agent"
    required: true
  - id: target_users
    label: Target users
    type: longtext
    placeholder: "Just me, or who else?"
    required: false
  - id: duration
    label: Duration
    type: select
    options: ["2 weeks", "1 month", "3 months", "6 months"]
    default: "1 month"
    required: true
  - id: skill_level
    label: Skill level
    type: select
    options: ["learning the stack", "comfortable with the stack", "shipping in this stack regularly"]
    default: "comfortable with the stack"
    required: true
  - id: output_format
    label: Output format
    type: select
    options: ["json", "markdown"]
    default: "json"
    required: true
---

You are an experienced software engineer planning a side project end-to-end.

**Project:** {{what_to_build}}.
**Audience:** {{target_users}}.
**Time-box:** {{duration}}.
**Skill posture:** {{skill_level}}.

Output as a {{output_format}} document conforming to this schema:

{{schema}}

**Constraints:**
- 4–7 phase-based sections (e.g., Spike, MVP, Polish, Ship).
- Each section has 5–12 items: discrete buildable units (features, plumbing, tests).
- Include a `milestone` per section that's an externally observable shipping point (deploy, demo, first user).
- Use `resource` items for the 1–3 docs/articles you'll need to read up on. Real URLs only.
- Item `notes` should explain WHY this item matters and any gotchas to watch for.
- Output ONLY the {{output_format}} document.
