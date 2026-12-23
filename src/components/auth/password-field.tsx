"use client";

import { useId, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const checks = [
  { id: "length", label: "8+ characters", test: (value: string) => value.length >= 8 },
  { id: "lower", label: "Lowercase", test: (value: string) => /[a-z]/.test(value) },
  { id: "upper", label: "Uppercase", test: (value: string) => /[A-Z]/.test(value) },
  { id: "number", label: "Number", test: (value: string) => /\d/.test(value) },
  { id: "symbol", label: "Symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
] as const;

type StrengthLevel = "empty" | "short" | "weak" | "fair" | "strong" | "excellent";

function readStrength(value: string) {
  const results = checks.map((check) => ({
    ...check,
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
      ? "Too short"
      : level === "weak"
        ? "Weak"
        : level === "fair"
          ? "Fair"
          : level === "strong"
            ? "Strong"
            : level === "excellent"
              ? "Excellent"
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
  const [visible, setVisible] = useState(false);
  const [value, setValue] = useState("");
  const strengthId = useId();
  const strength = readStrength(value);
  const meterVisible = showStrength && value.length > 0;

  return (
    <div className="grid gap-2">
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          aria-describedby={showStrength ? strengthId : undefined}
          className="h-11 bg-card pr-11 dark:bg-input/30"
          onChange={(event) => setValue(event.target.value)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute top-1/2 right-1.5 -translate-y-1/2"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
      {showStrength ? (
        <div
          id={strengthId}
          className="password-meter grid gap-2"
          data-level={strength.level}
          aria-live="polite"
        >
          <div className="flex items-end justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {meterVisible ? strength.label : "At least 8 characters."}
            </p>
            {meterVisible ? (
              <p className="num text-sm tracking-[-0.04em] text-foreground">
                {strength.score}
                <span className="ml-1 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  / 100
                </span>
              </p>
            ) : null}
          </div>
          <div
            className="password-meter-track"
            role="meter"
            aria-label="Password strength"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={strength.score}
            aria-valuetext={meterVisible ? `${strength.label}, ${strength.score} out of 100` : "Empty"}
          >
            <span style={{ width: `${strength.score}%` }} />
          </div>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {strength.results.map((check) => (
              <li
                key={check.id}
                className="flex items-center gap-1.5 text-xs text-muted-foreground data-[passed=true]:text-foreground"
                data-passed={check.passed}
              >
                <span className="password-meter-check" aria-hidden>
                  {check.passed ? <Check className="size-3" /> : null}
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
