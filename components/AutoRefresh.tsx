'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
/** Pulls fresh data from the server every minute while the tab is visible. */
export default function AutoRefresh({ every = 60000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const id = setInterval(() => { if (document.visibilityState === 'visible') router.refresh(); }, every);
    return () => clearInterval(id);
  }, [router, every]);
  return null;
}
