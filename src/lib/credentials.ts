import { site } from "~/content/site";

export const hasTaxApproval = Boolean(site.registration.eightyG);

export const TAX_NOTE = hasTaxApproval
  ? "Donations qualify for a 50% deduction under Section 133 of the Income-tax Act, 2025 (earlier Section 80G), if you file under the old tax regime."
  : "You get a receipt for every donation. If you need a tax-deduction certificate, please message us before you donate.";
