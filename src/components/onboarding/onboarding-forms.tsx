"use client";

import * as stylex from "@stylexjs/stylex";
import { useActionState } from "react";
import {
  finishOnboardingAction,
  saveJobsOnboardingAction,
  savePersonOnboardingAction,
  skipOnboardingAction,
} from "@/server/actions/onboarding";
import { FormError } from "@/components/forms/form-error";
import { SubmitButton } from "@/components/forms/submit-button";
import { OnboardingChip } from "@/components/onboarding/onboarding-chip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { readFormString, readFormStrings } from "@/lib/form/fields";
import { toFormActionState, type FormActionState } from "@/lib/form/action-state";
import { guardFormAction } from "@/lib/form/guard-action";
import {
  careerStages,
  industryOptions,
  languageOptions,
  roleSuggestions,
  seniorities,
  situations,
  workModes,
  type JobSearchProfile,
} from "@/lib/onboarding/profile";
import { useI18n } from "@/lib/i18n/provider";
import { styles } from "@/styles/components/onboarding/onboarding.stylex";

const initialState: FormActionState = {};

async function personFormAction(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  const result = await savePersonOnboardingAction({
    displayName: readFormString(formData, "displayName"),
    careerStage: readFormString(formData, "careerStage") as (typeof careerStages)[number],
    situation: readFormString(formData, "situation") as (typeof situations)[number],
    location: readFormString(formData, "location"),
    languages: readFormStrings(formData, "languages"),
  });
  return { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
}

async function jobsFormAction(_prev: FormActionState, formData: FormData): Promise<FormActionState> {
  const customRole = readFormString(formData, "customRole");
  const customPlace = readFormString(formData, "customPlace");
  const result = await saveJobsOnboardingAction({
    targetRoles: [
      ...readFormStrings(formData, "targetRoles"),
      ...customRole.split(",").map((item) => item.trim()),
    ].filter(Boolean),
    seniority: readFormString(formData, "seniority") as (typeof seniorities)[number],
    workModes: readFormStrings(formData, "workModes") as Array<(typeof workModes)[number]>,
    preferredLocations: customPlace.split(",").map((item) => item.trim()).filter(Boolean),
    industries: readFormStrings(formData, "industries"),
    salaryNote: readFormString(formData, "salaryNote"),
    priorities: readFormString(formData, "priorities"),
    dealbreakers: readFormString(formData, "dealbreakers"),
  });
  return { ...toFormActionState(result), attempt: (_prev.attempt ?? 0) + 1 };
}

export function PersonOnboardingForm({
  displayName,
  profile,
}: {
  displayName: string;
  profile: JobSearchProfile;
}) {
  const { dict } = useI18n();
  const [state, formAction] = useActionState(guardFormAction(personFormAction), initialState);

  return (
    <form action={formAction} aria-labelledby="onboarding-panel-title" {...stylex.props(styles.form)}>
      <div {...stylex.props(styles.field)}>
        <Label htmlFor="displayName">{dict.onboarding.name}</Label>
        <Input
          id="displayName"
          name="displayName"
          defaultValue={displayName}
          autoComplete="name"
          required
        />
      </div>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.stage}</legend>
        <div {...stylex.props(styles.chips)}>
          {careerStages.map((stage, index) => (
            <OnboardingChip
              key={stage}
              type="radio"
              name="careerStage"
              value={stage}
              label={dict.onboarding.stages[stage]}
              defaultChecked={profile.careerStage === stage}
              required={index === 0}
            />
          ))}
        </div>
      </fieldset>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.situation}</legend>
        <div {...stylex.props(styles.chips)}>
          {situations.map((situation, index) => (
            <OnboardingChip
              key={situation}
              type="radio"
              name="situation"
              value={situation}
              label={dict.onboarding.situations[situation]}
              defaultChecked={profile.situation === situation}
              required={index === 0}
            />
          ))}
        </div>
      </fieldset>

      <div {...stylex.props(styles.field)}>
        <Label htmlFor="location">{dict.onboarding.location}</Label>
        <Input
          id="location"
          name="location"
          defaultValue={profile.location}
          placeholder={dict.onboarding.locationPlaceholder}
          autoComplete="address-level2"
        />
      </div>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.languages}</legend>
        <div {...stylex.props(styles.chips)}>
          {languageOptions.map((language) => (
            <OnboardingChip
              key={language}
              type="checkbox"
              name="languages"
              value={language}
              label={dict.onboarding.languageNames[language]}
              defaultChecked={profile.languages.includes(language)}
            />
          ))}
        </div>
      </fieldset>

      <FormError result={state} />
      <SubmitButton idle={dict.onboarding.continue} pendingLabel={dict.onboarding.saving} />
    </form>
  );
}

export function JobsOnboardingForm({ profile }: { profile: JobSearchProfile }) {
  const { dict } = useI18n();
  const [state, formAction] = useActionState(guardFormAction(jobsFormAction), initialState);
  const extraRoles = profile.targetRoles.filter(
    (role) => !(roleSuggestions as readonly string[]).includes(role),
  );

  return (
    <form action={formAction} aria-labelledby="onboarding-panel-title" {...stylex.props(styles.form)}>
      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.roles}</legend>
        <div {...stylex.props(styles.chips)}>
          {roleSuggestions.map((role) => (
            <OnboardingChip
              key={role}
              type="checkbox"
              name="targetRoles"
              value={role}
              label={dict.onboarding.roleNames[role]}
              defaultChecked={profile.targetRoles.includes(role)}
            />
          ))}
        </div>
        <Label htmlFor="customRole">{dict.onboarding.customRole}</Label>
        <Input
          id="customRole"
          name="customRole"
          defaultValue={extraRoles.join(", ")}
          placeholder={dict.onboarding.customRole}
        />
      </fieldset>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.seniority}</legend>
        <div {...stylex.props(styles.chips)}>
          {seniorities.map((seniority, index) => (
            <OnboardingChip
              key={seniority}
              type="radio"
              name="seniority"
              value={seniority}
              label={dict.onboarding.seniorities[seniority]}
              defaultChecked={profile.seniority === seniority}
              required={index === 0}
            />
          ))}
        </div>
      </fieldset>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.workMode}</legend>
        <div {...stylex.props(styles.chips)}>
          {workModes.map((mode) => (
            <OnboardingChip
              key={mode}
              type="checkbox"
              name="workModes"
              value={mode}
              label={dict.onboarding.workModes[mode]}
              defaultChecked={profile.workModes.includes(mode)}
            />
          ))}
        </div>
      </fieldset>

      <div {...stylex.props(styles.field)}>
        <Label htmlFor="customPlace">{dict.onboarding.places}</Label>
        <Input
          id="customPlace"
          name="customPlace"
          defaultValue={profile.preferredLocations.join(", ")}
          placeholder={dict.onboarding.placesPlaceholder}
        />
      </div>

      <fieldset {...stylex.props(styles.field)}>
        <legend {...stylex.props(styles.legend)}>{dict.onboarding.industries}</legend>
        <div {...stylex.props(styles.chips)}>
          {industryOptions.map((industry) => (
            <OnboardingChip
              key={industry}
              type="checkbox"
              name="industries"
              value={industry}
              label={dict.onboarding.industryNames[industry]}
              defaultChecked={profile.industries.includes(industry)}
            />
          ))}
        </div>
      </fieldset>

      <div {...stylex.props(styles.field)}>
        <Label htmlFor="salaryNote">{dict.onboarding.salary}</Label>
        <Input
          id="salaryNote"
          name="salaryNote"
          defaultValue={profile.salaryNote}
          placeholder={dict.onboarding.salaryPlaceholder}
        />
      </div>

      <div {...stylex.props(styles.field)}>
        <Label htmlFor="priorities">{dict.onboarding.priorities}</Label>
        <Textarea
          id="priorities"
          name="priorities"
          defaultValue={profile.priorities}
          placeholder={dict.onboarding.prioritiesPlaceholder}
          rows={3}
          xstyle={styles.textarea}
        />
      </div>

      <div {...stylex.props(styles.field)}>
        <Label htmlFor="dealbreakers">{dict.onboarding.dealbreakers}</Label>
        <Textarea
          id="dealbreakers"
          name="dealbreakers"
          defaultValue={profile.dealbreakers}
          placeholder={dict.onboarding.dealbreakersPlaceholder}
          rows={3}
          xstyle={styles.textarea}
        />
      </div>

      <FormError result={state} />
      <SubmitButton idle={dict.onboarding.continue} pendingLabel={dict.onboarding.saving} />
    </form>
  );
}

async function finishAction() {
  await finishOnboardingAction();
}

async function skipAction() {
  await skipOnboardingAction();
}

export function FinishOnboardingButton() {
  const { dict } = useI18n();
  return (
    <form action={finishAction}>
      <SubmitButton idle={dict.onboarding.finish} pendingLabel={dict.onboarding.saving} variant="outline" />
    </form>
  );
}

export function SkipOnboardingButton() {
  const { dict } = useI18n();
  return (
    <form action={skipAction}>
      <button type="submit" {...stylex.props(styles.textButton)}>
        {dict.onboarding.skip}
      </button>
    </form>
  );
}
