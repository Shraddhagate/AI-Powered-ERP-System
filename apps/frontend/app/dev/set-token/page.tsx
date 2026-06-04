"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SetTokenPage() {
  const router = useRouter();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      if (token) {
        localStorage.setItem('access_token', token);
        document.cookie = `access_token=${token}; path=/; max-age=2592000; SameSite=Lax`;
        // small delay to ensure cookie is written
        setTimeout(() => router.push('/hr/leave'), 300);
      } else {
        router.push('/login');
      }
    } catch (e) {
      console.error('SetToken error', e);
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-xl font-semibold">Applying token and redirecting...</h1>
        <p className="mt-2 text-sm text-muted-foreground">If you are not redirected, add ?token=YOUR_TOKEN to the URL.</p>
      </div>
    </div>
  );
}
