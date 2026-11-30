import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";
import { agent } from "./agent.js";

const rl = readline.createInterface({ input, output });

console.log("Student Helper Agent");
console.log('Type your request, or "exit" to quit.\n');

// Close cleanly on Ctrl+C
rl.on("SIGINT", () => {
  console.log("\nBye!");
  rl.close();
  process.exit(0);
});

while (true) {
  const task = (await rl.question("You: ")).trim();

  if (!task) continue;
  if (["exit", "quit", "q"].includes(task.toLowerCase())) break;

  try {
    const reply = await agent(task);
    console.log(`\nAgent: ${reply.message}\n`);
  } catch (err) {
    console.error(`\nError: ${err.message}\n`);
  }
}

console.log("Bye!");
rl.close();
