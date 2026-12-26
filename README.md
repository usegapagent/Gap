# GAP 2.4

Seven review skills for the coding assistant you already use. GAP gives each reviewer a different question, keeps a local record of findings and asks for evidence before a fix is marked as verified.

**Smart is the default.** Quick, Deep and Audit are also included. The local tools run on Node.js 22 or newer. The host assistant controls model calls, permissions, subagents and usage costs.

## Install all seven skills

From a terminal with Node.js 22+ and npm, run

```sh
npx github:usegapagent/Gap install
```

Choose one or more assistants, or pass their names directly. For instance, `npx github:usegapagent/Gap install codex claude` installs and checks both tools. Run Replit setup in the project root. The CLI has no external dependencies or automatic postinstall scripts.

For an installation without Git, download [GAP-skills.zip](https://gap-one-lab.glitteringrhea17.chatgpt.site/GAP-skills.zip), extract it and run `node bin/cli.mjs install` in the extracted gap directory.

## Inspect the installer

Download and extract this repository or clone it. From the repository root, inspect the installer and run

```sh
node skills/gap/scripts/gap.mjs doctor
node skills/gap/scripts/gap.mjs clients
node skills/gap/scripts/gap.mjs setup codex
node skills/gap/scripts/gap.mjs setup codex --check
```

Replace `codex` with `claude` or `gemini` for those clients. The setup command writes to your personal skills and agent folders. Codex and Gemini CLI share some skills. Start a new session in the project you want to review. In Codex, try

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

## License

GAP 2.4.0-pilot.1 is free and open source under the [MIT License](LICENSE). The bundled parser retains its own notice in the [installer](skills/gap/scripts/gap.mjs) and [third-party license](THIRD_PARTY.txt).
