import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  stackTight: {
    display: "grid",
    gap: "1rem",
  },
  intro: {
    display: "grid",
    gap: "0.75rem",
  },
  cards: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1280px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  statsStrip: {
    display: "grid",
    gap: 1,
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.border,
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
      "@media (min-width: 1280px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  dashboardSplit: {
    display: "grid",
    alignItems: "start",
    gap: "1rem",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 1280px)": "minmax(0, 1.12fr) minmax(0, 0.88fr)",
    },
  },
  pipeline: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 768px)": "repeat(4, minmax(0, 1fr))",
    },
  },
  detailHead: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 1024px)": "row",
    },
    gap: "1rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 1024px)": "flex-start",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 1024px)": "space-between",
    },
  },
  detailCopy: {
    display: "grid",
    flex: 1,
    gap: "0.75rem",
  },
  compare: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "minmax(0, 1fr)",
      "@media (min-width: 1024px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  h4: { height: "1rem" },
  h9: { height: "2.25rem" },
  h11: { height: "2.75rem" },
  h12: { height: "3rem" },
  h16: { height: "4rem" },
  h20: { height: "5rem" },
  h24: { height: "6rem" },
  h28: { height: "7rem" },
  h32: { height: "8rem" },
  h36: { height: "9rem" },
  h40: { height: "10rem" },
  h48: { height: "12rem" },
  h64: { height: "16rem" },
  h72: { height: "18rem" },
  h80: { height: "20rem" },
  w24: { width: "6rem" },
  w48: { width: "12rem" },
  w56: { width: "14rem" },
  w80: { width: "20rem" },
  maxFull: { maxWidth: "100%" },
  maxMd: { maxWidth: "28rem" },
  max3xl: { maxWidth: "48rem" },
  full: { width: "100%" },
  square: { borderRadius: 0 },
});
