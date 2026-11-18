import { site } from "./site";
/**
 * Legal & compliance pages. Body uses markdown-lite ("## " headings, "- " bullets, **bold**).
 * These are templates — have them reviewed by a lawyer before launch.
 */
export interface LegalPage {
  slug: string;
  title: string;
  description: string;
  updated: string;
  body: string;
}

const org = "Sahas Welfare Society";
const email = site.contact.email;
const phone = site.contact.phone;

export const legalPages: LegalPage[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    description: `How ${org} collects, uses and protects your personal data, in line with India's Digital Personal Data Protection Act, 2023.`,
    updated: "2026-11-01",
    body: `${org} ("Sahas", "we", "us") respects your privacy. This policy explains what personal data we collect, why, and the rights you have under the Digital Personal Data Protection Act, 2023 (DPDP Act).

## Who we are

${org} is a registered society based in Rohtak, Haryana, India. For the purposes of the DPDP Act, we are the **Data Fiduciary** for personal data collected through this website.

## What we collect

- **Information you give us:** your name, mobile number, email, city, PAN and address (for 80G receipts), and any message you send through our forms, WhatsApp or email.
- **Donation details:** amount, date and transaction reference. We never see or store your card, UPI PIN or bank login — payments happen in your own banking app.
- **Usage data (only with consent):** privacy-friendly, cookie-less analytics such as pages visited and device type, without identifying you.

## How our forms work

Our website has no database. When you submit a form, your details are placed into a pre-filled WhatsApp message or email on your own device. Nothing is sent until you press send in WhatsApp or your email app. Once received, your message is stored in our WhatsApp and email accounts.

## Why we use your data

- To respond to your enquiry, volunteer application or partnership request
- To issue donation receipts and file Form 10BD / issue Form 10BE under the Income Tax Act
- To send you updates, only if you ask for them
- To meet legal and audit obligations

We rely on your **consent**, and on legitimate uses permitted by the DPDP Act, such as complying with law.

## Sharing

We do not sell or rent your personal data. We share it only with:

- The Income Tax Department, as required for 80G reporting
- Our auditors, under confidentiality
- Service providers we use to communicate (e.g. WhatsApp, email), under their own privacy terms

## How long we keep it

Donation records are kept for 8 years as required by tax law. Enquiries and volunteer applications are deleted within 2 years unless you remain actively involved.

## Your rights

Under the DPDP Act you may:

- Access a summary of the personal data we hold about you
- Correct or update inaccurate data
- Ask us to erase data we no longer need
- Withdraw consent at any time
- Nominate another person to exercise your rights
- Raise a grievance with us, and then with the Data Protection Board of India

## Children's data

We do not knowingly collect personal data from children through this website. Beneficiary information is collected offline with verifiable consent from a parent or guardian.

## Security

We limit access to personal data to staff who need it, and use secure, access-controlled accounts.

## Grievance officer

Contact our Grievance Officer at **${email}** or **${phone}**. We will acknowledge within 7 days and resolve within 30 days.

## Changes

We may update this policy. The latest version will always be on this page with its date.`,
  },
  {
    slug: "terms",
    title: "Terms of Use",
    description: `The terms that apply when you use the ${org} website.`,
    updated: "2026-11-01",
    body: `By using this website you agree to these terms. If you do not agree, please do not use the site.

## Use of the website

- You may browse, share and link to our pages for personal and non-commercial purposes.
- You must not misuse the site, attempt to disrupt it, or use it for anything unlawful.

## Content and intellectual property

All text, logos and original images belong to ${org} or are used under licence. You may share our stories with credit and a link back. Please ask before using our logo or photographs.

## Donations

Donations are voluntary and are used for our charitable objectives. Where a donation is made for a specific campaign, we use it for that purpose; if a campaign is over-funded, surplus funds go to the closest related program. See our Refund & Cancellation Policy.

## Accuracy

We work hard to keep information accurate, but we cannot guarantee it is always complete or current. Impact figures are updated periodically.

## External links

Links to other websites are provided for convenience. We are not responsible for their content or privacy practices.

## Liability

To the extent permitted by law, ${org} is not liable for any loss arising from use of this website.

## Governing law

These terms are governed by the laws of India. Courts in Rohtak, Haryana have jurisdiction.

## Contact

Questions? Write to ${email}.`,
  },
  {
    slug: "refund-policy",
    title: "Refund & Cancellation Policy",
    description: `When and how ${org} refunds donations, and how to cancel a recurring donation.`,
    updated: "2026-11-01",
    body: `We are grateful for every donation. Because donations are used promptly for our work and are reported to the Income Tax Department, they are generally non-refundable — but we will always correct genuine mistakes.

## When we refund

- **Duplicate or wrong amount:** if you donated twice by mistake or entered the wrong amount.
- **Unauthorised transaction:** if a payment was made from your account without your permission.
- **Technical error:** if you were charged but the transaction failed.

## How to request a refund

Message us on WhatsApp (${phone}) or email ${email} within **15 days** of the donation, with:

- Your name and mobile number
- Date and amount of the donation
- Transaction reference / UTR number
- Reason for the refund

We will confirm within 7 working days and, if approved, refund to the original account within 10 working days.

## 80G receipts

If a refund is made, any receipt issued for that donation is cancelled and it will not be reported in Form 10BD.

## Cancelling a monthly donation

Monthly donations are set up through your own bank standing instruction or UPI AutoPay mandate. You can cancel them at any time in your banking or UPI app. Please also let us know so we can update our records.`,
  },
  {
    slug: "safeguarding",
    title: "Child Protection & Safeguarding Policy",
    description: `How ${org} keeps children and vulnerable adults safe in all our work.`,
    updated: "2026-11-01",
    body: `${org} has **zero tolerance** for abuse or exploitation of children and vulnerable adults. Every staff member, volunteer, partner and visitor must follow this policy.

## Our commitments

- Every child has the right to be safe, heard and treated with dignity.
- We follow the Protection of Children from Sexual Offences (POCSO) Act, 2012 and the Juvenile Justice Act, 2015.
- All staff and long-term volunteers undergo background checks and safeguarding training.

## Code of conduct

Anyone working with us must:

- Never be alone with a child out of sight of others
- Never use physical punishment or humiliating language
- Never contact a child privately on phone or social media
- Never take or share photos of children without written consent from a parent or guardian
- Report any concern immediately

## Images and stories

We publish photos and stories only with informed, written consent. We change names and avoid details that could identify a child's location. Images must show people with dignity, never in a degrading way.

## Reporting a concern

If you see or suspect abuse, report it to our Safeguarding Officer at **${email}** or **${phone}**, marked "Confidential". You can also call the national CHILDLINE number **1098**.

All reports are taken seriously, handled confidentially and, where required, reported to the police and Child Welfare Committee.

## Oversight

Our Board's Safeguarding Committee reviews this policy every year and all incidents every quarter.`,
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    description: `What cookies and local storage the ${org} website uses, and how to control them.`,
    updated: "2026-11-01",
    body: `We keep tracking to a minimum. We do not use advertising or social-media tracking cookies.

## What we use

- **Consent preference (essential):** stored in your browser's local storage so we remember whether you accepted or declined analytics. It never leaves your device.
- **Privacy-friendly analytics (optional):** if you click "Accept", we load Plausible Analytics, which counts visits without cookies and without collecting personal data.

## Third-party content

Some pages embed YouTube videos. These load only when you click play, and YouTube's own cookie policy then applies.

## Changing your choice

Clear this site's data in your browser settings and the consent banner will appear again on your next visit.

## Questions

Email ${email}.`,
  },
  {
    slug: "accessibility",
    title: "Accessibility Statement",
    description: `${org} is committed to making our website usable by everyone, including people with disabilities.`,
    updated: "2026-11-01",
    body: `We want everyone to be able to learn about our work, donate and get involved — whatever device or assistive technology they use.

## Our standard

We aim to meet the **Web Content Accessibility Guidelines (WCAG) 2.2, level AA**.

## What we have done

- Every page can be used with a keyboard alone, with visible focus indicators
- A "Skip to content" link on every page
- Text and buttons meet AA colour-contrast requirements
- Meaningful alternative text for images
- Form fields have labels, and errors are announced to screen readers
- Animations are turned off if you have enabled "reduce motion" on your device
- The site works at 360px wide and when zoomed to 200%

## Known limitations

- Some older PDF reports may not be fully accessible. Ask us for an accessible version and we will send it.
- Embedded third-party content (such as YouTube) may not fully meet our standards.

## Feedback

If you face any barrier on this website, please tell us at ${email} or ${phone}. We aim to respond within 5 working days.`,
  },
];

export function getLegalPage(slug: string): LegalPage | undefined {
  return legalPages.find((p) => p.slug === slug);
}
