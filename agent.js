import dotenv from "dotenv";
dotenv.config();

const URL = "https://api.groq.com/openai/v1/chat/completions";
const model = "openai/gpt-oss-120b"; // fallback: "llama-3.3-70b-versatile"
const BASE = "http://localhost:8080";

// ---------- Tool schemas ----------
// id is declared as a string on purpose: models often send ids as "101".
// We convert it to a number in our own code (see toInt below).
const tools = [
  {
    type: "function",
    function: {
      name: "getStudentById",
      description: "Given an id, get the student's details",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Numeric id of the student, e.g. 101",
          },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "insertStudent",
      description:
        "Insert a new student record. IMPORTANT: ALWAYS call getStudentById with the id FIRST. Only call insertStudent if getStudentById shows that no student with that id exists. If the student already exists, do NOT call this tool; tell the user the id is taken and ask for a different id.",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description:
              "Unique numeric id of the student, e.g. 101. Must be verified as unused with getStudentById before calling this tool.",
          },
          name: { type: "string", description: "Name of the student" },
          math: {
            type: "integer",
            description: "Marks in math, as a JSON number without quotes",
          },
          science: {
            type: "integer",
            description: "Marks in science, as a JSON number without quotes",
          },
        },
        required: ["id", "name", "math", "science"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "updateStudent",
      description:
        "Update an existing student's details. Only include the fields that need to change.",
      parameters: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Numeric id of the student to update, e.g. 101",
          },
          name: { type: "string", description: "New name of the student" },
          math: {
            type: "integer",
            description: "New marks in math, as a JSON number without quotes",
          },
          science: {
            type: "integer",
            description:
              "New marks in science, as a JSON number without quotes",
          },
        },
        required: ["id"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "clearContext",
      description:
        "Clears the in-memory chat history. Ask the user to confirm first, and only call this after they explicitly say yes.",
      parameters: {
        type: "object",
        properties: {
          confirmByUser: {
            type: "boolean",
            description:
              "true only if the user explicitly confirmed clearing the chat",
          },
        },
        required: ["confirmByUser"],
      },
    },
  },
];

const toInt = (value, field) => {
  const n = Number(value);
  if (!Number.isInteger(n)) throw new Error(`Invalid ${field}: ${value}`);
  return n;
};

// Remove undefined fields so we only send what was provided
const clean = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined));

const parseResponse = async (res) => {
  const text = await res.text();
  if (!res.ok) return { error: `Server returned ${res.status}: ${text}` };
  try {
    return JSON.parse(text);
  } catch {
    return { result: text };
  }
};

// ---------- Tool implementations ----------
const getStudentById = async ({ id }) => {
  try {
    const res = await fetch(`${BASE}/${toInt(id, "id")}`);
    return await parseResponse(res);
  } catch (err) {
    console.log(err);
    return { error: err.message };
  }
};

const insertStudent = async ({ id, name, math, science }) => {
  try {
    const res = await fetch(BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: toInt(id, "id"),
        name,
        math: toInt(math, "math"),
        science: toInt(science, "science"),
      }),
    });
    return await parseResponse(res);
  } catch (err) {
    console.log(err);
    return { error: err.message };
  }
};

const updateStudent = async ({ id, name, math, science }) => {
  try {
    const body = clean({
      name,
      math: math === undefined ? undefined : toInt(math, "math"),
      science: science === undefined ? undefined : toInt(science, "science"),
    });
    // If your server expects PUT /101 instead, change BASE to `${BASE}/${body.id}`
    const res = await fetch(`http://localhost:8080/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return await parseResponse(res);
  } catch (err) {
    console.log(err);
    return { error: err.message };
  }
};

// ---------- Chat state ----------
const messages = [
  {
    role: "system",
    content:
      "You are a teacher helper. You have tools and assist teachers in creating, accessing and updating existing data. No deleting. Student ids are numeric.",
  },
];

const clearContext = ({ confirmByUser }) => {
  if (!confirmByUser) return { error: "User has not confirmed." };
  messages.length = 1; // keep only the system prompt
  return { cleared: true };
};

const toolDictionary = {
  getStudentById,
  insertStudent,
  updateStudent,
  clearContext,
};

// ---------- LLM call (with retry on tool validation errors) ----------
const callLLM = async (messages, retries = 2) => {
  const res = await fetch(URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({ model, messages, tools, max_tokens: 1000 }),
  });

  const data = await res.json();

  if (!res.ok) {
    if (data?.error?.code === "tool_use_failed" && retries > 0) {
      // Tell the model what went wrong and try again (not saved in history)
      const retryMessages = [
        ...messages,
        {
          role: "user",
          content: `Your last tool call failed validation: ${data.error.message}. Retry with correct argument types.`,
        },
      ];
      return callLLM(retryMessages, retries - 1);
    }
    throw new Error(`API Error ${res.status}: ${JSON.stringify(data)}`);
  }

  if (!data.choices?.[0]?.message) {
    throw new Error("Invalid LLM response: " + JSON.stringify(data));
  }
  return data.choices[0].message;
};

// ---------- Agent loop ----------
const agent = async (task) => {
  messages.push({ role: "user", content: task });

  for (let i = 0; i < 5; i++) {
    const msg = await callLLM(messages);
    messages.push(msg); // keep the assistant message (with tool_calls) in history

    if (!msg.tool_calls?.length) return { message: msg.content };
    for (const call of msg.tool_calls) {
      const name = call.function.name;
      const f = toolDictionary[name];
      let result;

      if (!f) {
        result = { error: `Unknown tool ${name}` };
      } else {
        let args;
        try {
          args = JSON.parse(call.function.arguments || "{}");
        } catch {
          args = null;
        }

        if (args === null) {
          result = { error: "Invalid JSON in tool arguments" };
        } else if (name === "clearContext") {
          const r = clearContext(args);
          if (r.cleared) return "Context cleared."; // history was wiped, so stop here
          result = r;
        } else {
          result = await f(args);
        }
      }

      messages.push({
        role: "tool",
        tool_call_id: call.id,
        content: JSON.stringify(result),
      });
    }
  }
  return { message: "Stopped: too many tool-call rounds." };
};

export { agent };
