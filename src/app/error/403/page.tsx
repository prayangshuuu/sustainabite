// src/app/error/403/page.tsx
import { ErrorDisplay } from '@/components/layout/ErrorDisplay';

export default function ForbiddenPage() {
  return (
    <ErrorDisplay
      statusCode={403}
      title="Permission Denied"
      message="You are not authorized to access this page. This area is restricted to administrators."
    />
  );
}