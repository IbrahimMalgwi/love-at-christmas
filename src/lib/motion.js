export const easing = [0.22, 1, 0.36, 1];
export const quick = { duration: 0.2, ease: easing };
export const entrance = { duration: 0.42, ease: easing };

export const fade = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: entrance },
    exit: { opacity: 0, transition: quick },
};

export const rise = {
    ...fade,
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: entrance },
};

export const stagger = {
    visible: { transition: { staggerChildren: 0.075 } },
};

export const viewport = { once: true, amount: 0.2 };
export const press = { whileHover: { y: -2 }, whileTap: { scale: 0.98 } };
