import React from "react";
import { motion } from "framer-motion";

export function AnimatedListItem({
  children,
  index = 0,
  className = "",
  onClick,
  style = {},
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.04, 0.35),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      className={className}
      onClick={onClick}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export default function AnimatedList({ children, className = "", style = {} }) {
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
