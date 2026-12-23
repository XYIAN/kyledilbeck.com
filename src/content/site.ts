// Single source of truth for the site's wording. The resume (XYIAN/Resume) and LinkedIn drafts are
// meant to agree with this file. Role text is condensed from Kyle's own published site and resume;
// entries marked `pending` render a neutral placeholder until Kyle approves the wording.

export const site = {
  name: "Kyle Dilbeck",
  title: "Senior Software Engineer",
  tagline: "Full-stack engineering, built to scale and built for impact.",
  url: "https://kyledilbeck.com",
  location: "Irvine, CA",
  availability: "Open to full-time and contract (C2C) roles: on-site, hybrid or remote.",
  summary:
    "Senior full-stack engineer with 9+ years of experience. I build React and TypeScript front ends on .NET, Node and Python back ends, lead legacy modernizations, and set up the pipelines, standards and AI-agent workflows that let small teams ship quickly.",
  about: [
    "I started by building small things for fun: workout trackers, Arduino projects, simple games, a custom OS image for a Raspberry Pi. That turned into a first job automating work for a construction company, then a computer science degree, then freelance work for small businesses, and from there into startups and enterprise teams.",
    "The thread through all of it is modernization. I take software that has become slow to change (an ExtJS dealer system, a legacy PHP site, a single repository with a branch per customer) and move it onto a stack and a workflow a team can keep shipping on.",
  ],
  email: "Jobs@kyledilbeck.com",
  // Calendly page behind every "Book a Call" control, as on the WordPress site. The popup and badge
  // use the same colours as the WordPress badge (Calendly.initBadgeWidget on kyledilbeck.com).
  booking: {
    url: "https://calendly.com/xyian",
    popupUrl: "https://calendly.com/xyian?background_color=020202&text_color=ffc576&primary_color=ffc576",
    // The WordPress Booking page's inline scheduler settings, unchanged.
    inlineUrl:
      "https://calendly.com/xyian?hide_landing_page_details=1&hide_gdpr_banner=1&background_color=1a1a1a&text_color=ffc576&primary_color=f4a132",
    badgeColor: "#ffc576",
    badgeTextColor: "#060606",
  },
  photo: { src: "/images/kyle-dilbeck-720.webp", small: "/images/kyle-dilbeck-360.webp", width: 720, height: 991, alt: "Portrait of Kyle Dilbeck" },
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/kxdilbeck" },
    { label: "GitHub", href: "https://github.com/XYIAN" },
  ],
  // Published by the XYIAN/Resume repo (first release v2026.12); "latest" always serves the newest PDF.
  resumeUrl: "https://github.com/XYIAN/Resume/releases/latest/download/Kyle-Dilbeck-Resume.pdf",
  resumeReady: true,
} as const;

export const services: readonly { name: string; blurb: string }[] = [
  { name: "Web applications", blurb: "React and Next.js front ends with typed APIs behind them, from first screen to production." },
  { name: "Modernization", blurb: "Moving legacy front ends, back ends and version control onto current tools without stopping delivery." },
  { name: "Full stack", blurb: "Node, .NET, Python and Java services; PostgreSQL and SQL data; REST APIs." },
  { name: "Mobile", blurb: "Mobile-first web design and React Native." },
  { name: "Analytics and SEO", blurb: "GA4 and BigQuery reporting, dashboards for each team, and technical SEO." },
  { name: "Team and delivery", blurb: "Agile delivery, CI/CD pipelines, code review, documentation and mentoring." },
];

export type Role = {
  company: string;
  title: string;
  start: string;
  end: string;
  contract?: boolean;
  summary?: string;
  bullets: readonly string[];
  /** True while the wording is waiting for approval; summary and bullets are not rendered. */
  pending?: boolean;
};

export const roles: readonly Role[] = [
  {
    company: "CPT Group",
    title: "Sr. Software Engineer",
    start: "Jul 2025",
    end: "Present",
    // The five sentences Kyle approved for the resume (XYIAN/Resume v2026.12), word for word.
    bullets: [
      "Lead developer of the internal operations platform on a five-person team: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure.",
      "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review and staged promotion from development to production.",
      "Rebuilt how settlement websites are delivered, replacing a single legacy repository with a branch per site by 100+ clean per-site repositories created from a standard template with build, lint and release automation.",
      "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens, with device pairing and CI guards that block personal data from shipping.",
      "Wrote the team's engineering standards and architecture documentation and automated Jira reporting into Slack.",
    ],
  },
  {
    company: "XYIAN Software",
    title: "Founder and Lead Developer",
    start: "Jan 2024",
    end: "Present",
    summary:
      "I run development from first concept to deployment: leading small teams, working directly with clients, and keeping quality and performance high.",
    bullets: [
      "Lead teams of two to five from concept to launch, with hands-on code review.",
      "Shipped 20+ Next.js web applications, several on Django and FastAPI back ends.",
      "Built a custom TypeScript UI library with a full wiki.",
      "Build and maintain CI/CD pipelines in GitHub Actions for testing and deployment.",
      "Deliver and maintain private SaaS products for payments, analytics and real-time dashboards.",
    ],
  },
  {
    company: "Yamaha Motor",
    title: "Sr. Software Developer",
    start: "Apr 2023",
    end: "Sep 2024",
    contract: true,
    summary:
      "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team.",
    bullets: [
      "Released YDS Canada on React with two other developers, then YDS USA leading a group of twelve.",
      "Built and shipped 120+ screens that dealers use today.",
      "Created a TypeScript component library and snippet libraries to speed up development.",
      "Migrated 8 large codebases from CVS to GitHub and designed the team's Git workflow.",
      "Published VS Code extensions used by the YDS team, and wrote the wiki for components, practices and workflow.",
      "Built new REST APIs and maintained the Java back end.",
    ],
  },
  {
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
      "Built real-time dashboards for each internal team and presented KPIs to management and the board.",
      "Started the internal development team and automated repetitive work for operations, support and finance.",
      "Redesigned pages for color-blind-safe contrast and faster loading.",
    ],
  },
  {
    company: "Ikaun (via Neudesic)",
    title: "Full-Stack Developer",
    start: "Nov 2021",
    end: "Jul 2022",
    contract: true,
    summary: "Joined a fast-moving software startup building a knowledge platform.",
    bullets: ["Delivered 30+ features and web app capabilities in React, Node.js and C#."],
  },
  {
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
    company: "D&D Construction & Management",
    title: "Software Developer",
    start: "Jan 2016",
    end: "Dec 2020",
    summary:
      "Automated large projects in commercial construction, 3D modeling, drone surveying and web development.",
    bullets: [],
  },
];

export const skills: readonly { group: string; items: readonly string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "Python", "C#", "Java", "SQL", "PHP", "HTML", "CSS / SCSS"] },
  { group: "Front end", items: ["React", "Next.js", "React Native", "Redux Toolkit", "PrimeReact", "MUI", "Tailwind CSS"] },
  { group: "Back end and data", items: ["Node.js", ".NET", "Django", "FastAPI", "Flask", "PostgreSQL", "REST APIs"] },
  { group: "Cloud and delivery", items: ["Azure", "AWS", "GCP", "GitHub Actions", "Docker", "Linux", "Netlify"] },
  { group: "Analytics and SEO", items: ["GA4", "Google Search Console", "BigQuery", "Web performance"] },
  { group: "Practice", items: ["Agile delivery", "Code review", "Mentoring", "Documentation", "AI coding agents"] },
];

export const education = {
  degree: "BS Computer Science, Software Engineering concentration",
  school: "California State University, Monterey Bay",
  years: "Aug 2018 to May 2021",
  note: "Led the computer science and dance clubs.",
} as const;

export const projects: readonly { name: string; href: string; kind: string; blurb: string }[] = [
  { name: "Bluon", href: "https://bluon.com", kind: "Contract", blurb: "Rebuilt the company site from legacy PHP to React and Node, mobile first." },
  { name: "Mumbo Beatz", href: "https://mumbobeatz.com", kind: "XYIAN Software", blurb: "Artist site built with Next.js and deployed on Netlify." },
  { name: "Juan Ruiz Sourcing", href: "https://juanruiz.work", kind: "XYIAN Software", blurb: "Consultant's site built with Next.js and deployed on Netlify." },
  { name: "Open source", href: "https://github.com/XYIAN", kind: "GitHub", blurb: "Public repositories from XYIAN and XYIAN Software." },
];

// Carried over from the current site, where they are already published.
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
      "Their React skills are top-notch, and they helped us create a really slick user interface and full website with great SEO. He is always there to answer questions and make changes, and really paid attention to the little things.",
    name: "Aaron W.",
    role: "CEO, D&D",
  },
];
