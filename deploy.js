const { execSync } = require("child_process");
const readline = require("readline");

const action = process.argv[2];
const messageArg = process.argv.slice(3).join(" ");

function run(cmd) {
  execSync(cmd, { stdio: "inherit" });
}

function hasChanges() {
  const status = execSync("git status --porcelain").toString().trim();
  return status.length > 0;
}

function askMessage(callback) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.question("Commit message: ", (answer) => {
    rl.close();
    callback(answer);
  });
}

function commitAndRun(message, afterCommit) {
  if (!hasChanges()) {
    console.log("No changes to commit, proceeding to push...");
  } else {
    run("git add .");
    run(`git commit -m "${message}"`);
  }
  afterCommit();
}

if (action === "build") {
  run("npm run build");
} else if (action === "push") {
  const proceed = (message) => {
    commitAndRun(message, () => {
      run("git push origin dev");
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else if (action === "checkpoint") {
  const proceed = (message) => {
    commitAndRun(message, () => {
      run("npm run checkpoint");
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else if (action === "preview") {
  // Resolve through prebump.js so the preview shows exactly what release will produce.
  const env = { ...process.env, ...(process.argv[3] ? { RELEASE_AS: process.argv[3] } : {}) };
  const releaseAs = execSync("node scripts/prebump.js", { env }).toString().trim();
  run(`npx commit-and-tag-version --dry-run --release-as ${releaseAs}`);
} else if (action === "release") {
  // prebump.js output always wins over --release-as, so the target is passed to it.
  if (process.argv[4]) process.env.RELEASE_AS = process.argv[4];
  const releaseAsFlag = "";
  const proceed = (message) => {
    commitAndRun(message, () => {
      run(`npx commit-and-tag-version${releaseAsFlag}`);
      // Cloud sessions can't push tags: the "Tag releases" workflow tags the release commit once `main` is pushed.
      run("git push origin dev");
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else if (action === "deploy") {
  const proceed = (message) => {
    commitAndRun(message, () => {
      run("npm run deploy");
      // The push to `main` already deploys through Vercel's Git integration; the CLI deploy is a bonus.
      // Cloud sessions have no Vercel login, so a failed login skips it instead of failing the deploy.
      try {
        execSync("npx vercel whoami", { stdio: "ignore" });
      } catch {
        console.log("Not logged in to Vercel CLI — opening login...");
        try {
          run("npx vercel login");
        } catch {
          console.log("Vercel login unavailable — skipping the CLI deploy; the push to `main` deploys through Vercel's Git integration.");
          return;
        }
      }
      try {
        run("npx vercel --yes");
      } catch {
        console.log("Warning: `vercel --yes` failed. The push to `main` should already trigger Vercel's auto-deploy — re-run `npx vercel --yes` manually only if you need to force it.");
      }
    });
  };

  if (!messageArg) {
    askMessage(proceed);
  } else {
    proceed(messageArg);
  }
} else {
  console.log('Unknown command. Use: build | push "message" | checkpoint "message" | preview | deploy "message" | release "message"');
  process.exit(1);
}
