// What a "What I do" card shows when it opens. Every example is copied word for word from that job's text in site.ts;
// tests/services.test.mjs fails if it is not. Nothing here may be a guess.
import type { ProjectName } from "./projects";
import type { JobId, ServiceId, ToolName } from "./site";

export type ServiceDetail = {
  examples: readonly { job: JobId; text: string }[];
  /** Portfolio sites and public example projects that show this kind of work. */
  projects?: readonly ProjectName[];
  repo?: ToolName;
  /** Kyle in his own words. Only a line that he picked himself. */
  say: string;
};

export const serviceDetails: Record<ServiceId, ServiceDetail> = {
  web: {
    say: "I like owning a screen all the way: the design, the typed API behind it, and the day it goes live.",
    examples: [
      { job: "xyian", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19." },
      { job: "yamaha", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them." },
    ],
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  modernization: {
    say: "This is the thread through all my work: taking software that has become slow to change and making it easy to ship again.",
    examples: [
      { job: "yamaha", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team." },
      { job: "cpt", text: "Rebuilt how settlement websites are delivered, replacing a single legacy repository with a branch per site by 100+ clean per-site repositories created from a standard template with build, lint and release automation." },
    ],
    projects: ["Bluon"],
  },
  "full-stack": {
    say: "I am comfortable on both sides of the API, so I can follow a problem to wherever it really is.",
    examples: [
      { job: "cpt", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure." },
      { job: "media-capital", text: "Built a Python and Flask system that tested high-traffic web features automatically, with a React dashboard for real-time monitoring and control." },
    ],
    repo: "Express",
  },
  mobile: {
    say: "I start with the small screen. If it works there, the big one is easy.",
    examples: [
      { job: "bluon", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design." },
      { job: "ikaun", text: "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up." },
    ],
    projects: ["Bluon"],
  },
  analytics: {
    say: "I want to know what people really do with what I built, and show it in a way every team can read.",
    examples: [
      { job: "bluon", text: "Designed user analytics with GA4 in React and React Native." },
      { job: "bluon", text: "Built real-time dashboards for each internal team, and presented progress and user analytics to the CEO and COO weekly and to the board." },
    ],
  },
  delivery: {
    say: "Good habits beat heroics: small changes, automatic checks, and a review before anything ships.",
    examples: [
      { job: "cpt", text: "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review and staged promotion from development to production." },
      { job: "xyian", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review." },
    ],
    repo: "Terraform",
  },
};
