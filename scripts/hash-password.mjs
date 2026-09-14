// Run with: npm run hash-password
// Prompts for the shared family password and prints a bcrypt hash
// to paste into .env.local as APP_PASSWORD_HASH.
import bcrypt from "bcryptjs";
import readline from "node:readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question("Enter the shared family password: ", async (password) => {
  if (!password || password.length < 4) {
    console.error("Password must be at least 4 characters.");
    rl.close();
    process.exit(1);
  }
  const hash = await bcrypt.hash(password, 10);
  console.log("\nAdd this line to .env.local :\n");
  console.log(`APP_PASSWORD_HASH=${hash}\n`);
  rl.close();
});
