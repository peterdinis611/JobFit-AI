import * as stylex from "@stylexjs/stylex";
import { styles } from "@/styles/components/onboarding/onboarding.stylex";

export function OnboardingChip({
  name,
  value,
  label,
  type,
  defaultChecked,
  required,
}: {
  name: string;
  value: string;
  label: string;
  type: "radio" | "checkbox";
  defaultChecked?: boolean;
  required?: boolean;
}) {
  return (
    <label {...stylex.props(styles.chip)}>
      <input
        type={type}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        required={required}
        {...stylex.props(styles.chipInput)}
      />
      <span>{label}</span>
    </label>
  );
}
