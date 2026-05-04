'use client';

import { useEffect, useRef, useState } from 'react';

export default function HomeCounter({ target, suffix = '', prefix = '' }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || started.current) return;
        started.current = true;

        const targetValue = Number.parseFloat(String(target).replace(/[^\d.]/g, '')) || 0;
        const duration = 1400;
        const startedAt = performance.now();

        function tick(now) {
          const progress = Math.min((now - startedAt) / duration, 1);
          const nextValue = targetValue * progress;
          setValue(progress === 1 ? targetValue : nextValue);
          if (progress < 1) requestAnimationFrame(tick);
        }

        requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);

  const numericTarget = Number.parseFloat(String(target));
  const formatted = Number.isInteger(numericTarget)
    ? Math.floor(value).toLocaleString()
    : value.toFixed(1);

  return <span ref={ref}>{`${prefix}${formatted}${suffix}`}</span>;
}
