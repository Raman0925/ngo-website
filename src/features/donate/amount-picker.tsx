import { impactLadder } from "~/content/misc";
import { cn } from "~/lib/cn";
import { formatINR } from "~/lib/format";
import { MIN_AMOUNT, PRESETS, type Frequency } from "./donate-config";

interface FrequencyToggleProps {
  value: Frequency;
  onChange: (f: Frequency) => void;
}

/** Accessible one-time / monthly radiogroup styled as a segmented control. */
export function FrequencyToggle({ value, onChange }: FrequencyToggleProps) {
  const options: { value: Frequency; label: string }[] = [
    { value: "one-time", label: "Give once" },
    { value: "monthly", label: "Give monthly" },
  ];
  return (
    <fieldset>
      <legend className="sr-only">Donation frequency</legend>
      <div className="bg-muted grid grid-cols-2 gap-1 rounded-full p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "has-[:focus-visible]:ring-accent cursor-pointer rounded-full py-2.5 text-center text-sm font-semibold transition-colors has-[:focus-visible]:ring-2",
              value === o.value
                ? "text-brand shadow-soft bg-white"
                : "text-ink-soft hover:text-ink",
            )}
          >
            <input
              type="radio"
              name="frequency"
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface AmountPickerProps {
  frequency: Frequency;
  amount: number;
  custom: string;
  onPreset: (amount: number) => void;
  onCustom: (value: string) => void;
}

function impactFor(amount: number): string | undefined {
  return impactLadder.find((i) => i.amount === amount)?.label;
}

/** Preset amounts with impact labels, plus a custom amount input. */
export function AmountPicker({ frequency, amount, custom, onPreset, onCustom }: AmountPickerProps) {
  const presets = PRESETS[frequency];
  const customNum = Number(custom);
  const customInvalid = custom !== "" && (!Number.isFinite(customNum) || customNum < MIN_AMOUNT);
  const label = frequency === "one-time" ? impactFor(amount) : undefined;

  return (
    <div className="space-y-4">
      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Choose an amount</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {presets.map((p) => {
            const selected = custom === "" && amount === p;
            return (
              <label
                key={p}
                className={cn(
                  "has-[:focus-visible]:ring-accent cursor-pointer rounded-xl border-2 py-3 text-center font-semibold transition-colors has-[:focus-visible]:ring-2",
                  selected
                    ? "border-accent bg-accent-soft text-accent-dark"
                    : "border-line hover:border-brand bg-white",
                )}
              >
                <input
                  type="radio"
                  name="amount"
                  value={p}
                  checked={selected}
                  onChange={() => onPreset(p)}
                  className="sr-only"
                />
                {formatINR(p)}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div>
        <label htmlFor="custom-amount" className="text-sm font-semibold">
          Or enter another amount (₹)
        </label>
        <div className="relative mt-1.5">
          <span
            className="text-ink-soft pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 font-semibold"
            aria-hidden
          >
            ₹
          </span>
          <input
            id="custom-amount"
            type="number"
            inputMode="numeric"
            min={MIN_AMOUNT}
            step={1}
            value={custom}
            onChange={(e) => onCustom(e.target.value)}
            placeholder="Other amount"
            aria-invalid={customInvalid}
            aria-describedby={customInvalid ? "custom-amount-error" : undefined}
            className="border-line focus:border-brand focus:ring-brand/20 aria-[invalid=true]:border-danger w-full rounded-xl border bg-white py-3 pr-4 pl-9 text-base focus:ring-2 focus:outline-none"
          />
        </div>
        {customInvalid && (
          <p id="custom-amount-error" role="alert" className="text-danger mt-1 text-sm font-medium">
            Minimum donation is {formatINR(MIN_AMOUNT)}.
          </p>
        )}
      </div>
      <p
        aria-live="polite"
        className="bg-brand-soft/70 text-brand-dark min-h-12 rounded-xl px-4 py-3 text-sm"
      >
        {label
          ? `${formatINR(amount)}${frequency === "monthly" ? " a month" : ""} ${label}.`
          : `${formatINR(amount)}${frequency === "monthly" ? " a month" : ""} helps fund our next plantation, health camp or clean-up drive.`}
      </p>
    </div>
  );
}
