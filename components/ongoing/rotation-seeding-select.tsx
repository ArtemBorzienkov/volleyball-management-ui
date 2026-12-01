"use client";

import { useTranslation } from "react-i18next";
import { SelectInput } from "@/components/ui/select-input";
import type { RotationSeeding } from "@/lib/types";

interface RotationSeedingSelectProps {
  value: RotationSeeding;
  onChange: (value: RotationSeeding) => void;
  disabled?: boolean;
}

/** How a full rotation's round 1 is formed. Shared by the create form and the Config tab. */
export function RotationSeedingSelect({ value, onChange, disabled = false }: RotationSeedingSelectProps) {
  const { t } = useTranslation();

  return (
    <SelectInput
      name="rotationSeeding"
      label={t("ongoing.config.rotationSeeding")}
      value={value}
      onChange={(next) => onChange(next as RotationSeeding)}
      disabled={disabled}
      info={disabled ? t("ongoing.config.rotationSeedingLocked") : t(`ongoing.config.rotationSeedingHint.${value}`)}
      options={[
        { value: "tiered", label: t("ongoing.config.rotationSeedingTiered") },
        { value: "balanced", label: t("ongoing.config.rotationSeedingBalanced") },
      ]}
    />
  );
}
