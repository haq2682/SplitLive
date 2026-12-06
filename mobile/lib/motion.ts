import { Easing, ReduceMotion } from 'react-native-reanimated';

// Springs from CLAUDE.md section 9 (apple-design). Reduce motion makes them jump to the end
export const spring = { duration: 350, dampingRatio: 1, reduceMotion: ReduceMotion.System } as const;
export const springBounce = { duration: 300, dampingRatio: 0.8, reduceMotion: ReduceMotion.System } as const;
export const easeOut = Easing.bezier(0.23, 1, 0.32, 1);

// Where a flicked finger would come to rest (Apple's exponential decay)
export function project(velocity: number, rate = 0.998) {
  'worklet';
  return ((velocity / 1000) * rate) / (1 - rate);
}

// The further past an edge, the less the element follows
export function rubberband(overshoot: number, dimension: number, constant = 0.55) {
  'worklet';
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
