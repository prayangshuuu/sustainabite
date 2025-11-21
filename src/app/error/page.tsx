// src/app/error/page.tsx
"use client";

import { ErrorDisplay } from '@/components/layout/ErrorDisplay';
import { Button } from '@/components/retroui/Button';
import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const errorMessage = error?.message || "An unexpected error occurred. Please try again.";
  
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <ErrorDisplay
          statusCode={500}
          title="Something Went Wrong"
          message={errorMessage}
        />
        <div className="flex gap-4 justify-center">
          <Button
            onClick={reset}
            className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md"
          >
            <ArrowLeft className="mr-2 w-4 h-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button
              variant="outline"
              className="border-2 border-border rounded-none font-bold shadow-md"
            >
              <Home className="mr-2 w-4 h-4" />
              Go Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

