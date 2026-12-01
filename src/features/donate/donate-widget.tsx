import { ExternalLink as ExternalIcon, Heart, Landmark, Mail, MessageCircle, Smartphone } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";
import { campaigns } from "~/content/campaigns";
import { flagshipProject } from "~/content/projects";
import { site } from "~/content/site";
import { formatMessage, mailtoUrl, whatsappUrl } from "~/lib/contact-links";
import { formatINR } from "~/lib/format";
import { AmountPicker, FrequencyToggle } from "./amount-picker";
import { CopyField } from "./copy-field";
import { MIN_AMOUNT, PRESETS, upiLink, type Frequency } from "./donate-config";
import upiQrSrc from "./upi-qr.svg";

const GENERAL = "general";

/** Specific causes a donor can direct their gift to: the flagship project, then campaigns. */
const CAUSES = [
  { slug: flagshipProject.slug, title: flagshipProject.name },
  ...campaigns.map((c) => ({ slug: c.slug, title: c.title })),
];

/**
 * Donation flow without a payment gateway:
 * 1. choose frequency, amount and cause → 2. pay by UPI / bank transfer →
 * 3. send details on WhatsApp or email for the 80G receipt.
 */
export function DonateWidget() {
  const [params] = useSearchParams();

  const [frequency, setFrequency] = useState<Frequency>("one-time");
  const [preset, setPreset] = useState<number>(2000);
  const [custom, setCustom] = useState("");
  // Start from the prerendered default so hydration matches; the effect below applies ?campaign=.
  const [cause, setCause] = useState(GENERAL);
  const [showBank, setShowBank] = useState(false);
  const bankRef = useRef<HTMLDivElement>(null);

  // The page is prerendered without a query string, so apply ?campaign= after mount. (Setting it
  // in the initial state leaves the prerendered <select> showing the default after hydration.)
  const campaignParam = params.get("campaign");
  useEffect(() => {
    setCause(campaignParam && CAUSES.some((c) => c.slug === campaignParam) ? campaignParam : GENERAL);
  }, [campaignParam]);

  const customNum = Number(custom);
  const customValid = custom !== "" && Number.isFinite(customNum) && customNum >= MIN_AMOUNT;
  const invalid = custom !== "" && !customValid;
  const amount = customValid ? Math.round(customNum) : preset;
  const causeName = cause === GENERAL ? "Where it's needed most" : (CAUSES.find((c) => c.slug === cause)?.title ?? "General");
  const freqLabel = frequency === "monthly" ? "Monthly" : "One-time";

  const message = useMemo(
    () =>
      formatMessage("I'd like to donate to Sahas", {
        Amount: `${formatINR(amount)} (${freqLabel})`,
        Cause: causeName,
        "Full name (as per PAN)": "____",
        PAN: "____",
        Address: "____",
        "Transaction ref / UTR": "____",
      }),
    [amount, freqLabel, causeName],
  );

  function onFrequency(f: Frequency) {
    setFrequency(f);
    if (custom === "") setPreset(PRESETS[f][2] ?? PRESETS[f][0] ?? 1000);
  }

  function revealBank() {
    setShowBank(true);
    window.requestAnimationFrame(() => {
      bankRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      bankRef.current?.focus({ preventScroll: true });
    });
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-6 shadow-lift sm:p-8">
      <h2 className="font-sans text-xl font-bold">Make your donation</h2>
      <div className="mt-6 space-y-6">
        <FrequencyToggle value={frequency} onChange={onFrequency} />
        <AmountPicker
          frequency={frequency}
          amount={amount}
          custom={custom}
          onPreset={(p) => {
            setPreset(p);
            setCustom("");
          }}
          onCustom={setCustom}
        />
        <div>
          <label htmlFor="cause" className="text-sm font-semibold">
            Direct my gift to
          </label>
          <select
            id="cause"
            value={cause}
            onChange={(e) => setCause(e.target.value)}
            className="mt-1.5 w-full cursor-pointer rounded-xl border border-line bg-white px-4 py-3 text-base focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none"
          >
            <option value={GENERAL}>Where it's needed most</option>
            {CAUSES.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-3">
          <Button type="button" size="lg" className="w-full" onClick={revealBank} disabled={invalid}>
            <Heart aria-hidden className="fill-current" />
            Donate {formatINR(amount)}
            {frequency === "monthly" ? " / month" : ""} via UPI / bank
          </Button>
          {site.donationUrl && (
            <Button asChild size="lg" variant="brand" className="w-full">
              <a href={site.donationUrl} target="_blank" rel="noopener noreferrer">
                <ExternalIcon aria-hidden /> Pay online (card / netbanking)
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </Button>
          )}
          <p className="text-center text-xs text-ink-soft">
            Eligible for 50% tax deduction under Section 80G (old tax regime).
          </p>
        </div>
      </div>

      <div
        ref={bankRef}
        id="bank-details"
        tabIndex={-1}
        hidden={!showBank}
        className="mt-8 scroll-mt-28 space-y-6 border-t border-line pt-8 outline-none"
      >
        <div>
          <p className="text-sm font-bold text-accent">Step 1</p>
          <h3 className="mt-1 font-sans text-lg font-bold">Pay {formatINR(amount)} by UPI or bank transfer</h3>
          {frequency === "monthly" && (
            <p className="mt-2 text-sm text-ink-soft">
              For monthly giving, set up a UPI AutoPay mandate or a standing instruction with your bank to the account below.
            </p>
          )}
        </div>
        <Button asChild variant="brand" className="w-full sm:hidden">
          <a href={upiLink(amount, `Donation - ${causeName}`)}>
            <Smartphone aria-hidden /> Open UPI app to pay {formatINR(amount)}
          </a>
        </Button>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-muted/70 p-4">
            <p className="flex items-center gap-2 font-semibold">
              <Smartphone aria-hidden className="size-4 text-brand" /> UPI
            </p>
            <figure className="mt-3">
              <img
                src={upiQrSrc}
                alt={`UPI QR code to pay ${site.bank.upiPayeeName} (for ${site.name})`}
                width={160}
                height={160}
                className="size-40 rounded-xl bg-white p-2"
              />
              <figcaption className="mt-2 text-xs text-ink-soft">Scan with any UPI app</figcaption>
            </figure>
            <dl className="mt-2">
              <CopyField label="UPI ID" value={site.bank.upiId} />
              <div className="py-3">
                <dt className="text-xs font-semibold tracking-wide text-ink-soft uppercase">
                  Payee name
                </dt>
                <dd className="mt-0.5 text-[0.95rem] text-ink">
                  {site.bank.upiPayeeName} <span className="text-ink-soft">(for {site.name})</span>
                </dd>
              </div>
            </dl>
            <p className="mt-1 text-xs text-ink-soft">
              If the UPI app button does not work, scan the QR code or copy the UPI ID.
            </p>
            <a href={upiLink(amount, `Donation - ${causeName}`)} className="mt-2 hidden text-sm font-semibold text-brand underline sm:inline-block">
              Pay with a UPI app on this device
            </a>
          </div>
          <div className="rounded-2xl bg-muted/70 p-4">
            <p className="flex items-center gap-2 font-semibold">
              <Landmark aria-hidden className="size-4 text-brand" /> Bank transfer (NEFT / IMPS / RTGS)
            </p>
            <dl className="mt-2">
              <CopyField label="Account name" value={site.bank.accountName} />
              <CopyField label="Account number" value={site.bank.accountNumber} />
              <CopyField label="IFSC" value={site.bank.ifsc} />
              <CopyField label="Bank & branch" value={`${site.bank.bank}, ${site.bank.branch}`} />
            </dl>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-accent">Step 2</p>
          <h3 className="mt-1 font-sans text-lg font-bold">Send us your details for the 80G receipt</h3>
          <p className="mt-2 text-sm text-ink-soft">
            We'll pre-fill your amount and cause. Just add your name (as per PAN), PAN, address and transaction reference, then press
            send.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="whatsapp" className="flex-1">
              <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden /> Send on WhatsApp
              </a>
            </Button>
            <Button asChild variant="secondary" className="flex-1">
              <a href={mailtoUrl("Donation details for 80G receipt", message)}>
                <Mail aria-hidden /> Send by Email
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
