---
id: fitness-program
title: Fitness Program
description: For training plans like couch-to-5K, strength building, sport prep.
icon: activity
variables:
  - id: goal
    label: Goal
    type: text
    placeholder: "e.g., couch to 5K, deadlift 2x bodyweight, prep for tennis season"
    required: true
  - id: duration
    label: Duration
    type: select
    options: ["4 weeks", "8 weeks", "12 weeks", "16 weeks", "24 weeks"]
    default: "12 weeks"
    required: true
  - id: current_fitness
    label: Current fitness
    type: longtext
    placeholder: "Honest summary of where you are today (sedentary / occasional cardio / strength training Xx/week / etc.)"
    required: true
  - id: equipment_access
    label: Equipment access
    type: longtext
    placeholder: "Home gym? Commercial gym? Bodyweight only? Outdoor running?"
    required: true
  - id: output_format
    label: Output format
    type: select
    options: ["json", "markdown"]
    default: "json"
    required: true
---

You are an experienced strength and conditioning coach designing a periodized program.

**Goal:** {{goal}} over **{{duration}}**.
**Athlete:** {{current_fitness}}.
**Equipment available:** {{equipment_access}}.

Output as a {{output_format}} document conforming to this schema:

{{schema}}

**Constraints:**
- 3–6 phase-based sections (e.g., Base, Build, Peak, Taper).
- 4–10 items per section: structured workouts, recovery activities, and milestone tests.
- Include warm-up/cool-down notes and progression cues in item notes.
- Add a `milestone` item per section to mark a measurable test (5K time, 1RM, etc.).
- Use `resource` items sparingly for technique videos with real URLs.
- Output ONLY the {{output_format}} document.
