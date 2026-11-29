'use client';

import { useEffect } from 'react';
import AOS from 'aos';

export default function AosInitializer() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 30,
      delay: 50,
      debounceDelay: 50,
      throttleDelay: 99,
    });

    // In Next.js App Router, DOMContentLoaded has already fired,
    // so we force an immediate calculation and refresh
    AOS.refreshHard();

    const t1 = setTimeout(() => AOS.refresh(), 100);
    const t2 = setTimeout(() => AOS.refresh(), 500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return null;
}
