import { useEffect, useRef } from 'react';
import lottie, { AnimationItem } from 'lottie-web';
import { LOTTIE_DATA, LottieKey } from '../data/lottie';

interface LottieIconProps {
  name: LottieKey;
  loop?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function LottieIcon({ name, loop = true, className = '', style }: LottieIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let anim: AnimationItem | null = null;
    try {
      anim = lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop,
        autoplay: true,
        animationData: JSON.parse(JSON.stringify(LOTTIE_DATA[name])),
      });
    } catch {
      // Fail gracefully
    }
    return () => {
      if (anim) anim.destroy();
    };
  }, [name, loop]);

  return <div ref={containerRef} className={className} style={style} />;
}
