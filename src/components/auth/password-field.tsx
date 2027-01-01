"use client";

import { useId, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { Check, Eye, EyeOff } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { fill } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionary";
import { color } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";
import { sx } from "@/lib/sx";

const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "0.5rem",
  },
  wrap: {
    position: "relative",
  },
  fieldSurface: {
    paddingRight: "2.75rem",
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  toggle: {
    position: "absolute",
    top: "50%",
    right: "0.375rem",
    transform: "translateY(-50%)",
  },
  meterHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  meterHint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  score: {
    fontSize: "0.875rem",
    letterSpacing: "-0.04em",
    color: color.foreground,
  },
  scoreUnit: {
    marginLeft: "0.25rem",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: "0.14em",
    color: color.mutedForeground,
  },
  checks: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    columnGap: "0.75rem",
    rowGap: "0.375rem",
  },
  check: {
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
    fontSize: "0.75rem",
    color: {
      default: color.mutedForeground,
      ':is([data-passed="true"])': color.foreground,
    },
  },
  checkIcon: {
    width: "0.75rem",
    height: "0.75rem",
  },
});

const checks = [
  { id: "length", test: (value: string) => value.length >= 8 },
  { id: "lower", test: (value: string) => /[a-z]/.test(value) },
  { id: "upper", test: (value: string) => /[A-Z]/.test(value) },
  { id: "number", test: (value: string) => /\d/.test(value) },
  { id: "symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
] as const;

function checkLabel(dict: Dictionary, id: (typeof checks)[number]["id"]) {
  if (id === "length") return dict.extra.lengthCheck;
  if (id === "lower") return dict.auth.lowercase;
  if (id === "upper") return dict.auth.uppercase;
  if (id === "number") return dict.extra.number;
  return dict.extra.symbol;
}

type StrengthLevel = "empty" | "short" | "weak" | "fair" | "strong" | "excellent";

function readStrength(value: string, dict: Dictionary) {
  const results = checks.map((check) => ({
    id: check.id,
    label: checkLabel(dict, check.id),
    passed: check.test(value),
  }));
  const passed = results.filter((check) => check.passed).length;
  const longEnough = value.length >= 8;

  let level: StrengthLevel = "empty";
  if (value.length === 0) level = "empty";
  else if (!longEnough) level = "short";
  else if (passed <= 2) level = "weak";
  else if (passed === 3) level = "fair";
  else if (passed === 4) level = "strong";
  else level = "excellent";

  const lengthScore = Math.min(value.length / 12, 1) * 20;
  const varietyScore = results.slice(1).filter((check) => check.passed).length * 20;
  const score = value.length === 0 ? 0 : Math.round(Math.min(100, lengthScore + varietyScore));

  const label =
    level === "short"
      ? dict.auth.tooShort
      : level === "weak"
        ? dict.extra.weak
        : level === "fair"
          ? dict.extra.fair
          : level === "strong"
            ? dict.extra.strong
            : level === "excellent"
              ? dict.auth.excellent
              : "";

  return { results, passed, level, score, label };
}

export function PasswordField({
  id,
  name,
  autoComplete,
  minLength,
  showStrength = false,
}: {
  id: string;
  name: string;
  autoComplete: string;
  minLength?: number;
  showStrength?: boolean;
}) {
  const { dict } = useI18n();
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const strengthId = useId();
  const strength = readStrength(value, dict);
  const meterVisible = showStrength && value.length > 0;

  return (
    <div {...stylex.props(styles.stack)}>
      <div {...stylex.props(styles.wrap)}>
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          aria-describedby={showStrength ? strengthId : undefined}
          xstyle={[layout.field, styles.fieldSurface]}
          onChange={(event) => setValue(event.target.value)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          xstyle={styles.toggle}
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? dict.auth.hidePassword : dict.auth.showPassword}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {showStrength ? (
        <div
          id={strengthId}
          {...sx("password-meter", styles.stack)}
          data-level={strength.level}
          aria-live="polite"
        >
          <div {...stylex.props(styles.meterHead)}>
            <p {...stylex.props(styles.meterHint)}>
              {meterVisible ? strength.label : dict.auth.atLeast}
            </p>
            {meterVisible ? (
              <p {...sx("num", styles.score)}>
                {strength.score}
                <span {...stylex.props(styles.scoreUnit)}>
                  / 100
                </span>
              </p>
            ) : null}
          </div>
          <Progress
            value={strength.score}
            aria-label={dict.auth.strength}
            aria-valuetext={
              meterVisible
                ? fill(dict.extra.meterValue, { label: strength.label, score: strength.score })
                : dict.extra.emptyMeter
            }
          />
          <ul {...stylex.props(styles.checks)}>
            {strength.results.map((check) => (
              <li
                key={check.id}
                {...stylex.props(styles.check)}
                data-passed={check.passed}
              >
                <span className="password-meter-check" aria-hidden>
                  {check.passed ? <Check {...stylex.props(styles.checkIcon)} /> : null}
                </span>
                {check.label}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
