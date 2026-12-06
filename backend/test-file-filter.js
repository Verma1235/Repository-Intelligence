
import {
  filterRepositoryFiles,
  detectLanguage,
} from "./src/services/fileFilterService.js";

const mockFiles = [
  { path: "src/app.js", size: 1200, sha: "abc123" },
  { path: "src/components/Button.jsx", size: 800, sha: "abc124" },
  { path: "src/server.ts", size: 1500, sha: "abc125" },
  { path: "backend/main.py", size: 900, sha: "abc126" },
  { path: "README.md", size: 500, sha: "abc127" },
  { path: "package.json", size: 600, sha: "abc128" },
  { path: "package-lock.json", size: 2000, sha: "abc129" },
  { path: "node_modules/react/index.js", size: 1000, sha: "abc130" },
  { path: "public/logo.png", size: 5000, sha: "abc131" },
  { path: ".env", size: 200, sha: "abc132" },
  { path: "src/large.js", size: 2 * 1024 * 1024, sha: "abc133" },
  { path: "prisma/schema.prisma", size: 700, sha: "abc134" },
];

const result = filterRepositoryFiles(mockFiles);

console.log("Filtering results:");
console.log(result);

console.log("\nDetected language:");
console.log("app.js:", detectLanguage("src/app.js"));
console.log("main.py:", detectLanguage("backend/main.py"));
console.log("schema.prisma:", detectLanguage("prisma/schema.prisma"));
