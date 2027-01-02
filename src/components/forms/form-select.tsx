"use client";

import { useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { layout } from "@/styles/layout.stylex";
import { type XStyle } from "@/lib/sx";
import { styles } from "@/styles/components/forms/form-select.stylex";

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
