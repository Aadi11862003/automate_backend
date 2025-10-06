// controllers/aiController.js
import open from "open";
import { sendEmail } from "../utils/emailHelper.js";
import groqClient from "../utils/groqClient.js";

export const processCommand = async (req, res) => {
  try {
    const { command } = req.body;

    if (!command || typeof command !== "string") {
      return res.status(400).json({ reply: "No command provided." });
    }

    console.log("🧠 Received command:", command);

    const normalized = command.toLowerCase();

    // --- 1) Play song on YouTube (Simple URL Search) ---
    if (normalized.startsWith("play ")) {
      const song = command.slice(5).trim();
      if (!song) return res.json({ reply: "Please tell me the song name." });

      const query = encodeURIComponent(song);
      await open(`https://www.youtube.com/results?search_query=${query}`);
      return res.json({ reply: `Opening YouTube search for "${song}".` });
    }

    // --- 2) Rule-based commands first (fast local actions) ---

    // Open web apps
    if (normalized.includes("open youtube")) {
      await open("https://www.youtube.com");
      return res.json({ reply: "Opening YouTube." });
    }

    if (normalized.includes("open whatsapp") || normalized.includes("open whatsapp web")) {
      await open("https://web.whatsapp.com");
      return res.json({ reply: "Opening WhatsApp Web." });
    }

    if (normalized.includes("open gmail") || normalized.includes("open mail")) {
      await open("https://mail.google.com");
      return res.json({ reply: "Opening Gmail." });
    }

    if (normalized.includes("open spotify")) {
      await open("https://open.spotify.com");
      return res.json({ reply: "Opening Spotify." });
    }

    // System actions (be cautious)
    if (normalized.includes("shutdown computer") || normalized.includes("shutdown pc")) {
      // NOTE: commented out for safety — uncomment if you want this behavior
      // const { exec } = await import("child_process");
      // exec("shutdown /s /t 5");
      return res.json({ reply: "Shutdown command received (disabled by default)." });
    }

    // Email send shortcut: "send email to aditya subject hello body how are you"
    if (normalized.startsWith("send email")) {
      const toMatch = command.match(/to\s+([^\s]+)/i);
      const subjectMatch = command.match(/subject\s+(.+?)\s+(?:body|$)/i);
      const bodyMatch = command.match(/body\s+(.+)/i);

      const to = toMatch ? toMatch[1] : null;
      const subject = subjectMatch ? subjectMatch[1] : "No Subject";
      const body = bodyMatch ? bodyMatch[1] : "Hello from your voice assistant.";

      if (!to) {
        return res.json({ reply: "Please specify a recipient email address (say 'to' followed by the email)." });
      }

      await sendEmail(to, subject, body);
      return res.json({ reply: `Email sent to ${to}.` });
    }

    // --- 3) If no rule matched → use Groq AI to interpret/reply ---
    const aiReply = await groqClient.generateReply(command);

    return res.json({ reply: aiReply });

  } catch (err) {
    console.error("Error processing command:", err);
    return res.status(500).json({ reply: "There was an error processing the command." });
  }
};
