import { agent } from "../agent.js";
import { agentSchema, agentMessageSchema } from "./agent.schema.js";
export const send_agent_task = async (req, res) => {
  try {
    const result = agentSchema.safeParse(req.body);

    if (!result.success) {
      console.log(res.error.issues);
      res.json({ msg: "task should text or shorter than 100 chracter" });
    }
    const agenres = await agent(result.data.task);
    const parsedmessage = agentMessageSchema.safeParse(agenres);
    if (!parsedmessage.success) {
      console.log(parsedmessage.error.issues);
      res.json({ msg: "issue with agent output" });
    }
    res.json({ message: parsedmessage.data.message });
  } catch (err) {
    console.log(err);
    res.sendStatus(500);
  }
};
