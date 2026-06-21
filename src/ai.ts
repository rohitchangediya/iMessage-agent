interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function askAi(
  userMessage: string,
  history: ChatMessage[],
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set in .env");
  }

  const model = process.env.OPENROUTER_MODEL ?? "openai/gpt-4o-mini";

  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.OPENROUTER_SITE_URL ?? "https://localhost",
        "X-Title": process.env.OPENROUTER_APP_NAME ?? "testing-imessage",
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You are a helpful assistant answering questions over iMessage. Keep replies concise and conversational.",
          },
          ...history,
          { role: "user", content: userMessage },
        ],
      }),
    },
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error (${response.status}): ${error}`);
  }

  const data = (await response.json()) as {
    choices: { message: { content: string } }[];
  };

  const reply = data.choices[0]?.message.content;
  if (!reply) {
    throw new Error("OpenRouter returned an empty response");
  }

  return reply;
}
