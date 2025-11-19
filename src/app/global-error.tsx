// src/app/global-error.tsx
"use client"; // Error components must be Client Components

import { ErrorDisplay } from '@/components/layout/ErrorDisplay';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // It's still a good practice to log the error for debugging
  console.error(error); 

  return (
    <html>
      <body>
        <ErrorDisplay
          statusCode={500}
          title="Something Went Wrong"
          message="An unexpected error occurred on our end. Our team has been notified. Please try again later."
        />
      </body>
    </html>
  );
}