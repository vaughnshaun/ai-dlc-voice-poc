import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));

const candidatePaths = [
  path.resolve(currentDir, "../../../../../.env"),
  path.resolve(process.cwd(), ".env")
];

for (const envPath of candidatePaths) {
  if (!fs.existsSync(envPath)) {
    continue;
  }

  process.loadEnvFile(envPath);
  break;
}
