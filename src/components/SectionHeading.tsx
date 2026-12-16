import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeadingProps {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  action?: ReactNode;
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  action,
}: SectionHeadingProps) {
  return (
    <Reveal className={`section-heading section-heading--${align} section-heading--${tone}`}>
      <div className="section-heading__lead">
        <p className={`eyebrow${tone === 'dark' ? ' eyebrow--dark' : ''}`}>
          {index && <span className="section-heading__index">{index}</span>}
          {eyebrow}
        </p>
        <h2 className="section-heading__title">{title}</h2>
        {description && <p className="section-heading__desc">{description}</p>}
      </div>
      {action && <div className="section-heading__action">{action}</div>}
    </Reveal>
  );
}
