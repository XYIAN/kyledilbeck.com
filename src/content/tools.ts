// Where each tool was used, for the popups in "Tools I use". Design and rules: docs/tool-popups.md.
// Company, title and dates live in site.ts. Beside each sentence about a job stands the resume text it
// is based on; tests/tools.test.mjs fails if that is not in the resume. Nothing here may be a guess: every job says where we know it from.
import type { ProjectName } from "./projects";
import type { JobId, ToolName } from "./site";

// Strongest first. The meaning of each is in docs/tool-popups.md, "Content".
const resume = "resume";
const resume2025 = "Feb 2025 resume";
const code = "public code";
const kyle = "Kyle, 2026-12-27";
export const sources = [resume, resume2025, code, kyle] as const;

/** The things to play with, each a component; the list is in Details.tsx. */
export type TryIt = "rest" | "sql" | "css" | "tailwind" | "react" | "mongo" | "actions" | "docker" | "terraform" | "kubernetes" | "ga4" | "speed" | "agents" | "review";

export type Tool = {
  /** Where the tool was used, and the source of that. The page shows them in the order of site.ts. */
  jobs: Partial<Record<JobId, (typeof sources)[number]>>;
  /** How this website uses the tool. Must be true of the code in this repository. */
  here?: string;
  /** Portfolio sites that use it, checked against their public code on 2026-12-23. */
  projects?: readonly ProjectName[];
  /** What it is, then how Kyle works with it. Rules: docs/tool-popups.md, "The new popup". */
  plain: { what: string; mine: string };
  tryIt?: TryIt;
  /** Something you do and not something you use, such as mentoring. The headings of the popup follow. */
  practice?: true;
  /** Each a plain sentence and the code behind its eye button: a file in content/samples, generic, never taken from
      a job. `notRun`: it needs a cloud account, a cluster or Docker, so only its syntax was checked, and the popup says so.
      Practice has none. */
  examples?: readonly { say: string; sample: string; notRun?: true }[];
  /** One thing done at that job, in plain words that Kyle approved. `text` is what it is based on, word for word. */
  did?: Partial<Record<JobId, { say: string; text: string; from: typeof resume | typeof resume2025 }>>;
};

export const tools: Record<ToolName, Tool> = {
  TypeScript: {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, bluon: resume2025, ikaun: resume2025, "media-capital": kyle, freelance: kyle },
    plain: {
      what: "TypeScript is a language for building websites and apps. It works like a spell checker for code: it points out many mistakes while you type, before a visitor can run into them.",
      mine: "I describe the shape of the data first, so many mistakes cannot even be written. When I change it in one place, I see every other place that has to change too.",
    },
    examples: [
      { say: "Say what a book is, so a mistake shows up at once.", sample: "typescript-shape.ts" },
      { say: "Check that it worked before using the answer.", sample: "typescript.ts" },
    ],
    did: {
      cpt: { say: "Screens for the company's internal operations platform, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA", from: resume },
      xyian: { say: "A set of ready-made screen parts, used again in client projects.", text: "Built a custom TypeScript UI component library with a full wiki, reused across client projects.", from: resume },
      yamaha: { say: "Ready-made screen parts, made to speed up the team's work.", text: "Created a TypeScript component library and snippet libraries to speed up development.", from: resume },
    },
    here: "Every component and all the content behind these pages.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  Python: {
    jobs: { cpt: kyle, xyian: resume, bluon: resume2025, ikaun: resume2025, "media-capital": resume, dd: resume2025 },
    plain: {
      what: "Python is a language that reads almost like English. People use it to automate chores, to work with data, and for the part of a website you do not see.",
      mine: "I often use it to connect things: read from one place, check it, pass it on. I write such jobs so that running them twice does no harm.",
    },
    examples: [
      { say: "Put the date a photo was last saved in its file name.", sample: "python-rename.py" },
      { say: "Find the words a text uses most.", sample: "python.py" },
    ],
    did: {
      xyian: { say: "The programs behind web applications.", text: "with Django and FastAPI back ends", from: resume },
      "media-capital": { say: "A system that tested busy web pages by itself.", text: "Built a Python and Flask system that tested high-traffic web features automatically", from: resume },
      dd: { say: "Drone flights that ran by themselves at more than 200 building sites.", text: "Individually created flight programs in over 200 sites for automated 3D modeling, measurements, timelapse and requested pictures from stakeholders. (python)", from: resume2025 },
    },
  },
  "C#": {
    jobs: { cpt: resume, ikaun: kyle },
    plain: {
      what: "C# (say \"C sharp\") is a language from Microsoft that many companies use for their business software.",
      mine: "It checks much of the work before the program ever runs. I make the code deal with a missing value, so it is never a surprise for the person using it.",
    },
    examples: [
      { say: "Check a new book, and say what is wrong in plain words.", sample: "csharp-check.cs" },
      { say: "Find the newer books on a shelf.", sample: "csharp.cs" },
    ],
    did: {
      cpt: { say: "Part of the service behind the company's internal operations platform, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API", from: resume },
      ikaun: { say: "A new web application, and older ones moved to a newer version.", text: "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6.", from: resume },
    },
  },
  Java: {
    jobs: { yamaha: resume, bluon: resume2025, dd: resume2025 },
    plain: {
      what: "Java is a language that has run large business systems for many years.",
      mine: "I built services for a worldwide dealer system with it. In a system that large I change one small piece at a time, so that what works keeps working.",
    },
    examples: [
      { say: "Lend a book to one person only, even if two ask at once.", sample: "java-lend.java" },
      { say: "List the newer books by title.", sample: "java.java" },
    ],
    did: {
      yamaha: { say: "The services behind more than 120 screens for dealers worldwide.", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them.", from: resume },
      dd: { say: "An in-house app for the photos from building sites.", text: "Created in house image management app for site and RFI pictures called D-Bot (Java)", from: resume2025 },
    },
  },
  PHP: {
    jobs: { xyian: kyle, bluon: resume },
    plain: {
      what: "PHP is the language behind many websites, WordPress among them. It puts the page together before it is sent to you.",
      mine: "I know it from older sites. Before I replace one, I write down what it really does, because the old code is often the only place where the rules are kept.",
    },
    examples: [
      { say: "Greet a visitor by the time of day where the website runs.", sample: "php-greeting.php" },
      { say: "Look up books without letting a stranger slip in a command.", sample: "php.php" },
    ],
    did: {
      bluon: { say: "The old PHP website, rebuilt with newer tools and designed for phones first.", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design.", from: resume },
    },
  },
  React: {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, bluon: resume, ikaun: resume, "media-capital": resume, freelance: resume, dd: resume },
    plain: {
      what: "React is a tool for building websites and apps from small parts, like building blocks. When something changes, it updates every place that shows it.",
      mine: "I keep each fact in one place and let the screen follow from it, so two parts of a page can never disagree. I have also taught it to other developers.",
    },
    tryIt: "react",
    examples: [
      { say: "A pile of books that keeps its own count.", sample: "react-pile.tsx" },
      { say: "A search box that counts the matches while you type.", sample: "react.tsx" },
    ],
    did: {
      cpt: { say: "Screens for the company's internal operations platform, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA", from: resume },
      xyian: { say: "12 web applications, and the existing ones brought up to date.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends, and upgraded every existing application to Python 3, Next.js 15 and React 19.", from: resume },
      yamaha: { say: "The system Yamaha's dealers use, moved from an older tool to React while I taught the team.", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team.", from: resume },
      bluon: { say: "The old website, rebuilt with newer tools and designed for phones first.", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design.", from: resume },
      ikaun: { say: "The screens of a new web application.", text: "Shipped a .NET web application with a React front end", from: resume },
      "media-capital": { say: "A dashboard to watch and control an automatic testing system.", text: "with a React dashboard for real-time monitoring and control.", from: resume },
      freelance: { say: "Web apps for clients.", text: "React web apps", from: resume },
      dd: { say: "The company's web application, moved to newer tools.", text: "migrated the company web application to React and Node.js", from: resume },
    },
    here: "Every part of these pages, this popup included.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  "Next.js": {
    jobs: { cpt: resume, xyian: resume, bluon: resume2025 },
    plain: {
      what: "Next.js builds whole websites on top of React. It can prepare pages ahead of time, so they open quickly and search engines can read them.",
      mine: "For every page I decide when it is made: ahead of time, or when somebody asks for it. Ahead of time is fastest, so I start there. This site is made that way.",
    },
    examples: [
      { say: "Make one page per book ahead of time, so nobody waits for it.", sample: "nextjs.tsx" },
      { say: "Give every book's page its own title, for the browser tab and for search engines.", sample: "nextjs-title.tsx" },
    ],
    did: {
      cpt: { say: "Office TV screens that show the state of the team's work, live.", text: "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens", from: resume },
      xyian: { say: "12 web applications that I built on my own.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed", from: resume },
    },
    here: "Builds every page ahead of time, so there is no server to wait for.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  "React Native": {
    jobs: { bluon: resume, ikaun: resume },
    plain: {
      what: "React Native is for building phone apps. Most of the code is written once and works on both iPhone and Android.",
      mine: "I built features for phone apps with it. On a phone the connection drops and space is short, so an app has to cope with both.",
    },
    examples: [
      { say: "A list of books you can tap.", sample: "react-native.tsx" },
      { say: "Share a book through the phone's own share menu.", sample: "react-native-share.tsx" },
    ],
    did: {
      bluon: { say: "Numbers that show how people use the website and the phone app.", text: "Designed user analytics with GA4 in React and React Native.", from: resume },
      ikaun: { say: "More than 30 features for a start-up that processes data, across its web and phone apps.", text: "Delivered more than 30 features across React, React Native and .NET for a data-processing start-up.", from: resume },
    },
  },
  ".NET": {
    jobs: { cpt: resume, ikaun: resume },
    plain: {
      what: ".NET (say \"dot net\") is Microsoft's toolbox for building programs, such as the services behind a company's software. Most people write C# with it.",
      mine: "I keep the rules here, behind the screens: who may do what, and what counts as valid. Every app then gets the same answer.",
    },
    examples: [
      { say: "Save a new book, or say what is missing.", sample: "dotnet-add.cs" },
      { say: "Look up one book, or say that it is not there.", sample: "dotnet.cs" },
    ],
    did: {
      cpt: { say: "Part of the service behind the company's internal operations platform, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API", from: resume },
      ikaun: { say: "A new web application, and older ones moved to a newer version.", text: "Shipped a .NET web application with a React front end and migrated older applications from .NET Framework 3.5 and 4.8 to .NET 6.", from: resume },
    },
  },
  "Node.js": {
    jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: resume, ikaun: resume2025, "media-capital": resume2025, freelance: kyle, dd: resume },
    plain: {
      what: "Node.js runs JavaScript outside the web browser. So one language can serve both the page you see and the program behind it.",
      mine: "It is at its best with many small requests at once, because it does not stand still while it waits for a database. Heavy calculations I give to something else.",
    },
    examples: [
      { say: "Answer a visitor, with nothing extra installed.", sample: "nodejs-server.mjs" },
      { say: "Count the errors in a very large file, line by line.", sample: "nodejs.mjs" },
    ],
    did: {
      bluon: { say: "The old website, rebuilt with newer tools and designed for phones first.", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design.", from: resume },
      dd: { say: "The company's web application, moved to newer tools.", text: "migrated the company web application to React and Node.js", from: resume },
    },
  },
  Django: {
    jobs: { xyian: resume },
    plain: {
      what: "Django is a complete kit for building web applications in Python. It comes with sign-in, a way to store data and pages to manage the content.",
      mine: "I let it handle what is easy to get wrong, such as passwords and database changes, and spend my time on what makes the product special.",
    },
    examples: [
      { say: "A page to list, filter and search the books, in a few lines.", sample: "django-admin.py" },
      { say: "Send the newer books to a screen.", sample: "django.py" },
    ],
    did: {
      xyian: { say: "The programs behind web applications.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends", from: resume },
    },
  },
  FastAPI: {
    jobs: { xyian: resume, "media-capital": resume2025 },
    plain: {
      what: "FastAPI is a kit for building web services in Python. It checks what comes in, and writes the guide for other developers by itself.",
      mine: "I describe once what valid data looks like. Bad requests are then refused at the door, and the guide for other developers stays up to date.",
    },
    examples: [
      { say: "Refuse a book with no title or an impossible year.", sample: "fastapi.py" },
      { say: "Look up one book, or say that it is not there.", sample: "fastapi-find.py" },
    ],
    did: {
      xyian: { say: "The programs behind web applications.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends", from: resume },
      "media-capital": { say: "The service that fed live numbers to a monitoring dashboard.", text: "Designed a scalable REST API using Flask and FastAPI, enabling seamless data retrieval for real-time monitoring dashboards.", from: resume2025 },
    },
  },
  Flask: {
    jobs: { "media-capital": resume },
    plain: {
      what: "Flask is a small kit for building websites and web services in Python. It starts with very little, and you add what you need.",
      mine: "I built an automatic testing system with it. Flask suits that kind of work: a small core, and only the parts the job needs.",
    },
    examples: [
      { say: "Download the list of books as a spreadsheet file.", sample: "flask-download.py" },
      { say: "Look up one book, or say that it is not there.", sample: "flask.py" },
    ],
    did: {
      "media-capital": { say: "A system that tested busy web pages by itself.", text: "Built a Python and Flask system that tested high-traffic web features automatically", from: resume },
    },
  },
  PostgreSQL: {
    jobs: { cpt: resume, xyian: kyle, bluon: resume2025 },
    plain: {
      what: "PostgreSQL is a database: it keeps records safe and organized, and finds the right ones quickly. It is free to use, and you ask it questions in SQL.",
      mine: "I put the important rules in the database itself, such as one open loan per book. Then they hold even when a program has a mistake.",
    },
    tryIt: "sql",
    examples: [
      { say: "Make sure a book is never lent to two people at the same time.", sample: "postgresql-loans.sql" },
      { say: "Find the latest book of every author.", sample: "postgresql.sql" },
    ],
    did: {
      cpt: { say: "Part of the company's internal operations platform, which keeps its data in PostgreSQL, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL", from: resume },
    },
  },
  "REST APIs": {
    jobs: { cpt: kyle, xyian: kyle, yamaha: resume, bluon: kyle, ikaun: kyle, "media-capital": resume2025, freelance: kyle, dd: resume2025 },
    plain: {
      what: "A REST API is how two programs talk over the internet. One asks a clear question, such as \"Show me book 42\", and the other sends back the answer. Most apps on your phone do this all day.",
      mine: "I agree on the questions and answers first, so both sides can be built at the same time. When something goes wrong, the answer says clearly what.",
    },
    tryIt: "rest",
    examples: [
      { say: "Ask the server for one book.", sample: "rest-ask.mjs" },
      { say: "Answer that question, on the server.", sample: "rest-answer.mjs" },
      { say: "Tell people what happened when it goes wrong.", sample: "rest-fail.mjs" },
      { say: "The message itself, as it travels between two computers.", sample: "rest-raw.http" },
    ],
    did: {
      cpt: { say: "The company's internal operations platform: the screens, and the service behind them that sends the data.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API", from: resume },
      xyian: { say: "12 web applications, with their own back ends that answer the screens.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed, with Django and FastAPI back ends", from: resume },
      yamaha: { say: "More than 120 screens for dealers worldwide, and the Java services that feed them.", text: "Built, tested and shipped more than 120 screens used by dealers worldwide, with the Java REST services behind them.", from: resume },
      bluon: { say: "Connected outside software to new and existing projects.", text: "Integrating external software libraries and APIs into new and existing projects", from: resume2025 },
      ikaun: { say: "A web application whose React screens talk to a .NET back end.", text: "Shipped a .NET web application with a React front end", from: resume },
      "media-capital": { say: "The service that fed live numbers to a monitoring dashboard.", text: "Designed a scalable REST API using Flask and FastAPI, enabling seamless data retrieval for real-time monitoring dashboards.", from: resume2025 },
      freelance: { say: "Booking systems and web apps, connected to outside services.", text: "Built booking systems, traffic analytics, React web apps, API integrations and back-end reworks.", from: resume },
      dd: { say: "A custom in-house service for the company's own apps.", text: "Created custom REST API (in-house & postman)", from: resume2025 },
    },
  },
  GitHub: {
    jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": kyle, freelance: kyle, dd: kyle },
    plain: {
      what: "GitHub keeps the code of a project and every change ever made to it. Teams use it to look at each other's work before it goes live.",
      mine: "I keep each change small and write down the reason. A colleague can check it in minutes, and years later we still know why it was made.",
    },
    examples: [
      { say: "Ask for a change, and let it in once a colleague agrees.", sample: "github.sh", notRun: true },
      { say: "Take back a change without losing its history.", sample: "github-undo.sh" },
    ],
    did: {
      cpt: { say: "More than 100 websites, each given its own clean place for its code.", text: "replacing a single legacy repository with a branch per site by 100+ clean per-site repositories created from a standard template with build, lint and release automation.", from: resume },
      yamaha: { say: "Eight large programs moved to GitHub, and the team's way of working with it designed.", text: "Migrated 8 large codebases from CVS to GitHub and designed the team's Git workflow.", from: resume },
    },
    here: "All of its code is public there.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  Azure: {
    jobs: { cpt: resume, ikaun: resume2025 },
    plain: {
      what: "Azure is Microsoft's cloud: computers, storage and databases that a company rents instead of buying its own.",
      mine: "I give each part only the access it needs, and keep passwords out of the code. Then one mistake stays a small one.",
    },
    examples: [
      { say: "Set up a place for a small service, with an identity of its own.", sample: "azure.sh", notRun: true },
      { say: "Let a service use a password that is kept in a safe, not in the code.", sample: "azure-secret.sh", notRun: true },
    ],
    did: {
      cpt: { say: "Part of the company's internal operations platform, which runs on Azure, built in a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure.", from: resume },
    },
  },
  Terraform: {
    jobs: { cpt: resume },
    plain: {
      what: "Terraform sets up cloud computers, storage and networks from a written description. The same text gives the same setup every time.",
      mine: "Before anything happens I read the list of planned changes, above all what would be deleted. Whatever holds data gets a lock against deleting.",
    },
    tryIt: "terraform",
    examples: [
      { say: "Set up a place in the cloud that Terraform refuses to delete.", sample: "terraform.tf", notRun: true },
      { say: "Accept “test” or “live”, and refuse anything else.", sample: "terraform-choice.tf", notRun: true },
    ],
    did: {
      cpt: { say: "The cloud setup of the company's internal operations platform, kept as code by a team of five.", text: "Senior engineer on the five-person team that builds the internal operations platform: React/TypeScript SPA, C#/.NET Azure Functions API, EF Core on PostgreSQL, shared NuGet libraries and Terraform-managed Azure infrastructure.", from: resume },
    },
  },
  "GitHub Actions": {
    jobs: { cpt: kyle, xyian: resume, "media-capital": resume2025 },
    plain: {
      what: "GitHub Actions is a helper that starts by itself when somebody changes the code. It can test the change, and put it online.",
      mine: "Every change gets the same checks, so people can spend their time on what a machine cannot judge. I give it only the rights it needs, because it can reach the live product.",
    },
    tryIt: "actions",
    examples: [
      { say: "Test every change before it is let in.", sample: "github-actions.yaml", notRun: true },
      { say: "Release a new version, after a person has said yes.", sample: "github-actions-release.yaml", notRun: true },
    ],
    did: {
      cpt: { say: "Automatic checks and releases for more than 100 websites.", text: "replacing a single legacy repository with a branch per site by 100+ clean per-site repositories created from a standard template with build, lint and release automation.", from: resume },
      xyian: { say: "Automatic tests and releases for several online products.", text: "Delivered and maintained private SaaS products for payments, analytics, real-time dashboards and productivity, with GitHub Actions pipelines for automated testing and deployment.", from: resume },
      "media-capital": { say: "New versions of a monitoring system, released automatically.", text: "Automated CI/CD deployment pipelines using GitHub Actions and Docker, ensuring smooth updates to the AI-driven monitoring system.", from: resume2025 },
    },
    here: "Builds and tests every change before it is merged.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  Netlify: {
    jobs: { xyian: code },
    plain: {
      what: "Netlify puts websites online. It takes the code, builds the pages and serves them from places all over the world.",
      mine: "Every change gets its own address to try before visitors see it, and going back takes one click. It suits sites whose pages are made ahead of time.",
    },
    examples: [
      { say: "Build the site, and send old addresses to the new ones.", sample: "netlify.toml" },
      { say: "Tell browsers to run only the site's own scripts.", sample: "netlify-headers.toml", notRun: true },
    ],
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  BigQuery: {
    jobs: { bluon: resume },
    plain: {
      what: "BigQuery is Google's database for very large tables, such as every visit to a website. It can go through millions of rows in seconds.",
      mine: "I worked with it at Bluon. It should do the heavy counting one time and save the small result. A dashboard that reads only that opens fast and costs little.",
    },
    examples: [
      { say: "Count the visitors of each day in a week.", sample: "bigquery.sql", notRun: true },
      { say: "Keep a small table with the views of each page per day, for a dashboard to read.", sample: "bigquery-daily.sql", notRun: true },
    ],
    did: {
      bluon: { say: "Analytics data moved automatically from Google's cloud into the company's own databases.", text: "automated structuring data from big query to local production databases to serve internal teams real-time analytics", from: resume2025 },
    },
  },
  GA4: {
    jobs: { xyian: kyle, bluon: resume, ikaun: kyle },
    plain: {
      what: "GA4, short for Google Analytics 4, can count what visitors do on a website or in an app, such as which pages they open and which buttons they press.",
      mine: "I first decide which question the numbers have to answer, and measure only that. Then I check them against something we already know, because a wrong number looks as good as a right one.",
    },
    tryIt: "ga4",
    examples: [
      { say: "Do not count visitors whose browser sends a privacy signal.", sample: "ga4-privacy.js" },
      { say: "Count a search, and how many books it found.", sample: "ga4.js" },
    ],
    did: {
      bluon: { say: "A way to see how people used the website and the phone apps.", text: "Designed user analytics with GA4 in React and React Native.", from: resume },
      ikaun: { say: "The company's first use of Google Analytics, to follow the visits to its website.", text: "Introduced the company to Google analytics and tracking customer web traffic.", from: resume2025 },
    },
    here: "Counts a visit only after you accept, with Google's advertising features off. If your browser sends the privacy signal Global Privacy Control, it neither counts you nor asks.",
  },
  "Web performance": {
    jobs: { xyian: resume2025, bluon: resume },
    plain: {
      what: "Web performance is how fast a page appears and answers. A slow page loses visitors, above all on a phone with a weak connection.",
      mine: "I measure before I change anything, and on a slow phone, not on my own computer. Most of the time the cause is a picture that is too large, or code that nobody needs.",
    },
    tryIt: "speed",
    examples: [
      { say: "Send the picture in the right size, and send it first.", sample: "web-performance.html" },
      { say: "Fetch a large map only when a visitor comes near it.", sample: "web-performance-map.js" },
    ],
    did: {
      xyian: { say: "Pages that fetch only what a visitor needs at that moment.", text: "Utilize tools such as lazy loading, code splitting, SSR to optimize performance.", from: resume2025 },
      bluon: { say: "Pages that are easier to read for color-blind people and that load faster.", text: "Redesigned pages for color-blind-safe contrast and faster loading.", from: resume },
    },
    here: "Every page is made ahead of time, so the server only has to send it.",
  },
  "AI-agent workflows": {
    jobs: { cpt: resume, xyian: kyle },
    practice: true,
    plain: {
      what: "An AI coding agent is a program that writes code when you describe a task. The workflow is the set of rules and checks around it, so that several can work at once and mistakes are caught.",
      mine: "I treat an agent like a fast new colleague: a clear task, written rules, and proof that the work is right. Checks run by themselves, and a person decides what goes live.",
    },
    tryIt: "agents",
    did: {
      cpt: { say: "I designed and run the way the team works with AI agents: written rules, automatic checks and code review.", text: "Designed and run the team's AI-agent engineering workflow: parallel coding agents working under written standards, required CI checks, code review", from: resume },
    },
    here: "AI agents help build this site. Automatic checks test every change, and I decide what goes live.",
  },
  "Code review": {
    jobs: { cpt: resume, xyian: resume, yamaha: kyle, bluon: kyle, ikaun: resume2025 },
    practice: true,
    plain: {
      what: "Code review means that another developer reads a change before it goes live, the way an editor reads an article.",
      mine: "I look first for what could go wrong for the people using the product, and only then at style. I explain why I ask for a change, so the next one starts out better.",
    },
    tryIt: "review",
    did: {
      cpt: { say: "Code review as a fixed step before anything goes live.", text: "required CI checks, code review and staged promotion from development to production", from: resume },
      xyian: { say: "Teams of two to five, where I reviewed the code myself.", text: "Led teams of two to five from concept to release, owning project goals, client communication and hands-on code review.", from: resume },
      ikaun: { say: "Code reviews, and tests to find mistakes in new features.", text: "Assisted customer meetings, and product releases, conducted code reviews, bug-testing, quality control, and beautification of new features(UI/UX design).", from: resume2025 },
    },
  },
  "Technical writing": {
    jobs: { cpt: resume, xyian: resume, yamaha: resume, dd: resume2025 },
    practice: true,
    plain: {
      what: "Technical writing explains how software works and why it was built that way, for the people who use it or take it over.",
      mine: "I write down the why, because the code already shows the how. I keep the text next to the code, so that both change together.",
    },
    did: {
      cpt: { say: "The team's written rules for building software, and a description of how its systems fit together.", text: "Wrote the team's engineering standards and architecture documentation", from: resume },
      xyian: { say: "A full guide to a set of ready-made screen parts, used again in client projects.", text: "Built a custom TypeScript UI component library with a full wiki, reused across client projects.", from: resume },
      yamaha: { say: "A guide to the shared screen parts, and to how the team writes and delivers its code.", text: "wrote the wiki for components, practices and workflow", from: resume },
    },
    here: "The plan behind these popups is written down next to the code, for anyone to read.",
  },
  "Team leadership": {
    jobs: { cpt: kyle, xyian: resume, yamaha: resume, bluon: resume },
    practice: true,
    plain: {
      what: "Leading a development team means that everyone knows what to build next, why it matters and who to ask.",
      mine: "I cut the work into pieces that one person can finish, and start with the riskiest one. I still write code myself, so I know what I am asking for.",
    },
    did: {
      xyian: { say: "Teams of two to five, led from the first idea to the release.", text: "Led teams of two to five from concept to release", from: resume },
      yamaha: { say: "Led the move to a new dealer system in the USA, with twelve other developers.", text: "YDS USA successfully released from ExtJs to ReactJs, led by myself and 12 other developers.", from: resume2025 },
      bluon: { say: "Managed a development team inside the company, and automated repetitive work for other teams.", text: "Managed an internal development team and automated repetitive work for operations, support and finance.", from: resume },
    },
  },
  Mentoring: {
    jobs: { cpt: kyle, xyian: kyle, yamaha: resume, bluon: kyle },
    practice: true,
    plain: {
      what: "Mentoring is helping other developers get better at their work, until they can go on without you.",
      mine: "I teach on the team's real work, not on exercises. They write the code, and I ask a question before I give an answer.",
    },
    did: {
      yamaha: { say: "React, TypeScript and Git, taught to the existing team while its old system was being replaced.", text: "Led the move of Yamaha's dealer system (YDS) from ExtJS to React while teaching React, TypeScript and Git to the existing team.", from: resume },
    },
  },
  Agile: {
    jobs: { yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": resume2025, dd: resume2025 },
    practice: true,
    plain: {
      what: "Agile means building software in small steps. After each step you show it, listen, and decide what comes next.",
      mine: "I make each step small, but whole enough to try out. If we misunderstood each other, we find out in days, not in months.",
    },
    did: {
      bluon: { say: "Progress shown to the CEO and COO every week.", text: "presented progress and user analytics to the CEO and COO weekly", from: resume },
      ikaun: { say: "Progress and open problems, written down for every task.", text: "Updated & recorded all task progress, hours, current code, or sometimes current issues via dev ops, click up, and git.", from: resume2025 },
    },
  },
  Jira: {
    jobs: { cpt: resume, xyian: resume2025, bluon: resume2025 },
    plain: {
      what: "Jira is a shared to-do list for software teams. Each task has a card that shows who is working on it and how far it is.",
      mine: "I write a card so that someone else could take it over: what is needed, and how we will know that it is done. Reports should come from the cards by themselves, not from one more meeting.",
    },
    did: {
      cpt: { say: "Reports from Jira that arrive in the team's chat by themselves.", text: "automated Jira reporting into Slack", from: resume },
      xyian: { say: "Client projects planned, tracked and written up in Jira or a similar tool, depending on the client.", text: "Utilized a few tools (github, jira, servicenow) to create, manage, test, track, discuss and document projects. (dependent on client).", from: resume2025 },
    },
  },

  JavaScript: {
    jobs: { cpt: kyle, xyian: resume2025, yamaha: kyle, bluon: resume2025, ikaun: resume2025, "media-capital": resume2025, freelance: kyle, dd: resume2025 },
    plain: {
      what: "JavaScript is what makes a web page do something when you press a button. Every web browser understands it.",
      mine: "I let the browser do what it already does well, and send as little code as I can. Less code means a page that opens faster.",
    },
    examples: [
      { say: "Count the likes when somebody presses a button.", sample: "javascript-press.js" },
      { say: "Put books from the same year together.", sample: "javascript.js" },
    ],
    did: {
      cpt: { say: "Office TV screens that show the state of the team's work, live.", text: "Built the office TV dashboards (Next.js, React) that show live delivery data from Jira and GitHub on seven screens", from: resume },
      xyian: { say: "A set of ready-made screen parts with a full guide.", text: "Created custom UI library (typescript & js w/ jsdoc) including an in-depth wiki.", from: resume2025 },
      yamaha: { say: "More than 120 screens for dealers worldwide.", text: "Built, tested and shipped more than 120 screens used by dealers worldwide", from: resume },
      bluon: { say: "The old website, rebuilt with newer tools and designed for phones first.", text: "Led the rebuild of the legacy PHP front and back end in React and Node with a mobile-first design.", from: resume },
      ikaun: { say: "Shared pieces of code, so the same rule was not written again and again.", text: "Wrote a library of custom hooks that removed repeated business logic", from: resume },
      "media-capital": { say: "A dashboard to watch and control an automatic testing system.", text: "with a React dashboard for real-time monitoring and control.", from: resume },
      freelance: { say: "Booking systems and web apps.", text: "Built booking systems, traffic analytics, React web apps", from: resume },
      dd: { say: "The company's web application, moved to newer tools.", text: "migrated the company web application to React and Node.js", from: resume },
    },
  },
  SQL: {
    jobs: { yamaha: kyle, bluon: resume2025, dd: resume2025 },
    plain: {
      what: "SQL is how you ask a database a question. The databases it works with are sets of tables, like spreadsheets, that can hold millions of rows.",
      mine: "I let the database do the heavy work and fetch only what the screen needs. When a question is slow, I first look at how the database searches.",
    },
    tryIt: "sql",
    examples: [
      { say: "Find the authors with more than one new book.", sample: "sql.sql" },
      { say: "Lend a book: it leaves the shelf and goes on the list, or neither happens.", sample: "sql-lend.sql" },
    ],
    did: {
      bluon: { say: "Up-to-date numbers for the teams inside the company.", text: "automated structuring data from big query to local production databases to serve internal teams real-time analytics", from: resume2025 },
    },
  },
  HTML: {
    jobs: { cpt: kyle, xyian: kyle, yamaha: kyle, bluon: kyle, ikaun: kyle, "media-capital": resume2025, freelance: kyle, dd: resume2025 },
    plain: {
      what: "HTML is the skeleton of every web page. It says what each part is: a heading, a picture, a button.",
      mine: "I pick the element that means what it does: a real button, a real heading. Then keyboards, screen readers and search engines understand the page.",
    },
    examples: [
      { say: "Describe a picture for people who cannot see it.", sample: "html-picture.html" },
      { say: "A search box that says what it is for.", sample: "html.html" },
    ],
    did: {
      cpt: { say: "A standard starting point for more than 100 websites.", text: "100+ clean per-site repositories created from a standard template", from: resume },
      xyian: { say: "12 web applications.", text: "Shipped 12 Next.js 14 and 15 web applications single-handed", from: resume },
      yamaha: { say: "More than 120 screens for dealers worldwide.", text: "Built, tested and shipped more than 120 screens used by dealers worldwide", from: resume },
      bluon: { say: "Pages that are easier to read for color-blind people and that load faster.", text: "Redesigned pages for color-blind-safe contrast and faster loading.", from: resume },
      "media-capital": { say: "A dashboard to watch and control an automatic testing system.", text: "with a React dashboard for real-time monitoring and control.", from: resume },
      freelance: { say: "Websites for small businesses.", text: "Websites and web apps for small businesses", from: resume },
      dd: { say: "A portal for employees' hours, tasks, plans and schedules.", text: "an employee portal for time, tasks, plans and schedules", from: resume },
    },
    here: "This popup is a plain HTML dialog, no library.",
  },
  "CSS / SCSS": {
    jobs: { cpt: kyle, xyian: resume2025, yamaha: kyle, bluon: kyle, ikaun: resume2025, "media-capital": kyle, freelance: kyle, dd: resume2025 },
    plain: {
      what: "CSS is how a page gets its look: colors, sizes, spacing and movement. SCSS is a handier way to write it.",
      mine: "I keep sizes and colors in one place and start with the smallest screen. A long name or large text must not break the page.",
    },
    tryIt: "css",
    examples: [
      { say: "Light or dark: follow what the visitor's device is set to.", sample: "scss-dark.scss" },
      { say: "A card that answers when you point at it.", sample: "scss.scss" },
    ],
    did: {
      xyian: { say: "Color themes, made and reworked for client projects.", text: "Create and rework theming via SCSS/SASS, tailwind and styled components. (dependent on project/client)", from: resume2025 },
      bluon: { say: "Colors with enough contrast for color-blind people to read.", text: "Redesigned pages for color-blind-safe contrast", from: resume },
      freelance: { say: "Websites for small businesses.", text: "Websites and web apps for small businesses", from: resume },
    },
    here: "One set of sizes, one file per color theme, and all of the motion.",
  },
  "Redux Toolkit": {
    jobs: { bluon: resume2025 },
    plain: {
      what: "Redux Toolkit keeps what many parts of an app need in one place, such as the contents of a shopping cart. Then every screen shows the same, up-to-date information.",
      mine: "I worked with it at Bluon. One shared place makes a large app easier to follow, but it is extra work, so only what many screens share belongs there.",
    },
    examples: [
      { say: "Add a book to the shelf that all screens share.", sample: "redux-toolkit.ts" },
      { say: "Show how many books are on that shelf, on any screen.", sample: "redux-toolkit-count.tsx" },
    ],
  },
  PrimeReact: {
    jobs: { cpt: kyle, xyian: code, yamaha: kyle },
    plain: {
      what: "PrimeReact is a box of ready-made parts for React, such as tables, menus and calendars.",
      mine: "I take the ready-made part for what is hard to build well, such as a table that sorts and filters. Then I check it with the keyboard and fit it to the product's own look.",
    },
    examples: [
      { say: "A table of books you can sort and search.", sample: "primereact.tsx" },
      { say: "Suggest titles while somebody types.", sample: "primereact-suggest.tsx" },
    ],
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  MUI: {
    jobs: { yamaha: kyle, bluon: kyle },
    plain: {
      what: "MUI is a box of ready-made parts for React, such as buttons, forms and menus. Its look follows Google's design rules, and you can change it.",
      mine: "I worked with it at Yamaha and Bluon. Its strength is the theme: set colors and sizes once, and the whole app follows.",
    },
    examples: [
      { say: "A title field that says when it is empty, and a Save button that waits for it.", sample: "mui.tsx" },
      { say: "A short message that the book is saved.", sample: "mui-saved.tsx" },
    ],
  },
  "Tailwind CSS": {
    jobs: { cpt: kyle, xyian: resume2025 },
    plain: {
      what: "Tailwind CSS is a quick way to style a page. You put short names on each part, such as \"text-center\", and each name changes one thing.",
      mine: "It keeps the look right beside the part it belongs to, so I can change one part without breaking another. When the same names keep coming back, I make them one part.",
    },
    tryIt: "tailwind",
    examples: [
      { say: "One column on a phone, two on a tablet, three on a computer.", sample: "tailwind.html" },
      { say: "A button that gets darker when you point at it, and gets a ring when you reach it with the keyboard.", sample: "tailwind-button.html" },
    ],
    did: {
      xyian: { say: "Color themes, made and reworked for client projects.", text: "Create and rework theming via SCSS/SASS, tailwind and styled components. (dependent on project/client)", from: resume2025 },
    },
    here: "Places things on the page, such as these columns.",
    projects: ["Mumbo Beatz", "Juan Ruiz Sourcing"],
  },
  MongoDB: {
    jobs: { bluon: resume2025 },
    plain: {
      what: "MongoDB is a database that keeps each record like a small document. Two records in the same list can have different fields.",
      mine: "I worked with it at Bluon. It is quick to change, but the program has to keep the data tidy, so I choose it only when records really differ.",
    },
    tryIt: "mongo",
    examples: [
      { say: "Lend a book to one person only, even if two ask at once.", sample: "mongodb-lend.js" },
      { say: "Find the authors with the most new books.", sample: "mongodb.js" },
    ],
  },
  GCP: {
    jobs: { bluon: resume2025 },
    plain: {
      what: "GCP, short for Google Cloud Platform, is Google's cloud: computers and storage for rent. Its BigQuery searches very large tables in seconds.",
      mine: "I worked with it at Bluon. It is strong with very large tables, but you pay for what each question reads, so I asked only for the columns I needed.",
    },
    examples: [
      { say: "Put a service online that rests while nobody uses it.", sample: "gcp.sh", notRun: true },
      { say: "Count the visits to each page, but stop if that would cost too much.", sample: "gcp-bigquery.sh", notRun: true },
    ],
    did: {
      bluon: { say: "Analytics data moved automatically from Google's cloud into the company's own databases.", text: "automated structuring data from big query to local production databases to serve internal teams real-time analytics", from: resume2025 },
    },
  },
  Docker: {
    jobs: { bluon: resume2025, "media-capital": resume2025 },
    plain: {
      what: "Docker packs a program in a box, together with everything it needs. The box then runs the same way on almost every computer.",
      mine: "I worked with it at Bluon and Media Capital. It ends “but it works on my computer”, as long as the box stays small and holds no passwords.",
    },
    tryIt: "docker",
    examples: [
      { say: "Build a website in one box, and ship only the finished pages.", sample: "docker.dockerfile", notRun: true },
      { say: "Pack a small service, with no more rights than it needs.", sample: "docker-service.dockerfile", notRun: true },
    ],
    did: {
      "media-capital": { say: "New versions of a monitoring system, released automatically.", text: "Automated CI/CD deployment pipelines using GitHub Actions and Docker, ensuring smooth updates to the AI-driven monitoring system.", from: resume2025 },
    },
  },
  Kubernetes: {
    jobs: { bluon: resume2025 },
    plain: {
      what: "Kubernetes keeps programs running on a group of computers. You say how many copies you want; when one stops, it starts another.",
      mine: "I worked with it at Bluon. It earns its place when many programs have to stay up at once. For one small website it is more work than help.",
    },
    tryIt: "kubernetes",
    examples: [
      { say: "Keep three copies of a program running.", sample: "kubernetes.yaml", notRun: true },
      { say: "Send visitors only to copies that are ready.", sample: "kubernetes-ready.yaml", notRun: true },
    ],
  },
  Linux: {
    jobs: { "media-capital": resume2025, dd: resume2025 },
    plain: {
      what: "Linux is the free system that most web servers run on, as Windows or macOS runs a laptop. People often steer it by typing commands.",
      mine: "I worked with it at Media Capital and D&D. When something broke, I first read what the server had written down, instead of guessing.",
    },
    examples: [
      { say: "Find the five addresses with the most failed sign-ins.", sample: "linux.sh" },
      { say: "Find out why a program stopped.", sample: "linux-stopped.sh", notRun: true },
    ],
    did: {
      "media-capital": { say: "Programs put to work on cloud servers, and those servers made faster and safer.", text: "Deployed applications on Linux-based cloud environments, optimizing server performance and security.", from: resume2025 },
    },
  },
  "Google Search Console": {
    jobs: { xyian: kyle, bluon: resume2025 },
    plain: {
      what: "Google Search Console shows how a website does in Google's search: what people typed, how often they saw the site, and what keeps a page from being found.",
      mine: "I look for pages that many people see in the results and few open. Often the title does not say what the page offers, and that is quick to fix.",
    },
    examples: [
      { say: "Tell Google which pages there are, and when they changed.", sample: "search-console.xml" },
      { say: "Give a page its title and summary for the search results, and name its main address.", sample: "search-console-title.html" },
    ],
    here: "Each build writes the list of pages that Google reads.",
  },

  // Their public example projects are in site.ts.
  Express: {
    jobs: { xyian: kyle, bluon: resume2025 },
    plain: {
      what: "Express is a small add-on for Node.js, which runs JavaScript on a server. When a request comes in from the web, it decides which piece of code answers it.",
      mine: "It does little by itself, so the order is up to me: check who is asking, check what they sent, then answer. I plan for errors from the start.",
    },
    examples: [
      { say: "Refuse a book without a title.", sample: "express.mjs" },
      { say: "When something breaks, tell the visitor clearly and keep the details for us.", sample: "express-error.mjs" },
    ],
  },
  AWS: {
    jobs: { xyian: kyle },
    plain: {
      what: "AWS is Amazon's cloud: computers and storage for rent, which many websites and apps run on. You pay for what you use.",
      mine: "I keep files private and hand out links that stop working after a few minutes. Before I build, I check what it costs when nobody uses it and when everybody does.",
    },
    examples: [
      { say: "Share a private file with a link that works for five minutes.", sample: "aws.mjs" },
      { say: "Delete old uploads after 30 days, so nobody pays to keep them.", sample: "aws-cleanup.mjs", notRun: true },
    ],
  },
};
