"use client";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useEveAgent, type EveMessage } from "eve/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/provider";
import type { Dictionary } from "@/lib/i18n/dictionary";

function prompts(dict: Dictionary) {
  return [
    { id: "improve", label: dict.coach.improve, message: dict.coach.improveAsk },
    { id: "keywords", label: dict.coach.keywords, message: dict.coach.keywordsAsk },
    { id: "keep", label: dict.coach.keep, message: dict.coach.keepAsk },
  ] as const;
}

type EveCoachProps = {
  analysisId?: string;
  page: "dashboard" | "resume" | "analysis";
  hasResume: boolean;
  hasAnalysis: boolean;
};

const styles = stylex.create({
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
  btnH10: {
    height: "2.5rem",
  },
});

function messageText(message: EveMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n")
    .trim();
}

function runningLabel(messages: readonly EveMessage[], fallback: string) {
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    if (message.role !== "assistant") continue;
    for (let partIndex = message.parts.length - 1; partIndex >= 0; partIndex -= 1) {
      const part = message.parts[partIndex];
      if (part.type !== "tool") continue;
      if (part.state === "running" || part.state === "requested" || part.state === "streaming") {
        return part.label || part.name || fallback;
      }
    }
  }
  return "";
}

export function EveCoach({ analysisId, page, hasResume, hasAnalysis }: EveCoachProps) {
  const { dict } = useI18n();
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const agent = useEveAgent({
    prepareSend: (input) => ({
      ...input,
      clientContext: {
        page,
        analysisId: analysisId ?? null,
        hasResume,
        hasAnalysis,
      },
    }),
  });

  const busy = agent.status === "busy" || agent.status === "resuming";
  const activity = runningLabel(agent.messages, dict.coach.reading);
  const canAsk = hasResume || hasAnalysis;

  useEffect(() => {
    const node = listRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [agent.messages, activity]);

  async function ask(message: string) {
    const text = message.trim();
    if (!text || busy || !canAsk) return;
    setDraft("");
    await agent.send(text);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(draft);
  }

  return (
    <section className="eve-coach" data-tour="eve-coach" aria-labelledby="eve-coach-title">
      <header className="eve-coach-head">
        <div>
          <p className="eve-coach-kicker">{dict.extra.coachKicker}</p>
          <h2 id="eve-coach-title">{dict.extra.coachTitle}</h2>
          <p>
            {hasAnalysis
              ? dict.coach.analysisLead
              : hasResume
                ? dict.coach.resumeLead
                : dict.coach.emptyLead}
          </p>
        </div>
        <p className="eve-coach-mark" aria-hidden="true">
          {dict.extra.coachAsk}
        </p>
      </header>

      <div className="eve-coach-prompts">
        {prompts(dict).map((prompt) => (
          <button
            key={prompt.id}
            type="button"
            className="eve-coach-prompt"
            disabled={busy || !canAsk}
            onClick={() => void ask(prompt.message)}
          >
            {prompt.label}
          </button>
        ))}
      </div>

      <div className="eve-coach-thread" ref={listRef} aria-live="polite">
        {agent.messages.length === 0 ? (
          <p className="eve-coach-empty">
            {dict.extra.coachEmpty}
          </p>
        ) : (
          agent.messages.map((message) => {
            const text = messageText(message);
            if (!text) return null;
            return (
              <article
                key={message.id}
                className={message.role === "user" ? "eve-coach-user" : "eve-coach-reply"}
              >
                <p className="eve-coach-role">{message.role === "user" ? dict.common.you : dict.extra.coachKicker}</p>
                <p>{text}</p>
              </article>
            );
          })
        )}
        {activity ? (
          <p className="eve-coach-activity" role="status">
            <span className="eve-coach-spinner" aria-hidden="true" />
            {activity}
          </p>
        ) : null}
        {agent.error ? (
          <p className="eve-coach-error" role="alert">
            {dict.extra.coachError}
          </p>
        ) : null}
      </div>

      <form className="eve-coach-form" onSubmit={onSubmit}>
        <label {...stylex.props(styles.srOnly)} htmlFor={`eve-coach-${page}`}>
          {dict.extra.coachAskLabel}
        </label>
        <Input
          id={`eve-coach-${page}`}
          value={draft}
          disabled={busy || !canAsk}
          placeholder={canAsk ? dict.coach.ask : dict.coach.needResume}
          onChange={(event) => setDraft(event.target.value)}
        />
        {busy ? (
          <Button type="button" variant="outline" xstyle={styles.btnH10} onClick={() => void agent.cancel()}>
            {dict.extra.coachStop}
          </Button>
        ) : (
          <Button type="submit" xstyle={styles.btnH10} disabled={!canAsk || draft.trim().length === 0}>
            {dict.extra.coachAsk}
          </Button>
        )}
      </form>
    </section>
  );
}
