import { useEffect, useState } from 'react';

/** Scales the phone down so it sits next to the text, and further on short viewports. The content doesn't reflow. */
export function useFitScale(height = 812, reserve = 80, max = 0.88) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(max, (window.innerHeight - reserve) / height, (window.innerWidth - 32) / 375));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [height, reserve, max]);
  return scale;
}
