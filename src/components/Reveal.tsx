'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduce) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, visible };
}

interface RevealProps {
  as?: 'div' | 'section' | 'details';
  id?: string;
  className?: string;
  open?: boolean;
  children: ReactNode;
}

export function Reveal({ as = 'div', id, className = '', open, children }: RevealProps) {
  const { ref, visible } = useReveal<HTMLElement>();
  const classes = `reveal${visible ? ' visible' : ''}${className ? ` ${className}` : ''}`;

  if (as === 'section') {
    return (
      <section ref={ref as React.RefObject<HTMLElement>} id={id} className={classes}>
        {children}
      </section>
    );
  }

  if (as === 'details') {
    return (
      <details
        ref={ref as React.RefObject<HTMLDetailsElement>}
        id={id}
        className={classes}
        open={open}
      >
        {children}
      </details>
    );
  }

  return (
    <div ref={ref as React.RefObject<HTMLDivElement>} id={id} className={classes}>
      {children}
    </div>
  );
}

interface RevealLinkProps {
  href: string;
  className?: string;
  external?: boolean;
  children: ReactNode;
}

export function RevealLink({ href, className = '', external = false, children }: RevealLinkProps) {
  const { ref, visible } = useReveal<HTMLAnchorElement>();
  const classes = `reveal${visible ? ' visible' : ''}${className ? ` ${className}` : ''}`;

  if (external) {
    return (
      <a ref={ref} href={href} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link ref={ref} href={href} className={classes}>
      {children}
    </Link>
  );
}
