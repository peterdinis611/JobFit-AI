"use client";

import { motion, useReducedMotion } from "motion/react";
import * as stylex from "@stylexjs/stylex";
import { verdictLabel, type Verdict } from "@/lib/match/score";

const styles = stylex.create({
  label: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: "0.16em",
    opacity: 0.8,
  },
});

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
      <span {...stylex.props(styles.label)}>
        {verdictLabel(verdict)}
      </span>
    </motion.div>
  );
}
