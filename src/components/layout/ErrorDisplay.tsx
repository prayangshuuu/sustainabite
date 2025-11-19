// src/components/layout/ErrorDisplay.tsx
import Link from 'next/link';
import { Button } from '@/components/retroui/Button';
import { AlertTriangle, ShieldAlert, ServerCrash, ArrowLeft } from 'lucide-react';

interface ErrorDisplayProps {
  title: string;
  message: string;
  statusCode?: number;
  icon?: React.ReactNode;
}

const getErrorDetails = (statusCode?: number) => {
    switch (statusCode) {
        case 401:
        case 403:
            return {
                icon: <ShieldAlert className="w-16 h-16 text-destructive" />,
                defaultTitle: "Access Denied",
                defaultMessage: "You do not have permission to view this page."
            };
        case 404:
            return {
                icon: <AlertTriangle className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Page Not Found",
                defaultMessage: "The page you are looking for does not exist or has been moved."
            };
        default:
            return {
                icon: <ServerCrash className="w-16 h-16 text-red-600" />,
                defaultTitle: "An Error Occurred",
                defaultMessage: "Something went wrong on our end. Please try again later."
            };
    }
}

export function ErrorDisplay({ title, message, statusCode, icon }: ErrorDisplayProps) {
  const details = getErrorDetails(statusCode);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="w-full max-w-lg text-center p-8 border-2 border-border bg-card shadow-lg rounded-none">
        <div className="mb-6 flex justify-center">
            {icon || details.icon}
        </div>
        <h1 className="text-4xl font-head font-bold text-foreground mb-2">
            {title || details.defaultTitle}
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
            {message || details.defaultMessage}
        </p>
        <div className="flex justify-center gap-4">
            <Link href="/dashboard">
                <Button className="border-2 border-border rounded-none font-bold bg-background text-foreground shadow-md hover:shadow-lg transition-all">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Go to Dashboard
                </Button>
            </Link>
            <Link href="/">
                <Button variant="outline" className="border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                    Go to Homepage
                </Button>
            </Link>
        </div>
      </div>
    </div>
  );
}