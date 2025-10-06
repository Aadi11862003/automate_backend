// utils/groqClient.js
import axios from "axios";

const GROQ_API_KEY = process.env.GROQ_API_KEY;

// Basic safety check
if (!GROQ_API_KEY) {
  console.warn("Warning: GROQ_API_KEY is not set in environment. Groq requests will fail.");
}

/**
 * generateReply(command)
 * - Sends the command text to Groq's chat/completion endpoint and returns a string reply.
 *
 * NOTE: If Groq's HTTP endpoint or parameter names differ from what your account uses,
 * replace this implementation with the official Groq SDK or update the endpoint/payload.
 */
const generateReply = async (text) => {
  if (!GROQ_API_KEY) {
    return "Groq API key not configured. Please set GROQ_API_KEY.";
  }

  try {
    // Example endpoint and payload — if Groq Cloud uses a different route or payload
    // replace accordingly or use their official SDK.
    const endpoint = "https://api.groq.ai/v1/chat/completions";

    const payload = {
      model: "llama3-8b-8192", // example model; change as desired
      messages: [
        { role: "system", content: "You are a helpful assistant that interprets voice commands and returns concise actions or conversational replies." },
        { role: "user", content: text }
      ],
      max_tokens: 400
    };

    const headers = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`
    };

    const resp = await axios.post(endpoint, payload, { headers, timeout: 30000 });

    // Try multiple fallback shapes depending on Groq's response format
    const data = resp.data;
    // typical expected shape: { choices: [{ message: { content: "..." } }] }
    if (data?.choices && Array.isArray(data.choices) && data.choices[0]?.message?.content) {
      return String(data.choices[0].message.content).trim();
    }

    // fallback: check data.choices[0].text
    if (data?.choices && data.choices[0]?.text) {
      return String(data.choices[0].text).trim();
    }

    // or the whole response
    return JSON.stringify(data).slice(0, 1000);
  } catch (err) {
    console.error("Groq API error:", err?.response?.data || err.message || err);
    return "Sorry — Groq API error occurred while generating a reply.";
  }
};

export default { generateReply };
