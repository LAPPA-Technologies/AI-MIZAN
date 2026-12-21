"use client";

type Props = { checked: boolean; onChange: (checked: boolean) => void; label: string };

/** On/off switch whose knob stretches while pressed. */
export default function SquashToggle({ checked, onChange, label }: Props) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="squash-toggle">
      <span aria-hidden className="squash-knob" />
    </button>
  );
}
