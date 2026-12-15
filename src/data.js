// ─────────────────────────────────────────────────────────────
// Edit this file to update the site. Everything on the page
// comes from here — no need to touch the components.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Hari Raparla",
  fullName: "Harivallabh Raparla",
  tagline: "CS + Math @ University of Michigan",
  location: "Ann Arbor, MI · San Jose, CA",
  email: "harivallabhraparla@gmail.com",
  github: "https://github.com/hraparla06",
  linkedin: "https://www.linkedin.com/in/harivallabh-raparla-7593a0261/",
  resume: "/resume.pdf", // drop your resume into /public/resume.pdf
};


// first-visit demo of the name: one invisible brush through the letters plus a small
// "hover · click & hold" label. Set to "" to turn it off.
export const intro = "sweep";

// the blue layer behind the name: "outline" (a sparse dotted outline) or "grid" (a dot grid filling the letters)
export const nameBlue = "outline";

export const about = [
  "I enjoy building products that people use every day, from the interface they interact with to the systems and infrastructure behind them. Lately that's been agentic AI, on IBM's Db2 Agentic AI team and in my own apps like AgentDock. I'm looking for a Summer 2027 software engineering internship where I can take that further in AI and backend systems.",
];

export const experience = [
  {
    role: "Forward Deployed Engineer Intern",
    company: "IBM",
    team: "IBM Db2 Agentic AI",
    dates: "May 2026 – Aug 2026",
  },
  {
    role: "Software Engineer Intern",
    company: "Rocket Companies",
    team: "Enterprise Data & AI Infrastructure",
    dates: "May 2025 – Sep 2025",
  },
];

export const projects = [
  {
    name: "AgentDock",
    date: "", // e.g. "Oct 2026" (month and year), shown on the right like your experience dates
    icon: "checklist", // dotted icon beside the project
    description:
      "An app for running AI agents that handle everyday tasks for you. Agents browse the web, connect to apps through MCP and OAuth, run on schedules, and pause for your approval before sensitive actions.",
    tags: ["Python", "Go", "PostgreSQL", "gRPC", "NATS", "Docker", "Kubernetes"],
    link: "https://github.com/hraparla06/Agentdock",
  },
  {
    name: "QuantForge",
    date: "", // e.g. "Oct 2026" (month and year), shown on the right like your experience dates
    icon: "candles", // dotted icon beside the project
    description:
      "An investment research and simulation platform for understanding how risky a portfolio really is. A parallel C++ Monte Carlo engine runs stress scenarios, and backtests use only the data available at each point in time.",
    tags: ["C++20", "Go", "Python", "PostgreSQL", "Docker", "Eigen"],
    link: "https://github.com/hraparla06/QuantForge",
  },
  {
    name: "Knowledge OS",
    date: "", // e.g. "Oct 2026" (month and year), shown on the right like your experience dates
    icon: "book", // dotted icon beside the project
    description:
      "A private desktop app that turns lecture recordings, slides, and papers into one searchable library. It runs entirely offline, and every answer cites the exact page, figure, or video timestamp.",
    tags: ["Python", "Go", "Rust", "PostgreSQL", "FAISS", "Tantivy", "NATS", "gRPC", "Docker", "Kubernetes"],
    link: "https://github.com/hraparla06/KnowledgeOS",
  },
  {
    name: "MySQLytix",
    date: "", // e.g. "Oct 2026" (month and year), shown on the right like your experience dates
    icon: "database", // dotted icon beside the project
    description:
      "A monitoring platform that helps teams keep their MySQL Aurora databases fast and healthy across AWS accounts. It flags anomalies with machine learning models and recommends query and configuration fixes.",
    tags: ["Python", "AWS EKS", "Terraform", "S3", "Athena", "React"],
    link: "https://github.com/hraparla06/MySQLytix",
  },
];
