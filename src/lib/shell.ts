// The tiny terminal in the command palette. It answers from the site's own content and does nothing on its own:
// a reply may name an action, and CommandPalette.tsx carries it out.
export type ShellFacts = { summary: string; email: string; jobs: readonly string[]; links: readonly { label: string; href: string }[] };
export type ShellAction = "dark" | "light" | "gold" | "blue" | "egg" | "clear" | "exit";
export type Reply = { text: string; action?: ShellAction };

const HELP = `whoami     who this is about
jobs       where I have worked
contact    how to reach me
theme      theme dark, light, gold or blue
drone      try it
clear      empty the screen
exit       back to the menu`;

export function runCommand(line: string, facts: ShellFacts): Reply {
  const [command = "", ...rest] = line.trim().toLowerCase().split(/\s+/);
  const word = rest.join(" ");
  switch (command) {
    case "":
      return { text: "" };
    case "help":
    case "ls":
      return { text: HELP };
    case "whoami":
      return { text: facts.summary };
    case "jobs":
      return { text: facts.jobs.join("\n") };
    case "contact":
      return { text: [facts.email, ...facts.links.map((l) => `${l.label}: ${l.href}`)].join("\n") };
    case "theme":
      if (word === "dark" || word === "light" || word === "gold" || word === "blue") return { text: `Theme: ${word}`, action: word };
      return { text: "Try: theme dark, theme light, theme gold or theme blue" };
    case "drone":
      return { text: "Cleared for take-off.", action: "egg" };
    case "sudo":
      return { text: "Nice try. You are already in charge here." };
    case "clear":
      return { text: "", action: "clear" };
    case "exit":
      return { text: "", action: "exit" };
    default:
      return { text: `${command}: not found. Type help.` };
  }
}
