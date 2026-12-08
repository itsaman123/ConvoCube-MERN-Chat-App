import React from "react";
import { motion } from "framer-motion";

export default function BlurText({
  text = "",
  className = "",
  delay = 0.06,
  duration = 0.5,
  style = {},
}) {
  const words = text.split(" ");

  return (
    <span
      className={className}
      style={{ display: "inline-flex", flexWrap: "wrap", gap: "0.28em", ...style }}
    >
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, filter: "blur(8px)", y: 8 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{
            duration,
            delay: index * delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ display: "inline-block" }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}
