# GAP 2.4

Seven review skills for the coding assistant you already use. GAP gives each reviewer a different question, keeps a local record of findings and asks for evidence before a fix is marked as verified.

**Smart is the default.** Quick, Deep and Audit are also included. The local tools run on Node.js 22 or newer. The host assistant controls model calls, permissions, subagents and usage costs.

## Install all seven skills

From a terminal with Node.js 22+, npm and Git, run

```sh
npx usegapagent/Gap install
```

Choose one or more assistants, or pass their names directly. For instance, `npx usegapagent/Gap install codex claude` installs and checks both tools. Run Replit setup in the project root. The CLI has no external dependencies or automatic postinstall scripts.

For an installation without Git, download [GAP-skills.zip](https://gapagents.pages.dev/GAP-skills.zip), extract it and run `node bin/cli.mjs install` in the extracted gap directory.

## Update an existing installation

Run `npx usegapagent/Gap install` again and select the same assistants. GAP checks all selected tools before writing. Recognized releases, including the original public GAP 2.4, update in place. An up-to-date installation keeps its files and timestamps. Codex and Gemini share their skills directory. For Replit, run the command inside the project.

If a managed file contains personal edits or a path is a symbolic link, GAP stops before applying the update. Review the reported location and keep your changes. Extra files are left alone. If final verification fails, GAP attempts to restore the original files and reports any recovery locations. Reporting stays optional.

If npm cannot fetch the GitHub package, use `npx https://gapagents.pages.dev/gap-2.4.tgz install`.

## Inspect the installer

Download and extract this repository or clone it. From the repository root, inspect the installer and run

```sh
node skills/gap/scripts/gap.mjs doctor
node skills/gap/scripts/gap.mjs clients
node bin/cli.mjs install codex
node bin/cli.mjs check codex
```

Replace `codex` with `claude` or `gemini` for those clients. The install command writes to your personal skills and agent folders. Codex and Gemini CLI share some skills. Start a new session in the project you want to review. In Codex, try

> $gap smart Check the last change for missed edge cases. Follow the saved data back to the UI and try to disprove each finding. Report the evidence before editing.

In Claude Code use `/gap smart`. In Gemini CLI ask to use the gap skill in Smart mode. Remove the Codex installation with `node skills/gap/scripts/gap.mjs setup codex --remove`. Back up any edits first.

## Read the skills

[Coordinator](skills/gap/SKILL.md) · [Codex agent profiles](agents/codex)

| Agent | Question |
| --- | --- |
| [Nori](skills/gap-data/SKILL.md) | What survives the next read or deletion? |
| [Moku](skills/gap-actions/SKILL.md) | What happens when an action is retried? |
| [Lumi](skills/gap-flows/SKILL.md) | Can the user complete the flow? |
| [Koda](skills/gap-api/SKILL.md) | Do the caller and receiver agree? |
| [Mochi](skills/gap-logic/SKILL.md) | What happens at the boundary? |
| [Yuzu](skills/gap-promises/SKILL.md) | Does the product keep its promises? |
| [Piko](skills/gap-verify/SKILL.md) | What evidence would overturn the claim? |

The folders here mirror the installed Codex files. The bundled installer generates its own copies. Run `node verify.mjs` to compare the two in a temporary home before submitting changes. The command uses no live model. Include a minimal, synthetic example in issues and keep your project code, private logs and credentials out of reports.

## Optional activity counts

Sharing is off by default. Already installed GAP? Run `npx usegapagent/Gap report-install claude` to check the installed files and optionally report a single Claude Code setup. This does not enable ongoing reporting or reinstall anything. Both the original public GAP 2.4 release (75b2389) and the current package are supported. The verifier compares every required file locally. It never runs the installed copy. Missing or edited files stop reporting. The original release cannot send ongoing review statistics. Replace `claude` with your assistant’s name as needed. Answer yes in the interactive installer or run `npx usegapagent/Gap stats on` to opt in for this account on this machine. Check with `npx usegapagent/Gap stats status` or disable with `npx usegapagent/Gap stats off`. Set DO_NOT_TRACK=1 or GAP_NO_STATS=1 to suppress reporting. No reporting is needed to use GAP.

The installer reports each verified tool setup once per local preference folder. A saved, unblocked result counts one review per session. A separate agent counts once per role per review when its response is recorded as delegated. Inline work, standalone skill invocations outside the planner and unrecorded work are not counted. The assistant reports delegation, which GAP cannot independently attest.

Only event names and a different opaque deduplication key per event go to https://gapagents.pages.dev/api/activity. The random secret in ~/.gap-usage stays local. No project data, prompts, paths, usernames or stable device ID are sent. Network providers process connection metadata. The backend stores event receipts and aggregate counts, with short-lived rate limits. Turning off stops future reporting and keeps existing counts. See https://gapagents.pages.dev/faq for details.

## License

GAP 2.4.0-pilot.1 is free and open source under the [MIT License](LICENSE). The bundled parser retains its own notice in the [installer](skills/gap/scripts/gap.mjs) and [third-party license](THIRD_PARTY.txt).
