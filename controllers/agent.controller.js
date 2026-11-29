import { agent } from "../agent.js";
export const send_agent_task = async (req, res) => {
  try {
    const message = await agent(req.body.task);
    res.json({ message: message });
  } catch (err) {
    console.log(err);
    res.sendStatus(500);
  }
};
