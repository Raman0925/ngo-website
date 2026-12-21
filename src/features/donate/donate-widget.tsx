import {
  ExternalLink as ExternalIcon,
  Heart,
  Landmark,
  Mail,
  MessageCircle,
  Smartphone,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { Button } from "~/components/ui/button";
import { campaigns } from "~/content/campaigns";
import { projects } from "~/content/projects";
import { site } from "~/content/site";
import { formatMessage, mailtoUrl, whatsappUrl } from "~/lib/contact-links";
import { formatINR } from "~/lib/format";
import { AmountPicker, FrequencyToggle } from "./amount-picker";
import { CopyField } from "./copy-field";
import { MIN_AMOUNT, PRESETS, upiLink, type Frequency } from "./donate-config";
import upiQrSrc from "./upi-qr.svg";

const GENERAL = "general";

const CAUSES = [
  ...projects.map((p) => ({ slug: p.slug, title: p.name })),
  ...campaigns.map((c) => ({ slug: c.slug, title: c.title })),
];

export function DonateWidget() {
  const [params] = useSearchParams();

  const [frequency, setFrequency] = useState<Frequency>("one-time");
  const [preset, setPreset] = useState<number>(2000);
  const [custom, setCustom] = useState("");
  const [cause, setCause] = useState(GENERAL);
  const [showBank, setShowBank] = useState(false);
  const bankRef = useRef<HTMLDivElement>(null);

  const campaignParam = params.get("campaign");
  useEffect(() => {
    setCause(
      campaignParam && CAUSES.some((c) => c.slug === campaignParam) ? campaignParam : GENERAL,
    );
  }, [campaignParam]);

  const customNum = Number(custom);
  const customValid = custom !== "" && Number.isFinite(customNum) && customNum >= MIN_AMOUNT;
  const invalid = custom !== "" && !customValid;
  const amount = customValid ? Math.round(customNum) : preset;
  const causeName =
    cause === GENERAL
      ? "Where it's needed most"
      : (CAUSES.find((c) => c.slug === cause)?.title ?? "General");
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
    <div className="border-line shadow-lift rounded-3xl border bg-white p-6 sm:p-8">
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
            className="border-line focus:border-brand focus:ring-brand/20 mt-1.5 w-full cursor-pointer rounded-xl border bg-white px-4 py-3 text-base focus:ring-2 focus:outline-none"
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
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={revealBank}
            disabled={invalid}
          >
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
          <p className="text-ink-soft text-center text-xs">
            Eligible for 50% tax deduction under Section 80G (old tax regime).
          </p>
        </div>
      </div>

      <div
        ref={bankRef}
        id="bank-details"
        tabIndex={-1}
        hidden={!showBank}
        className="border-line mt-8 scroll-mt-28 space-y-6 border-t pt-8 outline-none"
      >
        <div>
          <p className="text-accent text-sm font-bold">Step 1</p>
          <h3 className="mt-1 font-sans text-lg font-bold">
            Pay {formatINR(amount)} by UPI or bank transfer
          </h3>
          {frequency === "monthly" && (
            <p className="text-ink-soft mt-2 text-sm">
              For monthly giving, set up a UPI AutoPay mandate or a standing instruction with your
              bank to the account below.
            </p>
          )}
        </div>
        <Button asChild variant="brand" className="w-full sm:hidden">
          <a href={upiLink(amount, `Donation - ${causeName}`)}>
            <Smartphone aria-hidden /> Open UPI app to pay {formatINR(amount)}
          </a>
        </Button>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="bg-muted/70 rounded-2xl p-4">
            <p className="flex items-center gap-2 font-semibold">
              <Smartphone aria-hidden className="text-brand size-4" /> UPI
            </p>
            <figure className="mt-3">
              <img
                src={upiQrSrc}
                alt={`UPI QR code to pay ${site.bank.upiPayeeName}`}
                width={160}
                height={160}
                className="size-40 rounded-xl bg-white p-2"
              />
              <figcaption className="text-ink-soft mt-2 text-xs">Scan with any UPI app</figcaption>
            </figure>
            <dl className="mt-2">
              <CopyField label="UPI ID" value={site.bank.upiId} />
              <div className="py-3">
                <dt className="text-ink-soft text-xs font-semibold tracking-wide uppercase">
                  Payee name
                </dt>
                <dd className="text-ink mt-0.5 text-[0.95rem]">
                  {site.bank.upiPayeeName}
                  {site.bank.upiPayeeName !== site.name && (
                    <span className="text-ink-soft"> (for {site.name})</span>
                  )}
                </dd>
              </div>
            </dl>
            <p className="text-ink-soft mt-1 text-xs">
              If the UPI app button does not work, scan the QR code or copy the UPI ID.
            </p>
            <a
              href={upiLink(amount, `Donation - ${causeName}`)}
              className="text-brand mt-2 hidden text-sm font-semibold underline sm:inline-block"
            >
              Pay with a UPI app on this device
            </a>
          </div>
          <div className="bg-muted/70 rounded-2xl p-4">
            <p className="flex items-center gap-2 font-semibold">
              <Landmark aria-hidden className="text-brand size-4" /> Bank transfer (NEFT / IMPS /
              RTGS)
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
          <p className="text-accent text-sm font-bold">Step 2</p>
          <h3 className="mt-1 font-sans text-lg font-bold">
            Send us your details for the 80G receipt
          </h3>
          <p className="text-ink-soft mt-2 text-sm">
            We'll pre-fill your amount and cause. Just add your name (as per PAN), PAN, address and
            transaction reference, then press send.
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
