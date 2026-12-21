export const site = {
  name: "Asendai",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://asendai.in",
  email: "asendai.in@gmail.com",
  tagline: "Process improvement for growing teams",
  description: "Asendai maps how work moves through your business, finds where it gets stuck and helps you decide what to improve first.",
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? "",
};
export const nav = [
  { href: "/#workflow", label: "Workflow" },
  { href: "/#method", label: "How it works" },
];
