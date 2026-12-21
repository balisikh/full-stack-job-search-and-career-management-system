import type { EmploymentType, Workplace } from "@prisma/client";
import { salaryOverlapsMinimum } from "@/lib/salary";

export type WebJob = {
  slug: string;
  title: string;
  company: string;
  location: string;
  workplace: Workplace;
  employmentType: EmploymentType;
  salaryNotes: string;
  experience: string;
  skills: string[];
  duties: string[];
  responsibilities: string[];
  summary: string;
  applyUrl: string;
};

export const WEB_JOB_TITLES = [
  "Web Developer",
  "Full Stack Developer",
  "Junior Developer",
  "Web Designer",
  "Junior Web Developer",
  "Software Tester",
  "Software Developer",
  "Software Engineer",
  "Frontend Developer",
  "Junior Frontend Developer",
  "Backend Web Developer",
  "UI Developer",
  "WordPress Developer",
  "Junior Software Tester",
  "React Developer",
  "Full Stack Engineer",
  "Junior Software Developer",
  "QA Engineer",
] as const;

const JOB_APPLY_URLS: Record<string, string> = {
  "web-developer-sky": "https://careers.sky.com/jobs",
  "full-stack-developer-sage": "https://www.sage.com/en-gb/company/careers/",
  "junior-developer-capgemini": "https://www.capgemini.com/gb-en/careers/join-capgemini/job-search/",
  "web-designer-guardian": "https://workwithus.theguardian.com/",
  "junior-web-developer-nhs": "https://www.england.nhs.uk/about/working-for/",
  "software-tester-bt": "https://jobs.bt.com/",
  "software-developer-trainline": "https://www.trainlinegroup.com/careers/jobs/",
  "software-engineer-wise": "https://wise.jobs/",
  "frontend-developer-autotrader": "https://careers.autotrader.co.uk/",
  "junior-frontend-developer-rightmove": "https://www.rightmove.co.uk/careers/",
  "backend-web-developer-justeat": "https://careers.justeattakeaway.com/global/en/uk",
  "ui-developer-futurelearn": "https://www.futurelearn.com/info/career-home",
  "wordpress-developer-agency": "https://www.accenture.com/gb-en/careers/jobsearch",
  "junior-software-tester-cgi": "https://www.cgi.com/uk/en-gb/careers",
  "react-developer-sky": "https://careers.flutteruki.com/our-brands/sky-betting-gaming/",
  "full-stack-engineer-autotrader": "https://careers.autotrader.co.uk/",
  "junior-software-developer-bbc": "https://www.bbc.co.uk/careers",
  "qa-engineer-trainline": "https://www.trainlinegroup.com/careers/jobs/",
};

const WEB_JOB_CATALOG: Omit<WebJob, "applyUrl">[] = [
  {
    slug: "web-developer-sky",
    title: "Web Developer",
    company: "Sky",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£38,000 – £48,000",
    experience: "2+ years building and maintaining public websites or web apps.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git", "REST APIs", "Agile"],
    duties: [
      "Build and update customer-facing pages from approved designs.",
      "Connect pages to content APIs and keep layouts responsive.",
      "Fix browser, accessibility, and performance issues raised by QA.",
    ],
    responsibilities: [
      "Own the quality of shipped pages across desktop and mobile.",
      "Keep the codebase readable and covered by basic checks.",
      "Work with designers, testers, and product owners in sprint reviews.",
    ],
    summary:
      "Join a UK product team delivering Sky’s web experiences, from campaign pages to account journeys.",
  },
  {
    slug: "full-stack-developer-sage",
    title: "Full Stack Developer",
    company: "Sage",
    location: "Newcastle",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£45,000 – £58,000",
    experience: "3+ years across frontend and backend web development.",
    skills: ["JavaScript", "TypeScript", "React", "Node.js", "SQL", "PostgreSQL", "Git", "REST APIs"],
    duties: [
      "Develop React screens and Node.js services for accounting workflows.",
      "Design database changes and keep APIs backwards compatible.",
      "Write unit and integration tests before release.",
    ],
    responsibilities: [
      "Deliver features end to end, from UI through to stored data.",
      "Protect customer data and follow secure coding practice.",
      "Estimate work and flag delivery risks early.",
    ],
    summary:
      "Build Sage’s cloud accounting products with a TypeScript stack used by UK small businesses.",
  },
  {
    slug: "junior-developer-capgemini",
    title: "Junior Developer",
    company: "Capgemini",
    location: "Manchester",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£26,000 – £32,000",
    experience: "Graduate, bootcamp, or up to 1 year of commercial or project experience.",
    skills: ["HTML", "CSS", "JavaScript", "Git", "SQL", "Agile"],
    duties: [
      "Pair with senior developers on tickets for client web projects.",
      "Fix bugs, write simple features, and update documentation.",
      "Take part in stand-ups, demos, and code reviews.",
    ],
    responsibilities: [
      "Learn the team’s stack and delivery process quickly.",
      "Ask for help when blocked and record what you tried.",
      "Keep assigned work moving and report progress honestly.",
    ],
    summary:
      "Start a UK consulting career shipping web software for public and private sector clients.",
  },
  {
    slug: "web-designer-guardian",
    title: "Web Designer",
    company: "The Guardian",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£36,000 – £45,000",
    experience: "2+ years designing websites, with a portfolio of live work.",
    skills: ["HTML", "CSS", "Figma", "JavaScript", "Sass"],
    duties: [
      "Design page layouts, components, and editorial templates.",
      "Turn Figma files into accessible HTML and CSS with developers.",
      "Check contrast, type, and spacing on desktop and mobile.",
    ],
    responsibilities: [
      "Keep the visual system consistent across news and membership pages.",
      "Balance brand, readability, and page performance.",
      "Present design choices to editors and product partners.",
    ],
    summary:
      "Shape how Guardian journalism looks and reads on the web, working with design and engineering.",
  },
  {
    slug: "junior-web-developer-nhs",
    title: "Junior Web Developer",
    company: "NHS England",
    location: "Leeds",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£28,000 – £34,000",
    experience: "Up to 2 years, including placements, freelance, or personal projects.",
    skills: ["HTML", "CSS", "JavaScript", "Git", "WordPress"],
    duties: [
      "Update NHS information pages and reusable content components.",
      "Test pages for accessibility, including keyboard and screen-reader use.",
      "Support releases and log defects clearly.",
    ],
    responsibilities: [
      "Follow NHS digital service standards on every change.",
      "Protect patient-facing content accuracy.",
      "Learn from code review and accessibility audits.",
    ],
    summary:
      "Help maintain trusted public health websites used by people across the UK.",
  },
  {
    slug: "software-tester-bt",
    title: "Software Tester",
    company: "BT",
    location: "Birmingham",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£32,000 – £40,000",
    experience: "2+ years testing web applications, including exploratory and scripted checks.",
    skills: ["JavaScript", "Cypress", "Playwright", "Git", "Agile", "SQL"],
    duties: [
      "Write and run test cases for web journeys and APIs.",
      "Reproduce defects, record evidence, and retest fixes.",
      "Maintain automated checks in Cypress or Playwright.",
    ],
    responsibilities: [
      "Stop broken releases from reaching customers.",
      "Cover happy paths, edge cases, and accessibility risks.",
      "Share clear test reports with developers and product owners.",
    ],
    summary:
      "Test BT’s customer web journeys so broadband and account changes ship safely.",
  },
  {
    slug: "software-developer-trainline",
    title: "Software Developer",
    company: "Trainline",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£50,000 – £65,000",
    experience: "3+ years developing production web software.",
    skills: ["JavaScript", "TypeScript", "React", "Node.js", "Git", "AWS", "CI/CD"],
    duties: [
      "Build booking and account features used by UK rail customers.",
      "Improve API performance and handle peak traffic.",
      "Review pull requests and keep CI green.",
    ],
    responsibilities: [
      "Own features from design discussion through to production support.",
      "Write tests that protect payments and ticket flows.",
      "Monitor errors after release and fix regressions quickly.",
    ],
    summary:
      "Develop Trainline’s web platform for searching, booking, and managing rail tickets.",
  },
  {
    slug: "software-engineer-wise",
    title: "Software Engineer",
    company: "Wise",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£60,000 – £80,000",
    experience: "3+ years engineering web products, including backend services.",
    skills: ["Java", "JavaScript", "TypeScript", "React", "SQL", "AWS", "Git"],
    duties: [
      "Design and implement services behind Wise’s web app.",
      "Build React interfaces for money movement and account settings.",
      "Improve reliability with tests, metrics, and code review.",
    ],
    responsibilities: [
      "Keep payments accurate, secure, and auditable.",
      "Make technical decisions and document trade-offs.",
      "Support on-call for the services you own.",
    ],
    summary:
      "Engineer Wise’s international money web product with a focus on correctness and scale.",
  },
  {
    slug: "frontend-developer-autotrader",
    title: "Frontend Developer",
    company: "Auto Trader",
    location: "Manchester",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£45,000 – £58,000",
    experience: "3+ years building production frontends.",
    skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Jest", "Git"],
    duties: [
      "Build search, listing, and advert pages in React and Next.js.",
      "Turn designs into accessible, responsive components.",
      "Improve Core Web Vitals and client-side performance.",
    ],
    responsibilities: [
      "Own the quality of the customer-facing UI.",
      "Keep the component library consistent.",
      "Work with designers and backend engineers on API contracts.",
    ],
    summary:
      "Create Auto Trader’s car-buying frontend used by millions of UK visitors.",
  },
  {
    slug: "junior-frontend-developer-rightmove",
    title: "Junior Frontend Developer",
    company: "Rightmove",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£30,000 – £38,000",
    experience: "Up to 2 years of frontend work, including strong personal projects.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git", "Jest"],
    duties: [
      "Implement UI tickets for property search and listing pages.",
      "Fix layout, browser, and accessibility bugs.",
      "Add component tests with support from senior developers.",
    ],
    responsibilities: [
      "Ship small features carefully and ask for review.",
      "Keep pages usable on mobile and desktop.",
      "Learn the design system and follow it.",
    ],
    summary:
      "Grow as a frontend developer on Rightmove’s property search website.",
  },
  {
    slug: "backend-web-developer-justeat",
    title: "Backend Web Developer",
    company: "Just Eat Takeaway",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£50,000 – £65,000",
    experience: "3+ years building web APIs and server-side features.",
    skills: ["Node.js", "TypeScript", "PostgreSQL", "Redis", "REST APIs", "AWS", "Git"],
    duties: [
      "Build and maintain APIs for ordering, menus, and restaurant data.",
      "Write SQL queries and keep data migrations safe.",
      "Add logging, metrics, and alerts for production services.",
    ],
    responsibilities: [
      "Keep order APIs reliable during peak meal times.",
      "Protect customer and restaurant data.",
      "Document endpoints for frontend and partner teams.",
    ],
    summary:
      "Develop the backend services that power Just Eat’s UK ordering website and apps.",
  },
  {
    slug: "ui-developer-futurelearn",
    title: "UI Developer",
    company: "FutureLearn",
    location: "London",
    workplace: "REMOTE",
    employmentType: "PERMANENT",
    salaryNotes: "£40,000 – £50,000",
    experience: "2+ years turning designs into production UI.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Sass", "Figma", "Git"],
    duties: [
      "Build course and checkout interfaces from Figma.",
      "Maintain shared UI components and CSS architecture.",
      "Check keyboard access, focus states, and colour contrast.",
    ],
    responsibilities: [
      "Keep the learning experience consistent and accessible.",
      "Raise design issues before they reach production.",
      "Collaborate with designers on interaction details.",
    ],
    summary:
      "Craft FutureLearn’s course UI so learners can study on any device.",
  },
  {
    slug: "wordpress-developer-agency",
    title: "WordPress Developer",
    company: "Karmarama",
    location: "London",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£35,000 – £45,000",
    experience: "2+ years building or extending WordPress sites.",
    skills: ["HTML", "CSS", "JavaScript", "PHP", "WordPress", "MySQL", "Git"],
    duties: [
      "Build custom WordPress themes and blocks for client sites.",
      "Extend plugins and keep CMS content easy to edit.",
      "Fix PHP, CSS, and performance issues after launch.",
    ],
    responsibilities: [
      "Deliver brochure and campaign sites on agreed dates.",
      "Keep sites secure, updated, and backed up.",
      "Hand over editing guides to client content teams.",
    ],
    summary:
      "Build WordPress websites for UK brands, from theme development to launch support.",
  },
  {
    slug: "junior-software-tester-cgi",
    title: "Junior Software Tester",
    company: "CGI",
    location: "Bristol",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£25,000 – £30,000",
    experience: "Entry level, with an interest in testing web software.",
    skills: ["HTML", "JavaScript", "SQL", "Git", "Agile"],
    duties: [
      "Follow test scripts for web forms, login, and checkout flows.",
      "Log defects with screenshots and steps to reproduce.",
      "Retest fixes and update test evidence.",
    ],
    responsibilities: [
      "Learn structured testing and ask when a case is unclear.",
      "Keep test records accurate.",
      "Support senior testers during release weeks.",
    ],
    summary:
      "Start a testing career checking web applications delivered for UK clients.",
  },
  {
    slug: "react-developer-sky",
    title: "React Developer",
    company: "Sky Betting & Gaming",
    location: "Leeds",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£48,000 – £62,000",
    experience: "3+ years building React applications.",
    skills: ["JavaScript", "TypeScript", "React", "Next.js", "Jest", "Git", "REST APIs"],
    duties: [
      "Build React features for account, betting, and content pages.",
      "Manage client state and API loading carefully.",
      "Write Jest tests for components and hooks.",
    ],
    responsibilities: [
      "Keep the React codebase maintainable.",
      "Protect regulated customer journeys with careful QA.",
      "Share frontend practice with the wider engineering group.",
    ],
    summary:
      "Develop React products for a Leeds-based betting and gaming brand.",
  },
  {
    slug: "full-stack-engineer-autotrader",
    title: "Full Stack Engineer",
    company: "Auto Trader",
    location: "Manchester",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£55,000 – £70,000",
    experience: "4+ years delivering full stack web systems.",
    skills: ["TypeScript", "React", "Node.js", "PostgreSQL", "AWS", "Docker", "Git", "CI/CD"],
    duties: [
      "Design features that span React UI, Node.js APIs, and data stores.",
      "Improve search and advert services used by dealers and buyers.",
      "Own deployments through CI/CD and watch production metrics.",
    ],
    responsibilities: [
      "Make sound technical choices and mentor others.",
      "Keep services observable and recoverable.",
      "Balance delivery speed with long-term code health.",
    ],
    summary:
      "Engineer Auto Trader’s marketplace across frontend and backend systems.",
  },
  {
    slug: "junior-software-developer-bbc",
    title: "Junior Software Developer",
    company: "BBC",
    location: "Salford",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£29,000 – £36,000",
    experience: "Graduate or early career, with web project experience.",
    skills: ["HTML", "CSS", "JavaScript", "React", "Git", "Agile"],
    duties: [
      "Implement small features on BBC web products with mentoring.",
      "Fix bugs found in testing and live monitoring.",
      "Write notes so the next developer can pick up the work.",
    ],
    responsibilities: [
      "Follow BBC accessibility and editorial standards.",
      "Learn the codebase and contribute in reviews.",
      "Communicate progress in stand-ups.",
    ],
    summary:
      "Join BBC product teams in Salford building public service websites and apps.",
  },
  {
    slug: "qa-engineer-trainline",
    title: "QA Engineer",
    company: "Trainline",
    location: "Edinburgh",
    workplace: "HYBRID",
    employmentType: "PERMANENT",
    salaryNotes: "£40,000 – £52,000",
    experience: "3+ years in software testing, including automation for web apps.",
    skills: ["JavaScript", "TypeScript", "Playwright", "Cypress", "Git", "CI/CD", "SQL"],
    duties: [
      "Design test plans for booking, payments, and account changes.",
      "Build Playwright suites that run in CI.",
      "Investigate production defects and add regression cover.",
    ],
    responsibilities: [
      "Give the team a clear picture of release risk.",
      "Keep automated checks fast and trustworthy.",
      "Coach developers on testable UI and API design.",
    ],
    summary:
      "Own quality engineering for Trainline’s web booking experience.",
  },
];

export const WEB_JOBS: WebJob[] = WEB_JOB_CATALOG.map((job) => ({
  ...job,
  applyUrl: JOB_APPLY_URLS[job.slug] ?? "",
}));

export function getWebJob(slug: string): WebJob | undefined {
  return WEB_JOBS.find((job) => job.slug === slug);
}

export function formatWebJobDescription(job: WebJob): string {
  return [
    job.summary,
    "",
    `Experience: ${job.experience}`,
    "",
    "Skills",
    ...job.skills.map((skill) => `- ${skill}`),
    "",
    "Duties",
    ...job.duties.map((duty) => `- ${duty}`),
    "",
    "Responsibilities",
    ...job.responsibilities.map((item) => `- ${item}`),
  ].join("\n");
}

export function filterWebJobs(
  query: string,
  role: string,
  workplace = "",
  minSalary = 0,
): WebJob[] {
  const q = query.trim().toLowerCase();
  const selectedRole = role.trim().toLowerCase();
  const selectedWorkplace = workplace.trim().toUpperCase();

  return WEB_JOBS.filter((job) => {
    const matchesRole = !selectedRole || job.title.toLowerCase() === selectedRole;
    if (!matchesRole) return false;
    if (selectedWorkplace && job.workplace !== selectedWorkplace) return false;
    if (minSalary > 0 && !salaryOverlapsMinimum(job.salaryNotes, minSalary)) return false;
    if (!q) return true;

    const haystack = [
      job.title,
      job.company,
      job.location,
      job.summary,
      job.experience,
      job.skills.join(" "),
      job.duties.join(" "),
      job.responsibilities.join(" "),
      job.applyUrl,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}
