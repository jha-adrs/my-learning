export const JSON_SCHEMA_TEXT = `\
{
  "schema_version": "1",
  "track": {
    "title": "string (required, ≤200)",
    "description": "markdown (optional)",
    "tags": ["string ≤40, lowercased on import"],
    "sections": [
      {
        "title": "string (required, ≤200)",
        "description": "markdown (optional)",
        "items": [
          {
            "title": "string (required, ≤300)",
            "type": "task | resource | milestone | note (optional)",
            "notes": "markdown (optional)",
            "url": "URL (required if type='resource')",
            "due_date": "YYYY-MM-DD (optional)",
            "links": [{"url": "URL", "title": "string (optional)"}]
          }
        ]
      }
    ]
  }
}
`;

export const MARKDOWN_SCHEMA_TEXT = `\
<!-- my-learning v1 -->

# Track Title

Description paragraphs.

\\\`tags: a, b, c\\\`

## Section Title

Section description.

- [ ] Item title \\\`type:task due:2026-05-01\\\`

  Item notes (markdown, indented under bullet).

  - Reference: https://url.test — Optional title

- [ ] [Resource Title](https://url.test) \\\`type:resource\\\`
`;

export function schemaTextFor(format: 'json' | 'markdown'): string {
  return format === 'json' ? JSON_SCHEMA_TEXT : MARKDOWN_SCHEMA_TEXT;
}
