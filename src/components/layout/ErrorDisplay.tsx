// src/components/layout/ErrorDisplay.tsx
import Link from 'next/link';
import { Button } from '@/components/retroui/Button';
import { 
    AlertTriangle, 
    ShieldAlert, 
    ServerCrash, 
    ArrowLeft, 
    Clock, 
    CloudOff, 
    Ban, 
    ThumbsDown,
    Unplug
} from 'lucide-react';

interface ErrorDisplayProps {
  title?: string;
  message?: string;
  statusCode: number;
}

const getErrorDetails = (statusCode: number) => {
    switch (statusCode) {
        case 400:
            return {
                icon: <ThumbsDown className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Bad Request",
                defaultMessage: "The server could not understand the request due to invalid syntax."
            };
        case 401:
            return {
                icon: <ShieldAlert className="w-16 h-16 text-destructive" />,
                defaultTitle: "Unauthorized",
                defaultMessage: "Authentication is required and has failed or has not yet been provided."
            };
        case 403:
            return {
                icon: <Ban className="w-16 h-16 text-destructive" />,
                defaultTitle: "Forbidden",
                defaultMessage: "You do not have permission to access this resource."
            };
        case 404:
            return {
                icon: <AlertTriangle className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Page Not Found",
                defaultMessage: "The page you are looking for does not exist or has been moved."
            };
        case 405:
            return {
                icon: <ThumbsDown className="w-16 h-16 text-destructive" />,
                defaultTitle: "Method Not Allowed",
                defaultMessage: "This action is not permitted for the requested resource."
            };
        case 408:
            return {
                icon: <Clock className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Request Timeout",
                defaultMessage: "The server timed out waiting for the request. Please try again."
            };
        case 409:
            return {
                icon: <AlertTriangle className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Conflict",
                defaultMessage: "There was a conflict with the current state of the resource."
            };
        case 415:
             return {
                icon: <ThumbsDown className="w-16 h-16 text-destructive" />,
                defaultTitle: "Unsupported Media Type",
                defaultMessage: "The request payload format is not supported by the server."
            };
        case 429:
            return {
                icon: <Clock className="w-16 h-16 text-yellow-500" />,
                defaultTitle: "Too Many Requests",
                defaultMessage: "You've sent too many requests in a short period. Please wait a moment."
            };
        case 500:
            return {
                icon: <ServerCrash className="w-16 h-16 text-red-600" />,
                defaultTitle: "Internal Server Error",
                defaultMessage: "Something went wrong on our end. We are looking into it."
            };
        case 502:
            return {
                icon: <CloudOff className="w-16 h-16 text-red-600" />,
                defaultTitle: "Bad Gateway",
                defaultMessage: "We're having trouble connecting to a service. Please try again in a few moments."
            };
        case 503:
            return {
                icon: <Unplug className="w-16 h-16 text-red-600" />,
                defaultTitle: "Service Unavailable",
                defaultMessage: "The service is temporarily unavailable, likely for maintenance or due to overload."
            };
        case 504:
            return {
                icon: <Clock className="w-16 h-16 text-red-600" />,
                defaultTitle: "Gateway Timeout",
                defaultMessage: "A service we depend on did not respond in time. Please try again."
            };
        default:
            return {
                icon: <ServerCrash className="w-16 h-16 text-red-600" />,
                defaultTitle: "An Error Occurred",
                defaultMessage: "Something unexpected happened. We're looking into it."
            };
    }
}

export function ErrorDisplay({ title, message, statusCode }: ErrorDisplayProps) {
  const details = getErrorDetails(statusCode);

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
      <div className="w-full max-w-lg text-center p-8 border-2 border-border bg-card shadow-lg rounded-none">
        <div className="mb-6 flex justify-center">
            {details.icon}
        </div>
        <h1 className="text-4xl font-head font-bold text-foreground mb-2">
            {title || details.defaultTitle}
        </h1>
        <p className="text-lg text-muted-foreground mb-8">
            {message || details.defaultMessage}
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/dashboard">
                <Button className="w-full border-2 border-border rounded-none font-bold bg-background text-foreground shadow-md hover:shadow-lg transition-all">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Go to Dashboard
                </Button>
            </Link>
            <Link href="/">
                <Button variant="outline" className="w-full border-2 border-border rounded-none font-bold bg-primary text-primary-foreground shadow-md hover:shadow-lg transition-all">
                    Go to Homepage
                </Button>
            </Link>
        </div>
      </div>
    </div>
  );
}