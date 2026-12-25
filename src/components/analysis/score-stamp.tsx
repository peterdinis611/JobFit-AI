"use client";

import { motion, useReducedMotion } from "motion/react";
import { verdictLabel, type Verdict } from "@/lib/match/score";

export function ScoreStamp({
  score,
  verdict,
}: {
  score: number;
  verdict: Verdict;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="match-stamp"
      data-verdict={verdict}
      initial={reduce ? false : { scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <span className="num">{score}</span>
      <span className="text-[12px] uppercase tracking-[0.16em] opacity-80">
        {verdictLabel(verdict)}
      </span>
    </motion.div>
  );
}
