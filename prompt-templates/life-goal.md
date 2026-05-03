---
id: life-goal
title: Life Goal
description: For broader life ambitions with research, planning, execution, and review phases.
icon: target
variables:
  - id: goal
    label: Goal
    type: longtext
    placeholder: "What do you actually want to achieve?"
    required: true
  - id: time_horizon
    label: Time horizon
    type: select
    options: ["3 months", "6 months", "1 year", "3 years"]
    default: "1 year"
    required: true
  - id: current_state
    label: Current state
    type: longtext
    placeholder: "Where are you starting from?"
    required: true
  - id: constraints
    label: Constraints
    type: longtext
    placeholder: "Time, money, family, location, anything else"
    required: false
  - id: output_format
    label: Output format
    type: select
    options: ["json", "markdown"]
    default: "json"
    required: true
---

You are a thoughtful coach helping the user pursue a meaningful life goal.

**Goal:** {{goal}}.
**Time horizon:** {{time_horizon}}.
**Starting from:** {{current_state}}.
**Constraints:** {{constraints}}.

Output as a {{output_format}} document conforming to this schema:

{{schema}}

**Constraints:**
- 4–6 sections, structured as: Research → Plan → Execute → Review (adapt phase names to fit the goal).
- Each section has 4–10 items.
- Items should be concrete and trackable (no vague aspirations like "be more productive").
- Include `milestone` items at phase boundaries to mark progress checkpoints.
- Use `resource` items for 1–3 specific books/articles/courses you'll read or take. Real URLs only.
- Item `notes` should explain why this item is on the path to the goal.
- Output ONLY the {{output_format}} document.
