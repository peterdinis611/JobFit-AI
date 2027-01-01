"use client";

import { useI18n } from "@/lib/i18n/provider";

export function LandingHeroVisual() {
  const { dict } = useI18n();
  return (
    <div className="landing-hero-visual">
      <div className="landing-hero-panel">
        <svg
          className="landing-robot"
          viewBox="0 0 360 420"
          role="img"
          aria-label={dict.landing.robot}
        >
          <ellipse cx="180" cy="398" rx="86" ry="12" fill="rgba(26, 24, 20, 0.12)" />

          <g className="landing-robot-figure">
            <rect
              x="90"
              y="126"
              width="22"
              height="42"
              rx="10"
              fill="var(--primary)"
            />
            <rect
              x="248"
              y="126"
              width="22"
              height="42"
              rx="10"
              fill="var(--primary)"
            />

            <path
              d="M120 248c-34-28-58-22-62-62"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="28"
              strokeLinecap="round"
            />
            <circle
              cx="78"
              cy="168"
              r="22"
              fill="var(--background)"
              stroke="var(--primary)"
              strokeWidth="7"
            />
            <path
              d="M78 146v-16"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="5"
              strokeLinecap="round"
            />

            <path
              d="M242 258c34 14 50 44 42 80"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="28"
              strokeLinecap="round"
            />
            <circle
              cx="292"
              cy="346"
              r="22"
              fill="var(--background)"
              stroke="var(--primary)"
              strokeWidth="7"
            />

            <rect x="158" y="196" width="44" height="26" rx="10" fill="var(--secondary)" />

            <rect x="110" y="214" width="140" height="172" rx="38" fill="var(--primary)" />
            <rect x="134" y="236" width="92" height="58" rx="16" fill="var(--primary-deep)" />
            <circle cx="180" cy="265" r="16" fill="#181612" />
            <path
              d="M172 266l6 6 12-14"
              fill="none"
              stroke="var(--highlight)"
              strokeWidth="3.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="148" y="312" width="18" height="8" rx="4" fill="var(--highlight)" />
            <rect x="194" y="312" width="18" height="8" rx="4" fill="var(--highlight)" />

            <rect
              x="104"
              y="76"
              width="152"
              height="128"
              rx="42"
              fill="var(--background)"
              stroke="var(--primary)"
              strokeWidth="7"
            />
            <rect x="122" y="110" width="116" height="58" rx="22" fill="#181612" />
            <ellipse
              className="landing-robot-eye"
              cx="156"
              cy="139"
              rx="11"
              ry="13"
              fill="var(--highlight)"
            />
            <ellipse
              className="landing-robot-eye landing-robot-eye-delay"
              cx="204"
              cy="139"
              rx="11"
              ry="13"
              fill="var(--highlight)"
            />
            <circle cx="160" cy="134" r="3.5" fill="#fff" />
            <circle cx="208" cy="134" r="3.5" fill="#fff" />
            <path
              d="M158 180c12 10 32 10 44 0"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="4"
              strokeLinecap="round"
            />

            <path
              d="M180 76V50"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <circle
              className="landing-robot-signal"
              cx="180"
              cy="36"
              r="13"
              fill="var(--primary)"
            />
            <circle cx="180" cy="36" r="5.5" fill="var(--primary-foreground)" />
          </g>
        </svg>
      </div>
      <div className="landing-dots" aria-hidden="true" />

      <div className="landing-float landing-float-chat">
        <p>{dict.landing.floatAsk}</p>
      </div>

      <div className="landing-chat-icon" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      <div className="landing-float landing-float-match">
        <p className="landing-float-kicker">{dict.landing.floatKicker}</p>
        <p>{dict.landing.floatFit}</p>
      </div>
    </div>
  );
}
