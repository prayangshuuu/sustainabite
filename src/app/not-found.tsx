// src/app/not-found.tsx
import { ErrorDisplay } from '@/components/layout/ErrorDisplay';

// This file is automatically rendered by Next.js when a route is not found.
export default function NotFoundPage() {
  return (
    <ErrorDisplay
      statusCode={404}
      title="Page Not Found"
      message="Sorry, the page you are looking for could not be found. It might have been moved or deleted."
    />
  );
}