// Single source of truth for the site's wording. The resume (XYIAN/Resume) and LinkedIn drafts are
// meant to agree with this file. Role text is condensed from Kyle's own published site and resume;
// entries marked `pending` render a neutral placeholder until Kyle approves the wording.

import type { Art } from "@/components/WorkArt";

export const site = {
  name: "Kyle Dilbeck",
  title: "Senior Software Engineer",
  tagline: "Full-stack engineering, built to scale and built for impact.",
  url: "https://kyledilbeck.com",
  location: "Irvine, CA",
  availability: "Available for consulting and contract (C2C) work.",
  summary:
    "Senior full-stack engineer with ten years of shipping web applications, from single-handed builds to leading a 13-developer migration of a global dealer platform. Strongest in React and TypeScript with .NET, Python and Node back ends on Azure. Known for modernizing legacy systems, teaching the teams who inherit them, and building AI-agent workflows that keep quality gates in place.",
  about: [
    "I started by building small things for fun: workout trackers, Arduino projects, simple games, a custom OS image for a Raspberry Pi. That turned into a first job automating work for a construction company, then a computer science degree, then freelance work for small businesses, and from there into startups and enterprise teams.",
    "The thread through all of it is modernization. I take software that has become slow to change (an ExtJS dealer system, a legacy PHP site, a single repository with a branch per customer) and move it onto a stack and a workflow a team can keep shipping on.",
  ],
  email: "Jobs@kyledilbeck.com",
  // Calendly page behind every "Book a Call" control, as on the WordPress site. Its colours come from
  // the theme (src/styles/themes); inlineOptions are the WordPress Booking page's settings.
  booking: {
    url: "https://calendly.com/xyian",
    inlineOptions: "hide_landing_page_details=1&hide_gdpr_banner=1",
  },
  photo: { src: "/images/kyle-dilbeck-720.webp", small: "/images/kyle-dilbeck-360.webp", width: 720, height: 991, alt: "Portrait of Kyle Dilbeck" },
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kxdilbeck" },
    { label: "GitHub", href: "https://github.com/XYIAN" },
  ],
  // This site's own code, public since 2026-12-24.
  codeUrl: "https://github.com/XYIAN/kyledilbeck.com",
  // Published by the XYIAN/Resume repo (first release v2026.12); "latest" always serves the newest PDF.
  resumeUrl: "https://github.com/XYIAN/Resume/releases/latest/download/Kyle-Dilbeck-Resume.pdf",
  resumeReady: true,
  // Google Analytics 4, the same property as on the WordPress site. A public ID, not a secret.
  analyticsId: "G-HVHTDEQ8P9",
} as const;

export type ServiceId = "web" | "modernization" | "full-stack" | "mobile" | "analytics" | "delivery";
/** What each card opens is in service-details.ts. */
export const services: readonly { id: ServiceId; name: string; blurb: string }[] = [
  { id: "web", name: "Web applications", blurb: "React and Next.js front ends with typed APIs behind them, from first screen to production." },
  { id: "modernization", name: "Modernization", blurb: "Moving legacy front ends, back ends and version control onto current tools without stopping delivery." },
  { id: "full-stack", name: "Full stack", blurb: "Node, .NET, Python and Java services; PostgreSQL and SQL data; REST APIs." },
  { id: "mobile", name: "Mobile", blurb: "Mobile-first web design and React Native." },
  { id: "analytics", name: "Analytics and SEO", blurb: "GA4 and BigQuery reporting, dashboards for each team, and technical SEO." },
  { id: "delivery", name: "Team and delivery", blurb: "Agile delivery, CI/CD pipelines, code review, documentation and mentoring." },
];

/** Never changes once live: links use it (`/#job-yamaha`). */
export type JobId = "cpt" | "xyian" | "yamaha" | "bluon" | "ikaun" | "media-capital" | "freelance" | "dd";

export type Role = {
  id: JobId;
  company: string;
  title: string;
  start: string;
  end: string;
  contract?: boolean;
  summary?: string;
  bullets: readonly string[];
  /** Shown large in the timeline. The number must be in this job's own text; tests/timeline.test.mjs compares them. */
  figure?: { value: string; label: string };
  /** True while the wording is waiting for approval; summary and bullets are not rendered. */
  pending?: boolean;
};

export const roles: readonly Role[] = [
  {
    id: "cpt",
    company: "CPT Group Inc.",
    title: "Sr. Software Engineer",
    start: "Jul 2025",
    end: "Present",
    figure: { value: "100+", label: "site repositories created" },
    // The same words as the resume (XYIAN/Resume). Change both together.
    bullets: [
      "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure.",
      "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review and staged promotion from development to production.",
      "Rebuilt how settlement websites are delivered, replacing a single legacy repository with a branch per site by 100+ clean per-site repositories created from a standard template with build, lint and release automation.",
      "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens, with device pairing and CI guards that block personal data from shipping.",
      "Wrote the team's engineering standards and architecture documentation and automated Jira reporting into Slack.",
    ],
  },
  {
    id: "xyian",
    company: "XYIAN Software",
    title: "Founder & Tech Consultant",
    start: "Jan 2024",
    end: "Present",
    figure: { value: "12", label: "Next.js applications shipped" },
    summary:
      "I now work with XYIAN Software as a tech consultant. My primary full-time role is at CPT Group Inc. Before that, I oversaw all aspects of development, from initial concept to deployment.",
    bullets: [
      "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review.",
      "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19.",
      "Built a custom TypeScript UI component library with a full wiki, reused across client projects.",
      "Delivered and maintained private SaaS products for payments, analytics, real-time dashboards and productivity, with GitHub Actions pipelines for automated testing and deployment.",
    ],
  },
  {
    id: "yamaha",
    company: "Yamaha Motor",
    title: "Sr. Software Developer",
    start: "Apr 2023",
    end: "Sep 2024",
    figure: { value: "120+", label: "screens shipped" },
    contract: true,
    summary:
      "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team.",
    bullets: [
      "Released YDS Canada on React with two other developers, then YDS USA with twelve.",
      "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them.",
      "Created a TypeScript component library and snippet libraries to speed up development.",
      "Migrated 8 large codebases from CVS to GitHub and designed the team's Git workflow.",
      "Published a set of VS Code extensions to the Marketplace, and wrote the wiki for components, practices and workflow.",
    ],
  },
  {
    id: "bluon",
    company: "Bluon",
    title: "Full-Stack Developer",
    start: "Aug 2022",
    end: "Feb 2023",
    contract: true,
    summary:
      "Worked across teams as the developer for whatever the business needed next: analytics, legacy rebuilds, internal tools and SEO.",
    bullets: [
      "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design.",
      "Designed user analytics with GA4 in React and React Native.",
      "Built real-time dashboards for each internal team, and presented progress and user analytics to the CEO and COO weekly and to the board.",
      "Managed an internal development team and automated repetitive work for operations, support and finance.",
      "Redesigned pages for color-blind-safe contrast and faster loading.",
    ],
  },
  {
    id: "ikaun",
    company: "Ikaun",
    title: "Full-Stack Developer",
    start: "May 2021",
    end: "Jul 2022",
    figure: { value: "30+", label: "features delivered" },
    contract: true,
    bullets: [
      "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up.",
      "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6.",
      "Wrote a library of custom hooks that removed repeated business logic, and introduced web analytics.",
    ],
  },
  {
    id: "media-capital",
    company: "Media Capital",
    title: "Python Developer",
    start: "Dec 2020",
    end: "May 2021",
    contract: true,
    bullets: [
      "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control.",
    ],
  },
  {
    id: "freelance",
    company: "Freelance",
    title: "Developer",
    start: "2020",
    end: "2021",
    summary: "Websites and web apps for small businesses and contracts of all sizes.",
    bullets: [
      "Built booking systems, traffic analytics, React web apps, API integrations and back-end reworks.",
    ],
  },
  {
    id: "dd",
    company: "D&D Construction & Management",
    title: "Associate Software Engineer",
    start: "Jan 2016",
    end: "Dec 2020",
    figure: { value: "200+", label: "sites with automated drone flights" },
    bullets: [
      "Built an in-house image management application for site and RFI photos, and an employee portal for time, tasks, plans and schedules; migrated the company web application to React and Node.js.",
      "Programmed automated drone flights at more than 200 sites for 3D modeling, measurement and time-lapse capture.",
    ],
  },
];

export const skills = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "C#", "Java", "SQL", "PHP", "HTML", "CSS / SCSS"] },
  { group: "Front end", items: ["React", "Next.js", "React Native", "Redux Toolkit", "PrimeReact", "MUI", "Tailwind CSS"] },
  { group: "Back end and data", items: [".NET", "Node.js", "Express", "Django", "FastAPI", "Flask", "PostgreSQL", "MongoDB", "REST APIs"] },
  { group: "Cloud and delivery", items: ["GitHub", "Azure", "AWS", "GCP", "Docker", "Kubernetes", "Terraform", "GitHub Actions", "Linux", "Netlify"] },
  { group: "Analytics and SEO", items: ["GA4", "Google Search Console", "BigQuery", "Web performance"] },
  { group: "Practice", items: ["AI-agent workflows", "Code review", "Technical writing", "Team leadership", "Mentoring", "Agile", "Jira"] },
] as const satisfies readonly { group: string; items: readonly string[] }[];

export type ToolName = (typeof skills)[number]["items"][number];

export const education = {
  degree: "BS Computer Science, Software Engineering concentration",
  school: "California State University, Monterey Bay",
  years: "Aug 2018 to May 2021",
  note: "Led the computer science and dance clubs.",
} as const;

// Pictures are the public home pages as captured on 2026-12-23.
// Bluon has a drawing, because its site today may be a later redesign. `source` is the site's public code.
// Without `href` it is a private build: the card says so. `clip` names three files in public/clips (docs/clip-cards.md).
type Project = { kind: string; blurb: string; picture: { image: string } | { art: Art } | { clip: string } };
export type LinkedProject = Project & { name: ProjectName; href: string; source?: string };
type PrivateProject = Project & { name: string; href?: undefined };
export type ProjectName = "Bluon" | "Mumbo Beatz" | "Juan Ruiz Sourcing" | "Open source";
export const projects: readonly (LinkedProject | PrivateProject)[] = [
  { name: "Gatewright", picture: { clip: "gatewright" }, kind: "My own game", blurb: "A space game for the browser, built with Svelte and TypeScript. It draws everything with its own code, without a game engine." },
  { name: "Motion Lab", picture: { clip: "motion-lab" }, kind: "My own project", blurb: "Six small pieces on how things move on a screen, built in Svelte without an animation library." },
  { name: "Bluon", href: "https://bluon.com", picture: { art: "rebuild" }, kind: "Contract", blurb: "Rebuilt the company site from legacy PHP to React and Node, mobile first." },
  { name: "Mumbo Beatz", href: "https://mumbobeatz.com", source: "https://github.com/XYIANSoftware/mumbo-web", picture: { image: "/images/work-mumbo-beatz.webp" }, kind: "XYIAN Software", blurb: "Artist site built with Next.js and deployed on Netlify." },
  { name: "Juan Ruiz Sourcing", href: "https://juanruiz.work", source: "https://github.com/XYIANSoftware/ruiz-sourcing", picture: { image: "/images/work-juan-ruiz-sourcing.webp" }, kind: "XYIAN Software", blurb: "Consultant's site built with Next.js and deployed on Netlify." },
  { name: "Open source", href: "https://github.com/XYIAN", picture: { art: "branches" }, kind: "GitHub", blurb: "Public repositories from XYIAN and XYIAN Software." },
];

/** The projects anyone can open, by name: only these can be named in a popup. */
export const linkedProjects = (names: readonly ProjectName[] = []) =>
  projects.filter((p): p is LinkedProject => p.href !== undefined && names.includes(p.name));

// Public example projects. Each blurb claims no more than the project's own README.
export const examples: readonly { tool: ToolName; name: string; href: string; blurb: string }[] = [
  { tool: "Express", name: "express-books-api", href: "https://github.com/XYIAN/express-books-api", blurb: "A small REST API for books in TypeScript and Express 5, with an API description that is checked by tests." },
  { tool: "AWS", name: "aws-private-file-links", href: "https://github.com/XYIAN/aws-private-file-links", blurb: "A service that hands out five-minute links to private files in S3. Tested on a local S3 stand-in, never deployed to AWS." },
  { tool: "Terraform", name: "terraform-guardrails", href: "https://github.com/XYIAN/terraform-guardrails", blurb: "Small AWS and Azure projects that an AI agent can edit and test, but not apply. Never applied to a real cloud." },
];

// Carried over from the WordPress site, where they were already published.
export const testimonials: readonly { quote: string; name: string; role: string }[] = [
  {
    quote:
      "As the Chief Operating Officer, Kyle was a pleasure to work with and manage. Kyle is highly organized, with a great eye for details, and always willing to go the extra mile. Kyle consistently provided us with excellent results and was an invaluable asset to our team.",
    name: "Danica Bunnett",
    role: "Chief Operating Officer, Bluon Inc",
  },
  {
    quote:
      "Kyle was a great teammate, always reliable and hard working. Kyle thrived on tackling problems that required out-of-the-box solutions and was always up for the challenge. Most importantly, Kyle had a high degree of integrity and was supportive of other team members.",
    name: "Tanner Morgan",
    role: "Director of Operations, Bluon Inc",
  },
  {
    quote:
      "He got me up and running with a full website, booking and contact systems, and even set up my Google and Yelp business accounts. Plus, he automated everything so it all works together like magic.",
    name: "Ciara Bravo",
    role: "CEO, Looks Delivered LLC",
  },
  {
    quote:
      "Even though I had a jumble of ideas in my head, Kyle helped me turn them into an organized and visually appealing website. His expertise and attention to detail made the process a breeze.",
    name: "Amanda M.",
    role: "Small business owner, Integrated Health",
  },
  {
    quote:
      "Kyle's React expertise is first-rate. He built us a polished user interface and a complete website with strong SEO. He was always available to answer questions and make changes, and his attention to detail showed throughout.",
    name: "Aaron W.",
    role: "CEO, D&D",
  },
];
