"use client";

import { Label } from "@liteds/react/label";
import { Slider } from "@liteds/react/slider";
import { Switch } from "@liteds/react/switch";
import { useId } from "react";

/** A labelled slider with its value at the end of the row. */
export function RangeControl({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return (
    <div className="flex min-h-11 min-w-0 items-center gap-3">
      <span aria-hidden="true" className="shrink-0 text-small text-fg-muted">
        {label}
      </span>
      <Slider thumbLabels={[label]} value={[value]} min={min} max={max} step={step} onValueChange={([next]) => onChange(next!)} className="w-32 sm:w-40" />
      <output className="w-9 shrink-0 text-right text-small text-fg tabular-nums">{value}</output>
    </div>
  );
}

export function SwitchControl({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center gap-2.5">
      <Switch id={id} size="sm" checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id} className="text-small text-fg-muted">
        {label}
      </Label>
    </div>
  );
}
