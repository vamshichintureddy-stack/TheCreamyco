"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

function Word({ w, p, from, to }: { w: string; p: MotionValue<number>; from: number; to: number }) {
  const opacity = useTransform(p, [from, to], [0.22, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/** A long line that lights up word by word as you scroll through it. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLQuoteElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = text.split(" ");
  return <blockquote ref={ref} className={className}>{reduce ? text : words.map((w, i) => <Word key={i} w={w} p={scrollYProgress} from={i / words.length} to={(i + 1) / words.length} />)}</blockquote>;
}
