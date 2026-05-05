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
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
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
    <div className="grid min-h-screen place-items-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader><CardTitle>Sign in</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" autoFocus {...register('password')} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
