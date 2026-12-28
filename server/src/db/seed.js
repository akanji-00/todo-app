import { randomUUID } from "node:crypto";
import db from "./index.js";
import * as repo from "./todosRepo.js";

const force = process.argv.includes("--force");
const { n } = db.prepare("SELECT COUNT(*) AS n FROM todos").get();

if (n > 0 && !force) {
  console.log(`Database already has ${n} todos. Use "npm run seed:reset" to wipe and reseed.`);
  process.exit(0);
}

const SAMPLE = [
  ["Complete online JavaScript course", true],
  ["Jog around the park 3x", false],
  ["10 minutes meditation", false],
  ["Read for 1 hour", false],
  ["Pick up groceries", false],
  ["Complete Todo App on Frontend Mentor", false],
];

db.exec("DELETE FROM todos");
for (const [text, completed] of SAMPLE) {
  const todo = repo.create({ id: randomUUID(), text });
  if (completed) repo.update(todo.id, { completed: true });
}
console.log(`Seeded ${SAMPLE.length} todos.`);