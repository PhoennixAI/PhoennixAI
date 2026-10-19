'use client';

import { useEffect } from 'react';
import AOS from 'aos';

export default function AosInitializer() {
  useEffect(() => {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 50,
      delay: 50,
    });
    
    // Refresh AOS when window resizes or DOM updates
    const handleResize = () => {
      AOS.refresh();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return null;
}
