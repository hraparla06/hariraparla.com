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
    role: "Software Engineer Intern",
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
      "A cloud-hosted app where anyone can set up personal AI agents that browse the web, answer questions, and automate repetitive work, like finding a subletter on Facebook Marketplace. Agents connect to your accounts through MCP and OAuth, keep running on schedules while you're offline, and ask for approval before sending an email or running a command. Used daily by 30+ people.",
    tags: ["Python", "Go", "Next.js", "PostgreSQL", "gRPC", "NATS", "Docker", "Kubernetes"],
    link: "https://github.com/hraparla06/Agentdock",
  },
  {
    name: "QuantForge",
    date: "", // e.g. "Oct 2026" (month and year), shown on the right like your experience dates
    icon: "candles", // dotted icon beside the project
    description:
      "A research and paper trading platform for stocks and crypto that shows what changed, why it matters to your portfolio, and what to stress-test next. An AI research assistant connects company filings, market updates, and wallet activity across 6 blockchains to the assets you follow and cites every source, while a C++ engine matches simulated orders and runs Monte Carlo risk simulations, with optional AMD GPU acceleration.",
    tags: ["C++20", "Go", "Python", "Next.js", "PostgreSQL", "WebSockets", "Blockchain RPC", "Ollama", "HIP/ROCm"],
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
