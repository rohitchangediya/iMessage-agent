import { Spectrum } from "spectrum-ts";
import { imessage } from "@spectrum-ts/imessage";
import { askAi } from "./ai.js";

const app = await Spectrum({
  projectId: process.env.PROJECT_ID!,
  projectSecret: process.env.PROJECT_SECRET!,
  providers: [imessage.config()],
});

const histories = new Map<
  string,
  { role: "user" | "assistant"; content: string }[]
>();
const MAX_TURNS = 10;

console.log("Listening for iMessage…");

for await (const [space, message] of app.messages) {
  console.log("Message received:", {
    platform: message.platform,
    type: message.content.type,
    sender: message.sender.id,
  });

  if (message.content.type !== "text") {
    console.log("Skipping non-text message");
    continue;
  }

  const text = message.content.text;
  console.log("Processing:", text);

  const historyKey = message.sender.id;
  const history = histories.get(historyKey) ?? [];

  try {
    const reply = await askAi(text, history);
    console.log("OpenRouter reply:", reply.slice(0, 80));

    history.push({ role: "user", content: text });
    history.push({ role: "assistant", content: reply });

    if (history.length > MAX_TURNS * 2) {
      history.splice(0, history.length - MAX_TURNS * 2);
    }

    histories.set(historyKey, history);

    try {
      await space.send(reply);
      console.log("Reply sent");
    } catch (sendError) {
      console.error("space.send failed, trying message.reply:", sendError);
      await message.reply(reply);
      console.log("Reply sent via message.reply");
    }
  } catch (error) {
    console.error("Handler error:", error);

    try {
      await space.send(
        "Sorry, something went wrong on my end. Please try again in a moment.",
      );
    } catch {
      console.error("Could not send error message to user");
    }
  }
}
