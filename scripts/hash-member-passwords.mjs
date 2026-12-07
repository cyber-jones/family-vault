import bcrypt from "bcryptjs";
import readline from "node:readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});
rl.stdoutMuted = false;
rl._writeToOutput = (text) => {
  if (!rl.stdoutMuted || text.includes("\n"))
    process.stdout.write(rl.stdoutMuted ? "\n" : text);
};

const answers = [];
const waiting = [];
rl.on("line", (answer) => {
  const resolve = waiting.shift();
  if (resolve) resolve(answer);
  else answers.push(answer);
});

function question(prompt, hidden = false) {
  process.stdout.write(prompt);
  rl.stdoutMuted = hidden;
  return new Promise((resolve) => {
    const accept = (answer) => {
      rl.stdoutMuted = false;
      resolve(answer);
    };
    const answer = answers.shift();
    if (answer !== undefined) accept(answer);
    else waiting.push(accept);
  });
}

try {
  const memberNames = (
    await question("Family member names (comma-separated): ")
  )
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  if (!memberNames.length || new Set(memberNames).size !== memberNames.length) {
    throw new Error(
      "Enter at least one member name and make sure names are unique.",
    );
  }

  const hashes = {};
  for (const name of memberNames) {
    const password = await question(
      `Password for ${name} (minimum 8 characters): `,
      true,
    );
    if (password.length < 8) {
      throw new Error(`Password for ${name} must be at least 8 characters.`);
    }
    hashes[name] = await bcrypt.hash(password, 10);
  }

  const envValue = JSON.stringify(hashes).replace(/\$/g, "\\$");
  console.log(
    "\nSet FAMILY_MEMBERS to the same names, then add this line to .env.example:\n",
  );
  console.log(`FAMILY_MEMBER_PASSWORD_HASHES=${envValue}\n`);
} catch (error) {
  console.error(
    error instanceof Error
      ? error.message
      : "Could not generate password hashes.",
  );
  process.exitCode = 1;
} finally {
  rl.close();
}
