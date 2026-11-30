import React, { useRef } from 'react';

interface BentoCardProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  id?: string;
  as?: 'div' | 'section' | 'article' | 'footer';
  onClick?: () => void;
}

export const BentoCard: React.FC<BentoCardProps> = ({
  children,
  className = '',
  delayMs = 0,
  id,
  as: Component = 'div',
  onClick,
}) => {
  const cardRef = useRef<HTMLElement | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mouse-x', `${x}px`);
    el.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <Component
      ref={cardRef as React.Ref<never>}
      id={id}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`bento-card rounded-2xl animate-fade-up ${className}`}
    >
      <div className="relative z-10 h-full w-full">{children}</div>
    </Component>
  );
};
