import express from "express";
import "dotenv/config";
import { send_agent_task } from "./controllers/agent.controller.js";
import {
  getStudentById,
  insert,
  update,
} from "./controllers/student.controller.js";
const app = express();
app.use(express.json());

app.get("/health", (req, res) => {
  console.log("health check");
  res.sendStatus(200);
});
app.post("/agent", send_agent_task);

app.get("/:id", getStudentById);
app.post("/", insert);
app.put("/:id", update);

app.listen(8080, () => {
  console.log("started at 8080");
});
