"use client";

import { useState } from "react";
import * as stylex from "@stylexjs/stylex";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { color, radius } from "@/styles/tokens.stylex";
import { layout } from "@/styles/layout";
import { type XStyle } from "@/lib/sx";

const styles = stylex.create({
  trigger: {
    height: "2.75rem",
    width: "100%",
    borderRadius: radius.xl,
    backgroundColor: color.card,
  },
  content: {
    width: "var(--radix-select-trigger-width)",
  },
});

export function FormSelect({
  id,
  name,
  defaultValue,
  options,
  disabled,
  className,
  xstyle,
  placeholder,
  onValueChange,
}: {
  id?: string;
  name: string;
  defaultValue?: string;
  options: Array<{ value: string; label: string }>;
  disabled?: boolean;
  className?: string;
  xstyle?: XStyle;
  placeholder?: string;
  onValueChange?: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue ?? options[0]?.value ?? "");

  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Select
        value={value}
        onValueChange={(next) => {
          setValue(next);
          onValueChange?.(next);
        }}
        disabled={disabled}
      >
        <SelectTrigger id={id} className={className} xstyle={[layout.full, styles.trigger, xstyle]}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent position="popper" align="start" xstyle={styles.content}>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}
