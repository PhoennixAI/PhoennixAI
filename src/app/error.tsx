'use client';

import React, { useEffect } from 'react';
import ErrorPageView from '@/components/ErrorPageView';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[App Error Boundary]', error);
  }, [error]);

  const refId = error.digest
    ? `ERR-500-${error.digest.slice(0, 6).toUpperCase()}`
    : 'ERR-500-8F2A';

  return <ErrorPageView code="500" referenceId={refId} onRetry={reset} />;
}
