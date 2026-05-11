import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function testKey() {
  console.log("🔑 Key loaded:", !!process.env.OPENAI_API_KEY);
  try {
    const res = await client.chat.completions.create({
      // 🧠 Try this model instead:
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: "Say hello!" }],
    });
    console.log("✅ OpenAI says:", res.choices[0].message.content);
  } catch (err) {
    console.error("❌ OpenAI error:", err.message);
  }
}

testKey();
