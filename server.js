import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

const app = express();

// ✅ Enable CORS for your frontend
app.use(
  cors({
    origin: ["https://automate-flame.vercel.app"], // allow only your Vercel site
    methods: ["GET", "POST"],
    credentials: true,
  })
);

// ✅ Force HTTPS redirect (important on Render)
app.use((req, res, next) => {
  if (req.headers["x-forwarded-proto"] !== "https" && process.env.NODE_ENV === "production") {
    return res.redirect("https://" + req.headers.host + req.url);
  }
  next();
});

app.use(express.json());

// Health check
app.get("/", (req, res) => res.send("Voice Assistant Backend (Groq) running."));

// Routes
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
