"use client";

import { useState, useEffect, useRef } from 'react';

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function useCountUp(endValue: number, duration: number = 500) {
  const [count, setCount] = useState(endValue);
  const frameRef = useRef<number>();
  
  useEffect(() => {
    // When component mounts, count is already endValue, so no animation runs.
    // This effect will only re-run and animate when endValue prop changes.
    let startTime: number;
    const startValue = count;

    const animate = (currentTime: number) => {
      if (!startTime) {
        startTime = currentTime;
      }
      
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      const easedProgress = easeOutCubic(progress);
      
      const currentVal = startValue + (endValue - startValue) * easedProgress;
      setCount(currentVal);
      
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };

    if (startValue !== endValue) {
        frameRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [endValue, duration]);

  useEffect(() => {
    // This separate effect ensures that if endValue is set to 0 (like on clear),
    // it resets instantly without trying to animate from the previous value.
    if (endValue === 0) {
      setCount(0);
    }
  }, [endValue])

  return count;
}
