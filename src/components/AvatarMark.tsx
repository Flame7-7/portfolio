import React from 'react';

interface AvatarMarkProps {
  size?: number;
  className?: string;
}

/**
 * Custom crisp pixel/line-art developer avatar mark for Ayush Kashyap.
 */
export const AvatarMark: React.FC<AvatarMarkProps> = ({
  size = 24,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {/* Rounded Obsidian Frame */}
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="6"
        fill="#141418"
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.2"
      />
      {/* Stylized Pixel Hair / Brow */}
      <rect x="7" y="5" width="10" height="2" rx="0.5" fill="#FAFAFA" />
      <rect x="6" y="7" width="2" height="2" fill="#FAFAFA" />
      <rect x="16" y="7" width="2" height="2" fill="#FAFAFA" />
      {/* Minimalist Visor Glasses */}
      <rect x="6" y="10" width="5" height="3.5" rx="1" fill="#FAFAFA" />
      <rect x="13" y="10" width="5" height="3.5" rx="1" fill="#FAFAFA" />
      <rect x="11" y="11.2" width="2" height="1" fill="rgba(255,255,255,0.65)" />
      {/* Subtle Accent Pixel Eye Glint */}
      <rect x="7.5" y="11" width="1.5" height="1.5" fill="var(--accent)" />
      <rect x="14.5" y="11" width="1.5" height="1.5" fill="var(--accent)" />
      {/* Minimalist Collar / Smile Mark */}
      <path
        d="M9.5 16.5C10.5 17.5 13.5 17.5 14.5 16.5"
        stroke="#8E8E98"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
};
