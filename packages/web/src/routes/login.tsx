import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LoginBodySchema } from '@my-learning/shared';
import type { z } from 'zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { auth } from '../api/auth';
import { ApiError } from '../api/client';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useState } from 'react';

type FormValues = z.infer<typeof LoginBodySchema>;

export default function LoginPage() {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(LoginBodySchema),
  });
  const [error, setError] = useState<string | null>(null);
  const nav = useNavigate();
  const [params] = useSearchParams();
  const qc = useQueryClient();

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      await auth.login(values.password);
      qc.setQueryData(['auth-me'], { authenticated: true });
      nav(params.get('next') ?? '/', { replace: true });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) setError('Wrong password.');
      else setError('Login failed. Try again.');
    }
  });

  return (
    <div className="min-h-screen grid place-items-center px-4 relative overflow-hidden">
      <div className="absolute top-8 left-8 label-smallcaps animate-fade-in" style={{ animationDelay: '200ms' }}>
        Vol. I · Issue 001
      </div>
      <div className="absolute bottom-8 right-8 kicker text-xs animate-fade-in" style={{ animationDelay: '300ms' }}>
        a personal commonplace book
      </div>

      <div className="w-full max-w-md space-y-10 animate-fade-up">
        <div className="text-center space-y-3">
          <div className="label-smallcaps">Welcome back</div>
          <h1 className="font-display text-5xl font-medium tracking-tight leading-[0.95]">
            <span className="italic font-light">my</span>-learning
          </h1>
          <p className="kicker text-sm">Sign in to your journal.</p>
        </div>

        <div className="rule-fancy" />

        <form onSubmit={onSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password" className="label-smallcaps">Password</Label>
            <Input
              id="password"
              type="password"
              autoFocus
              {...register('password')}
              className="h-12 text-base"
            />
          </div>
          {error && (
            <p className="text-sm text-destructive font-serif italic" role="alert">{error}</p>
          )}
          <Button type="submit" className="w-full h-12 text-base font-display tracking-wide" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </form>
      </div>
    </div>
  );
}
