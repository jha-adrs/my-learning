import { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import type { BundledLanguage } from 'shiki';

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...(defaultSchema.attributes?.code ?? []), ['className']],
    span: [...(defaultSchema.attributes?.span ?? []), ['className', 'style']],
    pre: [...(defaultSchema.attributes?.pre ?? []), ['className', 'style']],
    a: [...(defaultSchema.attributes?.a ?? []), ['target'], ['rel']],
  },
};

interface Props { content?: string; className?: string; }

export function MarkdownView({ content, className }: Props) {
  if (!content) return null;
  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className ?? ''}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeSanitize, sanitizeSchema]]}
        components={{
          a: ({ href, children, ...rest }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>
          ),
          code: CodeBlock,
        }}
      >{content}</ReactMarkdown>
    </div>
  );
}

function CodeBlock({ className, children, ...rest }: { className?: string; children?: React.ReactNode }) {
  const lang = (className ?? '').replace(/^language-/, '') as BundledLanguage | '';
  const [html, setHtml] = useState<string | null>(null);
  useEffect(() => {
    if (!lang) return;
    let cancelled = false;
    (async () => {
      try {
        const { codeToHtml } = await import('shiki');
        const out = await codeToHtml(String(children), { lang, theme: 'github-dark' });
        if (!cancelled) setHtml(out);
      } catch {
        // unknown language — fall back to plain
      }
    })();
    return () => { cancelled = true; };
  }, [lang, children]);
  if (html) return <div className="rounded bg-zinc-900 p-3 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
  return <code className={className} {...rest}>{children}</code>;
}
