import { useEffect, useState } from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotionConfig } from "framer-motion";

interface CountUpProps {
  value: number;
  format: (value: number) => string;
  duration?: number;
}

export const CountUp = ({ value, format, duration = 0.4 }: CountUpProps) => {
  const reduceMotion = useReducedMotionConfig();
  const motionValue = useMotionValue(value);
  const [actual, setActual] = useState(value);
  useMotionValueEvent(motionValue, "change", setActual);

  useEffect(() => {
    if (reduceMotion) {
      motionValue.jump(value);
      setActual(value);
      return;
    }
    const controls = animate(motionValue, value, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [value, duration, reduceMotion, motionValue]);

  return <>{format(actual)}</>;
};
