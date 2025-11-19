// prisma.config.ts
import { defineConfig } from "@prisma/config";
import { config } from "dotenv";

// Load environment variables from .env file
config();

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
    },
    // engine: "classic", // Usually 'standard' or left default is better for Next.js, but keeping your preference
    datasource: {
        url: process.env.DATABASE_URL,
    },
});