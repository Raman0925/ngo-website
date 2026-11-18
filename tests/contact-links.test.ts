import { describe, expect, it } from "vitest";
import { formatMessage, mailtoUrl, whatsappUrl } from "~/lib/contact-links";

describe("contact links", () => {
  it("formats a message and skips empty fields", () => {
    const msg = formatMessage("Volunteer application", {
      Name: "Asha",
      Email: "",
      City: "  Hisar ",
    });
    expect(msg).toContain("*Volunteer application*");
    expect(msg).toContain("Name: Asha");
    expect(msg).toContain("City: Hisar");
    expect(msg).not.toContain("Email:");
  });

  it("builds a wa.me link to the Sahas number with encoded text", () => {
    const url = whatsappUrl("Hello & welcome");
    expect(url.startsWith("https://wa.me/917404112023?text=")).toBe(true);
    expect(url).toContain("Hello%20%26%20welcome");
  });

  it("builds a mailto link without WhatsApp bold markers", () => {
    const url = mailtoUrl("Subject here", "*Bold* body");
    expect(url.startsWith("mailto:welfaresocietysahas@gmail.com?subject=Subject%20here")).toBe(
      true,
    );
    expect(decodeURIComponent(url)).toContain("body=Bold body");
  });
});
