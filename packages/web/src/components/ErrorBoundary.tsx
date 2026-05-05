import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './ui/button';

interface Props { children: ReactNode; }
interface State { error: Error | null; }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { /* could send telemetry here */ }
  reset = () => this.setState({ error: null });
  render() {
    if (this.state.error) {
      return (
        <div className="grid min-h-screen place-items-center p-4">
          <div className="max-w-md text-center space-y-3">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-sm text-muted-foreground">{this.state.error.message}</p>
            <div className="flex gap-2 justify-center">
              <Button onClick={this.reset}>Try again</Button>
              <Button variant="ghost" onClick={() => (window.location.href = '/')}>Go home</Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
