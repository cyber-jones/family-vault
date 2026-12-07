import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";
import { google } from "googleapis";

const readline = createInterface({
  input: process.stdin,
  output: process.stdout,
});

try {
  const clientId = (await readline.question("Google OAuth client ID: ")).trim();
  const clientSecret = (
    await readline.question("Google OAuth client secret: ")
  ).trim();
  if (!clientId || !clientSecret) {
    throw new Error("Both an OAuth client ID and client secret are required.");
  }

  const state = randomBytes(24).toString("hex");
  let oauth;
  let callbackResolve;
  let callbackReject;
  const callbackResult = new Promise((resolve, reject) => {
    callbackResolve = resolve;
    callbackReject = reject;
  });

  const server = createServer(async (req, res) => {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    if (url.pathname !== "/oauth2callback") {
      res.writeHead(404).end("Not found");
      return;
    }

    if (url.searchParams.get("state") !== state) {
      res
        .writeHead(400)
        .end("OAuth state did not match. You can close this tab.");
      callbackReject(new Error("OAuth state did not match."));
      return;
    }

    const providerError = url.searchParams.get("error");
    if (providerError) {
      res
        .writeHead(400)
        .end("Google authorization was not completed. You can close this tab.");
      callbackReject(
        new Error(`Google authorization failed: ${providerError}`),
      );
      return;
    }

    const code = url.searchParams.get("code");
    if (!code) {
      res.writeHead(400).end("Google did not return an authorization code.");
      callbackReject(new Error("Google did not return an authorization code."));
      return;
    }

    try {
      const { tokens } = await oauth.getToken(code);
      if (!tokens.refresh_token) {
        throw new Error(
          "Google did not return a refresh token. Revoke this app's access in your Google Account and run the setup again.",
        );
      }
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(
        "Google Drive is connected. You can close this tab and return to the terminal.",
      );
      callbackResolve(tokens.refresh_token);
    } catch (error) {
      res
        .writeHead(500)
        .end("Could not complete Google authorization. Check the terminal.");
      callbackReject(error);
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Could not determine the local OAuth callback address.");
  }

  const redirectUri = `http://localhost:${address.port}/oauth2callback`;
  oauth = new google.auth.OAuth2(clientId, clientSecret, redirectUri);
  const authorizationUrl = oauth.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/drive"],
    state,
  });

  console.log(
    "\nOpen this URL in a browser and authorize the Google account that owns your Drive folder:\n",
  );
  console.log(authorizationUrl);
  console.log("\nWaiting for Google authorization...\n");

  const timeout = setTimeout(
    () => {
      callbackReject(
        new Error("Authorization timed out. Run the setup command again."),
      );
    },
    5 * 60 * 1000,
  );

  try {
    const refreshToken = await callbackResult;
    console.log("\nAdd these values to .env.example. Keep them private:\n");
    console.log(`GOOGLE_OAUTH_CLIENT_ID=${clientId}`);
    console.log(`GOOGLE_OAUTH_CLIENT_SECRET=${clientSecret}`);
    console.log(`GOOGLE_OAUTH_REFRESH_TOKEN=${refreshToken}\n`);
  } finally {
    clearTimeout(timeout);
    server.close();
  }
} catch (error) {
  console.error(
    error instanceof Error ? error.message : "Google OAuth setup failed.",
  );
  process.exitCode = 1;
} finally {
  readline.close();
}
