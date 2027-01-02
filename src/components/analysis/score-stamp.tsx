"use client";

import { motion, useReducedMotion } from "motion/react";
import * as stylex from "@stylexjs/stylex";
import { verdictCopy } from "@/lib/i18n/labels";
import { useI18n } from "@/lib/i18n/provider";
import type { Verdict } from "@/lib/match/score";
import { styles } from "@/styles/components/analysis/score-stamp.stylex";

export function ScoreStamp({
  score,
  verdict,
}: {
  score: number;
  verdict: Verdict;
}) {
  const reduce = useReducedMotion();
  const { dict } = useI18n();
  return (
    <motion.div
      data-verdict={verdict}
      role="status"
      aria-label={`${score}, ${verdictCopy(dict, verdict)}`}
      {...stylex.props(
        styles.stamp,
        verdict === "partial" && styles.partial,
        verdict === "miss" && styles.miss,
      )}
      initial={reduce ? false : { scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <span {...stylex.props(styles.score)}>{score}</span>
      <span {...stylex.props(styles.label)}>
        {verdictCopy(dict, verdict)}
      </span>
    </motion.div>
  );
}
