import type { SiteIdentityContent } from "../types";

const githubHref = "https://github.com/osga24";

export const siteIdentityContent: SiteIdentityContent = {
  title: "OsGa.dev",
  githubHref,
  socialLinks: [
    {
      label: "GitHub",
      href: githubHref,
      icon: "simple-icons:github",
    },
    {
      label: "X",
      href: "https://x.com/osga24",
      icon: "simple-icons:x",
    },
    {
      label: "LinkedIn",
      href: "https://linkedin.com/in/osga",
      icon: "simple-icons:linkedin",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/osga.dev/",
      icon: "simple-icons:instagram",
    },
  ],
  quickLinks: [
    {
      label: "Blog",
      href: "https://blog.osga.dev",
    },
    {
      label: "Now",
      href: "https://blog.osga.dev/now/",
    },
    {
      label: "Resume",
      href: "/resume",
    },
  ],
};
