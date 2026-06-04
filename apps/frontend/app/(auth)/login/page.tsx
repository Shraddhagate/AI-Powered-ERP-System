'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api';
import { loginSchema, LoginInput } from '@/lib/validations';
import { useAuthStore } from '@/stores/auth.store';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    watch,
  } = useForm<LoginInput>({ 
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data: any) => {
      console.log('Login success, response:', data);
      
      // Handle both wrapped and unwrapped response
      const token = data?.accessToken || data?.data?.accessToken || data;
      
      if (!token) {
        setError('No token received from server');
        console.error('No token in response:', data);
        return;
      }

      console.log('Setting auth with token:', token.substring(0, 20) + '...');
      setAuth(token, { id: 'temp', email: formData.email, firstName: '', lastName: '', role: 'EMPLOYEE', tenantId: '' });
      
      // Fetch profile after setting token
      try {
        const profile = await authApi.getProfile() as any;
        console.log('Profile loaded:', profile);
        setAuth(token, profile);
      } catch (e) {
        console.error('Profile fetch error:', e);
        // Still proceed to dashboard even if profile fails
      }
      
      console.log('Redirecting to dashboard...');
      router.push('/dashboard');
    },
    onError: (err: any) => {
      console.error('Login error details:', err);
      setError(typeof err === 'string' ? err : err?.message || 'Login failed');
    },
  });

  const formData = watch();
  const canSubmit = isValid && !loginMutation.isPending;

  const handleFormSubmit = handleSubmit((data) => {
    console.log('Submitting login:', data);
    loginMutation.mutate(data);
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-blue-900">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Amdox ERP</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your workspace</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Workspace</label>
            <input
              {...register('tenantSlug')}
              placeholder="acme"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.tenantSlug && (
              <p className="mt-1 text-xs text-red-500">{errors.tenantSlug.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              {...register('email')}
              type="email"
              placeholder="you@company.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input
              {...register('password')}
              type="password"
              placeholder="••••••••"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-full py-2.5 ${
              canSubmit
                ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                : 'bg-gray-400 cursor-not-allowed'
            } text-white font-medium rounded-lg transition-colors text-sm`}
          >
            {loginMutation.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                Signing in...
              </span>
            ) : (
              'Sign in'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-600">
          Don't have an account?{' '}
          <Link href="/register" className="text-blue-600 hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
