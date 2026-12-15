// Single source of truth for the site's wording. The resume and LinkedIn drafts are meant to
// agree with this file. Entries marked `pending` are shown with a neutral placeholder until
// Kyle approves the wording.

export const site = {
  name: "Kyle Dilbeck",
  title: "Senior Software Engineer",
  url: "https://kyledilbeck.com",
  summary:
    "Senior full-stack engineer with 9+ years of experience. I build React and TypeScript front ends on .NET and Python back ends in Azure, lead legacy migrations, and set up AI-agent engineering workflows for teams.",
  email: "Jobs@kyledilbeck.com",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kxdilbeck" },
    { label: "GitHub", href: "https://github.com/XYIAN" },
  ],
  // Published by the XYIAN/Resume repo once its first release exists.
  resumeUrl: "https://github.com/XYIAN/Resume/releases/latest/download/Kyle-Dilbeck-Resume.pdf",
  resumeReady: false,
} as const;

export type Role = {
  company: string;
  title: string;
  start: string;
  end: string;
  contract?: boolean;
  bullets: readonly string[];
  /** True while the wording is waiting for approval; bullets are not rendered. */
  pending?: boolean;
};

export const roles: readonly Role[] = [
  {
    company: "CPT Group",
    title: "Sr. Software Developer",
    start: "Jun 2025",
    end: "Present",
    pending: true,
    bullets: [],
  },
  {
    company: "XYIAN Software",
    title: "Founder and Lead Developer",
    start: "Jan 2024",
    end: "Present",
    bullets: [
      "Design, build and run Next.js sites and apps for small-business clients.",
      "Maintain a shared UI library and written engineering standards used across projects.",
    ],
  },
  {
    company: "Yamaha Motor",
    title: "Sr. Software Developer",
    start: "Apr 2023",
    end: "Sep 2024",
    contract: true,
    bullets: [
      "Led the migration of the dealer system for the USA and Canada from ExtJS to React.",
      "Moved legacy codebases from CVS to GitHub and built a shared component library.",
    ],
  },
  {
    company: "Bluon",
    title: "Full-Stack Developer",
    start: "Aug 2022",
    end: "Feb 2023",
    contract: true,
    bullets: [
      "Rebuilt a PHP application in React and Node.",
      "Built analytics dashboards on GA4 and BigQuery, and internal automations.",
    ],
  },
  {
    company: "Ikaun (via Neudesic)",
    title: "Full-Stack Developer",
    start: "Nov 2021",
    end: "Jul 2022",
    contract: true,
    bullets: [],
  },
  {
    company: "Media Capital",
    title: "Python Developer",
    start: "Dec 2020",
    end: "May 2021",
    contract: true,
    bullets: [],
  },
  {
    company: "D&D Construction & Management",
    title: "Software Developer",
    start: "Jan 2016",
    end: "Dec 2020",
    bullets: [],
  },
];

export const skills: readonly { group: string; items: readonly string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "C#", "Python", "Java", "SQL"] },
  { group: "Front end", items: ["React", "Next.js", "Tailwind CSS", "PrimeReact"] },
  { group: "Back end and data", items: [".NET", "Azure Functions", "Node.js", "PostgreSQL", "EF Core"] },
  { group: "Cloud, CI and AI tooling", items: ["Azure", "Terraform", "GitHub Actions", "Netlify", "AI coding agents"] },
];

export const education = {
  degree: "BS Computer Science (Software Engineering)",
  school: "California State University, Monterey Bay",
  year: "2020",
} as const;

export const projects: readonly { name: string; href: string; blurb: string }[] = [
  { name: "mumbobeatz.com", href: "https://mumbobeatz.com", blurb: "Artist site built with Next.js." },
  { name: "juanruiz.work", href: "https://juanruiz.work", blurb: "Sourcing consultant's site built with Next.js." },
];
