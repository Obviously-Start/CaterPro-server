import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { getDB } from "../config/db.js";

const router = Router();

router.post("/chat", authenticate, async (req, res, next) => {
  try {
    const message = String(req.body?.message || "").trim().slice(0, 1000);
    if (!message) return res.status(400).json({ success: false, message: "Message is required." });

    const packages = await getDB()
      .collection("packages")
      .find({ isActive: true }, { projection: { _id: 0, name: 1, description: 1, pricePerPerson: 1, minGuests: 1, maxGuests: 1, "menuItems.name": 1 } })
      .limit(50)
      .toArray();

    const system = `You are CaterPro Assistant. Recommend only from this package data and never invent prices or availability: ${JSON.stringify(packages)}
Total = pricePerPerson x guests. Booking flow: the customer requests, the manager accepts or rejects, and full payment is made only after the event is completed.`;

    const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: message }] }],
      }),
    });
    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
    if (!response.ok || !reply) {
      return res.status(502).json({ success: false, message: "The assistant is unavailable right now." });
    }
    res.json({ success: true, reply });
  } catch (error) {
    next(error);
  }
});

export default router;