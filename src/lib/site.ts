export const site = {
  name: "ASND",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://asendai.in",
  email: "asendai.in@gmail.com",
  tagline: "Business optimisation and AI implementation",
  description: "ASND audits how work actually moves through your business, identifies the improvements worth making, and builds the right solution around your existing team and systems.",
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
};
export const nav = [
  { href: "/#method", label: "How it works" },
  { href: "/#receive", label: "What you receive" },
  { href: "/#calculator", label: "Calculator" },
  { href: "/#faq", label: "FAQ" },
];
