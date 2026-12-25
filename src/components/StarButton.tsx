import { useState } from 'react';
import { Star } from 'lucide-react';

interface StarButtonProps {
  starred: boolean;
  onToggle: () => void;
  size?: number;
  title?: string;
}

export function StarButton({ starred, onToggle, size = 14, title = 'Toggle Watchlist' }: StarButtonProps) {
  const [bursting, setBursting] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBursting(false);
    requestAnimationFrame(() => setBursting(true));
    onToggle();
    window.setTimeout(() => setBursting(false), 550);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={title}
      aria-label={title}
      className={`star-btn ${starred ? 'starred' : ''} ${bursting ? 'burst' : ''}`}
    >
      <Star size={size} fill={starred ? 'currentColor' : 'none'} strokeWidth={2} />
    </button>
  );
}
