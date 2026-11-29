'use client';

import React, { useEffect } from 'react';
import '@/styles/globals.css';
import ErrorPageView from '@/components/ErrorPageView';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Global Error Boundary]', error);
  }, [error]);

  const refId = error.digest
    ? `ERR-500-${error.digest.slice(0, 6).toUpperCase()}`
    : 'ERR-500-8F2A';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>500 — Internal Server Error | PhoennixAI</title>
      </head>
      <body suppressHydrationWarning>
        <ErrorPageView code="500" referenceId={refId} onRetry={reset} />
      </body>
    </html>
  );
}
