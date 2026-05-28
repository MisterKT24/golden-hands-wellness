import type { Transition, Variants } from "framer-motion";

export const transitions = {
  soft: { type: "spring", stiffness: 280, damping: 28, mass: 0.7 } as Transition,
  page: { type: "spring", stiffness: 180, damping: 24 } as Transition,
  calm: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } as Transition,
};

export const fadeUp: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: transitions.page },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const stagger: Variants = {
  initial: {},
  animate: { transition: { delayChildren: 0.05, staggerChildren: 0.06 } },
};

export const cardHover = {
  whileHover: { y: -4, transition: transitions.soft },
  whileTap: { y: -2, transition: transitions.soft },
};
