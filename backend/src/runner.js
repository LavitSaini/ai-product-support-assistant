
import { spawn } from "node:child_process";

const processes = [];

const startProcess = (name, script) => {
  const child = spawn(
    process.execPath,
    [script],
    {
      stdio: "inherit",
      env: process.env,
    }
  );

  processes.push({ name, child });

  child.on("exit", (code, signal) => {
    console.error(
      `${name} exited. Code: ${code}, Signal: ${signal}`
    );

    // If either process exits unexpectedly,
    // stop the entire application.
    shutdown(1);
  });

  return child;
};

let shuttingDown = false;

const shutdown = async (exitCode = 0) => {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log("Stopping API and worker...");

  for (const { child } of processes) {
    if (!child.killed) {
      child.kill("SIGTERM");
    }
  }

  const forceExit = setTimeout(() => {
    for (const { child } of processes) {
      if (child.exitCode === null) {
        child.kill("SIGKILL");
      }
    }

    process.exit(exitCode);
  }, 10000);

  forceExit.unref();

  await Promise.all(
    processes.map(({ child }) =>
      new Promise((resolve) => {
        if (child.exitCode !== null || child.signalCode !== null) {
          resolve();
        } else {
          child.once("exit", resolve);
        }
      })
    )
  );

  clearTimeout(forceExit);
  process.exit(exitCode);
};

process.on("SIGTERM", () => shutdown(0));
process.on("SIGINT", () => shutdown(0));

startProcess("Express API", "./src/index.js");
startProcess("Manual Worker", "./src/jobs/manual.worker.js");
