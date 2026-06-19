import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface Bubble {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
}

interface BubbleAnimationProps {
  intensity: number;
  liquidHeight: number;
}

export const BubbleAnimation = ({ intensity, liquidHeight }: BubbleAnimationProps) => {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);

  useEffect(() => {
    if (intensity < 5) {
      setBubbles([]);
      return;
    }

    const bubbleCount = Math.floor(intensity / 15) + 1;
    const newBubbles: Bubble[] = [];

    for (let i = 0; i < bubbleCount; i++) {
      newBubbles.push({
        id: Math.random(),
        x: 15 + Math.random() * 70,
        size: 2 + Math.random() * 6,
        duration: 1 + Math.random() * 2,
        delay: Math.random() * 2,
      });
    }

    setBubbles(newBubbles);
  }, [intensity]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full bg-white/40"
          style={{
            left: `${bubble.x}%`,
            bottom: `${100 - liquidHeight}%`,
            width: bubble.size,
            height: bubble.size,
          }}
          animate={{
            y: [-20, -liquidHeight * 0.8],
            opacity: [0, 0.6, 0],
            scale: [0.5, 1, 0.8],
          }}
          transition={{
            duration: bubble.duration,
            delay: bubble.delay,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  );
};
