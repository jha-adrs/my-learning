import { useReducer } from 'react';
import { useNavigate } from 'react-router-dom';
import { TemplatePicker } from '../components/import/TemplatePicker';
import { VariablesForm } from '../components/import/VariablesForm';
import { PromptPreview } from '../components/import/PromptPreview';
import { ResponsePaster } from '../components/import/ResponsePaster';
import { templates as templatesApi } from '../api/templates';
import { Button } from '../components/ui/button';

type Template = Awaited<ReturnType<typeof templatesApi.list>>[number];

type State =
  | { step: 'pick' }
  | { step: 'vars'; template: Template }
  | { step: 'prompt'; template: Template; values: Record<string, string | number>; prompt: string }
  | { step: 'paste'; defaultFormat: 'json' | 'markdown' };

type Action =
  | { type: 'pick'; template: Template | null }
  | { type: 'vars-back' }
  | { type: 'vars-submit'; template: Template; values: Record<string, string | number>; prompt: string }
  | { type: 'prompt-back' }
  | { type: 'prompt-next' }
  | { type: 'paste-back' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'pick':
      return action.template === null ? { step: 'paste', defaultFormat: 'json' } : { step: 'vars', template: action.template };
    case 'vars-back':
      return { step: 'pick' };
    case 'vars-submit':
      return { step: 'prompt', template: action.template, values: action.values, prompt: action.prompt };
    case 'prompt-back':
      return state.step === 'prompt' ? { step: 'vars', template: state.template } : state;
    case 'prompt-next':
      return state.step === 'prompt'
        ? { step: 'paste', defaultFormat: (state.values.output_format as 'json' | 'markdown') ?? 'json' }
        : state;
    case 'paste-back':
      return { step: 'pick' };
  }
}

function Stepper({ step }: { step: State['step'] }) {
  const steps: Array<{ id: State['step']; label: string }> = [
    { id: 'pick', label: '1. Template' },
    { id: 'vars', label: '2. Variables' },
    { id: 'prompt', label: '3. Prompt' },
    { id: 'paste', label: '4. Response' },
  ];
  const idx = steps.findIndex((s) => s.id === step);
  return (
    <ol className="flex gap-2 text-sm">
      {steps.map((s, i) => (
        <li key={s.id} className={`px-3 py-1 rounded ${i <= idx ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {s.label}
        </li>
      ))}
    </ol>
  );
}

export default function ImportWizardPage() {
  const [state, dispatch] = useReducer(reducer, { step: 'pick' });
  const nav = useNavigate();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">New Track</h1>
        <Button variant="ghost" onClick={() => nav('/')}>Cancel</Button>
      </div>
      <Stepper step={state.step} />

      {state.step === 'pick' && <TemplatePicker onPick={(t) => dispatch({ type: 'pick', template: t })} />}

      {state.step === 'vars' && (
        <VariablesForm
          variables={state.template.variables as never}
          onBack={() => dispatch({ type: 'vars-back' })}
          onSubmit={async (values) => {
            const fmt = (values.output_format as 'json' | 'markdown') ?? 'json';
            const r = await templatesApi.render(state.template.id, { ...values, output_format: fmt });
            dispatch({ type: 'vars-submit', template: state.template, values, prompt: r.prompt });
          }}
        />
      )}

      {state.step === 'prompt' && (
        <PromptPreview
          prompt={state.prompt}
          onBack={() => dispatch({ type: 'prompt-back' })}
          onNext={() => dispatch({ type: 'prompt-next' })}
        />
      )}

      {state.step === 'paste' && (
        <ResponsePaster
          defaultFormat={state.defaultFormat}
          onBack={() => dispatch({ type: 'paste-back' })}
        />
      )}
    </div>
  );
}
