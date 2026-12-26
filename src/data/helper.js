// data/helper.js
const EASE = [0.22, 1, 0.36, 1];
const DELAY = 0.3;

const SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 18,
  mass: 0.8,
};

export const containerVariant = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.48,
    },
  },
};

export const cardVariant = {
  hidden: { opacity: 0, y: 34 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: EASE,
    },
  },
};

export const bottomToTop = {
  hidden: { opacity: 0, y: 46 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      delay: DELAY,
      ease: EASE,
    },
  },
};

export const leftToRight = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: EASE,
    },
  },
};

export const rightToLeft = {
  hidden: { opacity: 0, x: -24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: EASE,
    },
  },
};

export const wordVariant = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: EASE,
    },
  },
};

export const springReveal = {
  hidden: { opacity: 0, y: -28, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING,
      delay: 0.15,
    },
  },
};

export const springRevealStagger = {
  hidden: { opacity: 0, y: -28, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING,
      delay: 0.15,
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

export const springChild = {
  hidden: { opacity: 0, y: -14, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING,
  },
};

export const springPopUp = {
  hidden: { opacity: 0, y: -28, scale: 0.92 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      ...SPRING,
      delay: 0.15,
    },
  },
};

export const springRevealVariant = {
  variants: springRevealStagger,
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: "some" },
};

export const hVariant = {
  variants: bottomToTop,
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: "some" },
};

export const contVariant = {
  variants: containerVariant,
  initial: "hidden",
  whileInView: "visible",
  viewport: { once: true, amount: 0.25 },
};