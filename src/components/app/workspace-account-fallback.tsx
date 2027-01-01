"use client";

import * as stylex from "@stylexjs/stylex";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useI18n } from "@/lib/i18n/provider";
import { color } from "@/styles/tokens.stylex";

const styles = stylex.create({
  avatarFallback: {
    backgroundColor: color.sidebarPrimary,
    fontSize: "0.75rem",
    fontWeight: 700,
    color: color.sidebarPrimaryForeground,
  },
});

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Y";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function WorkspaceAccountFallback({ name }: { name: string }) {
  const { dict } = useI18n();
  return (
    <div className="sidebar-account" data-tour="account">
      <Avatar>
        <AvatarFallback xstyle={styles.avatarFallback}>{initials(name)}</AvatarFallback>
      </Avatar>
      <div className="sidebar-account-copy">
        <p>{name}</p>
        <small>{dict.common.workspace}</small>
      </div>
    </div>
  );
}
