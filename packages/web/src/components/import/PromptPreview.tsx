import { useState } from 'react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Copy, Check } from 'lucide-react';

interface Props {
  prompt: string;
  onBack: () => void;
  onNext: () => void;
}

export function PromptPreview({ prompt, onBack, onNext }: Props) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Copy this prompt</h2>
      <p className="text-sm text-muted-foreground">
        Paste it into ChatGPT, Claude, Gemini, or any other LLM. Then come back and paste their response in the next step.
      </p>
      <div className="relative">
        <Textarea readOnly value={prompt} rows={16} className="font-mono text-xs pr-20" />
        <Button
          type="button" size="sm"
          className="absolute top-2 right-2"
          onClick={copy}
        >
          {copied ? <><Check className="h-4 w-4 mr-1" /> Copied</> : <><Copy className="h-4 w-4 mr-1" /> Copy</>}
        </Button>
      </div>
      <div className="flex justify-between">
        <Button type="button" variant="ghost" onClick={onBack}>Back</Button>
        <Button type="button" onClick={onNext}>I have the response →</Button>
      </div>
    </div>
  );
}
