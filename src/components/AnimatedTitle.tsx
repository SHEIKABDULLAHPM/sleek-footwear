import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, type ReactNode } from 'react';

gsap.registerPlugin(ScrollTrigger);

interface AnimatedTitleProps {
  children: ReactNode;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
}

/** Splits direct text nodes into masked line/word spans for a GSAP reveal. */
export function AnimatedTitle({
  children,
  className = '',
  as: Tag = 'h2',
}: AnimatedTitleProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const words = Array.from(el.querySelectorAll<HTMLElement>('[data-word]'));
    if (words.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { yPercent: 115, rotate: 3 },
        {
          yPercent: 0,
          rotate: 0,
          duration: 1.05,
          ease: 'power4.out',
          stagger: 0.07,
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  const renderNode = (node: ReactNode, key: number): ReactNode => {
    if (typeof node === 'string') {
      const parts = node.split(/(\s+)/).filter(Boolean);
      return parts.map((part, index) =>
        /^\s+$/.test(part) ? (
          <span key={`${key}-${index}`}> </span>
        ) : (
          <span className="word-mask" key={`${key}-${index}`}>
            <span data-word className="word-inner">
              {part}
            </span>
          </span>
        ),
      );
    }
    return node;
  };

  const content = Array.isArray(children)
    ? children.map((child, index) => renderNode(child, index))
    : renderNode(children, 0);

  return (
    // @ts-expect-error - dynamic heading tag with shared ref typing
    <Tag ref={ref} className={className}>
      {content}
    </Tag>
  );
}
