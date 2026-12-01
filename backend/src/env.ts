// Must be the FIRST import of index.ts: ES module imports run in order, and
// other modules (lib/auth.ts) read process.env as soon as they are loaded.
try {
  process.loadEnvFile();
} catch {
  // No .env file: fine, the variables may come from the environment.
}
