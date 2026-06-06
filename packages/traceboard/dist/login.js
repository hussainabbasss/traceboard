import http from "node:http";
import * as p from "@clack/prompts";
import open from "open";
import { resolveApiBaseUrl } from "./constants.js";
import { writeConfig } from "./config.js";
const LOOPBACK_HOST = "127.0.0.1";
const DEFAULT_PORT = 3847;
const MAX_PORT_ATTEMPTS = 20;
function isPortAvailable(port) {
    return new Promise((resolve) => {
        const server = http.createServer();
        server.once("error", () => {
            resolve(false);
        });
        server.once("listening", () => {
            server.close(() => resolve(true));
        });
        server.listen(port, LOOPBACK_HOST);
    });
}
async function findAvailablePort() {
    for (let offset = 0; offset < MAX_PORT_ATTEMPTS; offset += 1) {
        const port = DEFAULT_PORT + offset;
        const available = await isPortAvailable(port);
        if (available) {
            return port;
        }
    }
    throw new Error("Unable to find an available local port for authentication.");
}
function waitForAuthToken(port) {
    return new Promise((resolve, reject) => {
        const server = http.createServer((request, response) => {
            const requestUrl = new URL(request.url ?? "/", `http://${LOOPBACK_HOST}:${port}`);
            if (requestUrl.pathname !== "/callback") {
                response.writeHead(404, { "Content-Type": "text/plain" });
                response.end("Not found");
                return;
            }
            const token = requestUrl.searchParams.get("token");
            if (!token) {
                response.writeHead(400, { "Content-Type": "text/plain" });
                response.end("Missing token.");
                return;
            }
            response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            response.end(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Traceboard CLI</title>
  </head>
  <body>
    <h1>Authentication complete</h1>
    <p>You can close this tab and return to your terminal.</p>
  </body>
</html>`);
            server.close((error) => {
                if (error) {
                    reject(error);
                    return;
                }
                resolve(token);
            });
        });
        server.on("error", reject);
        server.listen(port, LOOPBACK_HOST);
    });
}
export async function runLogin() {
    p.intro("Traceboard CLI");
    const spinner = p.spinner();
    spinner.start("Preparing local authentication listener...");
    const port = await findAvailablePort();
    const tokenPromise = waitForAuthToken(port);
    const authUrl = `${resolveApiBaseUrl()}/cli-auth?port=${port}`;
    spinner.stop("Local listener ready.");
    p.log.info(`Opening browser for sign-in:\n${authUrl}`);
    await open(authUrl);
    const waitSpinner = p.spinner();
    waitSpinner.start("Waiting for browser authentication...");
    try {
        const token = await tokenPromise;
        writeConfig({ token });
        waitSpinner.stop("Credentials saved.");
        p.outro("Signed in successfully.");
    }
    catch (error) {
        waitSpinner.stop("Authentication failed.");
        const message = error instanceof Error ? error.message : "Authentication failed.";
        p.cancel(message);
        process.exit(1);
    }
}
