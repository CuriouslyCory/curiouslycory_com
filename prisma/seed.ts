import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

// --- Prisma client setup (mirrors src/scripts/blog-indexer.ts) ---

let prisma: PrismaClient;
function getPrisma(): PrismaClient {
  if (!prisma) {
    let connectionString = process.env.DATABASE_URL;
    const needsSsl = connectionString?.includes("sslmode=");
    if (needsSsl && connectionString) {
      connectionString = connectionString.replace(/[?&]sslmode=[^&]*/g, "");
    }
    const adapter = new PrismaPg({
      connectionString,
      ...(needsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
    });
    prisma = new PrismaClient({ adapter });
  }
  return prisma;
}

// --- Default author resolution (mirrors src/scripts/blog-indexer.ts) ---

async function getDefaultUser(): Promise<string> {
  const defaultUserId = process.env.DEFAULT_AUTHOR_ID;

  if (defaultUserId) {
    const user = await getPrisma().user.findUnique({
      where: { id: defaultUserId },
    });
    if (user) return user.id;
  }

  const defaultUser = await getPrisma().user.findFirst({
    where: { email: "cory@curiouslycory.com" },
  });
  if (defaultUser) return defaultUser.id;

  const newUser = await getPrisma().user.create({
    data: {
      name: "Cory Sougstad",
      email: "cory@curiouslycory.com",
    },
  });
  return newUser.id;
}

// --- Project seed data — add more entries to this array as needed ---

// Ordered by `order`. The first four published projects form the homepage
// "Featured Missions" grid (projects.getShowcase), so keep `featured` in sync.
const projectSeeds = [
  {
    title: "CareerCraft.studio",
    description:
      "AI assisted resume and cover letter crafting for those trying to navigate the modern job market.",
    longDescription: null,
    image: "careercraft.png",
    tags: [
      "React",
      "Typescript",
      "Gemini",
      "AI",
      "LLM",
      "Resume",
      "Cover Letter",
      "Job Hunt",
      "Career",
      "Agentic AI",
      "Next.js",
    ],
    url: "https://careercraft.studio",
    // Source repo is private; link the GitHub profile instead
    githubUrl: "https://github.com/CuriouslyCory",
    category: "ai",
    featured: true,
    published: true,
    order: 0,
    publishedAt: new Date("2025-07-04T19:36:18.666Z"),
  },
  {
    title: "Infinite Docs",
    description:
      "A drag-and-drop tool for documenting software architecture as an infinitely-nestable graph — kept alive as the system evolves and maintainable by AI agents over an authenticated MCP server.",
    longDescription: null,
    image: "infinite-docs.png",
    tags: ["TypeScript", "Next.js", "tRPC", "Prisma", "React Flow", "MCP"],
    url: "https://infinite-docs.com",
    githubUrl: "https://github.com/CuriouslyCory/infinite-docs",
    category: "developer-tools",
    featured: true,
    published: true,
    order: 1,
    publishedAt: new Date("2026-06-05"),
  },
  {
    title: "my-skills",
    description:
      "A universal CLI and optional web dashboard for installing, managing, and sharing reusable skills across Claude Code, Cursor, Copilot, and 10+ AI coding agents.",
    longDescription: null,
    image: "my-skills.jpg",
    tags: [
      "TypeScript",
      "Commander.js",
      "Next.js",
      "Drizzle ORM",
      "SQLite",
      "tRPC",
    ],
    url: "https://www.npmjs.com/package/my-skills",
    githubUrl: "https://github.com/CuriouslyCory/my-skills",
    category: "developer-tools",
    featured: true,
    published: true,
    order: 2,
    publishedAt: new Date("2026-03-19"),
  },
  {
    title: "Dust Bunny",
    description:
      "A Katamari-style browser roguelike. Roll, absorb debris, and grow from a speck under the couch to a dust bunny big enough to swallow a garbage truck.",
    longDescription: null,
    image: "dust-bunny.webp",
    tags: ["TypeScript", "Three.js", "Vite", "WebGL"],
    url: "https://dustbunny.curiouslycory.com/",
    githubUrl: "https://github.com/CuriouslyCory/dust-bunny",
    category: "games",
    featured: true,
    published: true,
    order: 3,
    publishedAt: new Date("2026-10-21"),
  },
  {
    title: "Morse Bot",
    description:
      "A real-time morse code decoder and encoder with live signal visualization, adaptive speed tracking, and session persistence — built as a TypeScript monorepo.",
    longDescription: null,
    image: "morse-bot.png",
    tags: [
      "TypeScript",
      "Next.js",
      "React Native",
      "tRPC",
      "Drizzle ORM",
      "Turborepo",
      "Vitest",
    ],
    url: "https://morse-bot.curiouslycory.com/",
    githubUrl: "https://github.com/CuriouslyCory/morse-bot",
    category: "audio-tools",
    featured: false,
    published: true,
    order: 4,
    publishedAt: new Date("2026-03-27"),
  },
  {
    title: "Dossier",
    description:
      "An AI-powered personal relationship assistant that extracts biographical facts and builds structured profiles of people through conversational AI.",
    longDescription: null,
    image: "dossier.png",
    tags: [
      "TypeScript",
      "Next.js",
      "React",
      "tRPC",
      "Prisma",
      "Google Generative AI",
      "Vercel AI SDK",
      "Stripe",
    ],
    url: "https://dossier.curiouslycory.com/",
    githubUrl: "https://github.com/CuriouslyCory/dossier",
    category: "ai-tools",
    featured: false,
    published: true,
    order: 5,
    publishedAt: new Date("2026-03-27"),
  },
];

// --- Main seed function ---

async function main() {
  const authorId = await getDefaultUser();
  console.log(`Using author ID: ${authorId}`);

  for (const project of projectSeeds) {
    const existing = await getPrisma().project.findFirst({
      where: { title: project.title },
    });

    if (existing) {
      await getPrisma().project.update({
        where: { id: existing.id },
        data: { ...project, authorId },
      });
      console.log(`Updated project: ${project.title}`);
    } else {
      await getPrisma().project.create({
        data: { ...project, authorId },
      });
      console.log(`Created project: ${project.title}`);
    }
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await getPrisma().$disconnect();
  });
