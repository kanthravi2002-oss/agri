const { GoogleGenerativeAI } = require('@google/generative-ai');

console.log("\n🌾 GEMINI AI WITH MULTI-MODEL FALLBACK ACTIVE (SDK) 🌾\n");

exports.chatWithAI = async (req, res) => {
    const { message } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    console.log("AI Assistant: Received message:", message);

    if (!message) return res.status(400).json({ error: "Message is required" });
    if (!apiKey) return res.status(500).json({ error: "API Key missing" });

    try {
        const systemPrompt = "You are AgriBot, an advanced agriculture assistant for AgriSales. Always provide detailed, structured answers. Use markdown headings (##) to organize your response into clear sections, and describe each point briefly but thoroughly. Never respond in just 3-4 short lines if the topic allows for more detail.";
        const genAI = new GoogleGenerativeAI(apiKey);

        // Models to try in order of preference
        const models = [
            'gemini-2.0-flash',
            'gemini-2.0-flash-lite',
            'gemini-2.5-flash'
        ];

        let botResponse = null;
        let successModel = null;
        let lastError = null;
        let wasRateLimited = false;

        for (const modelName of models) {
            console.log(`AI Assistant: Trying model ${modelName}...`);
            try {
                const model = genAI.getGenerativeModel({
                    model: modelName,
                    systemInstruction: systemPrompt
                });

                const result = await model.generateContent(message);
                const response = await result.response;
                botResponse = response.text();

                if (botResponse) {
                    successModel = modelName;
                    break;
                }
            } catch (err) {
                console.error(`Error with ${modelName}:`, err.message);
                lastError = err;

                // If the error message implies rate limits specifically
                if (err.message.includes('429') || err.message.includes('Resource has been exhausted') || err.message.includes('quota')) {
                    wasRateLimited = true;
                }
            }
        }

        if (botResponse) {
            console.log(`AI Assistant: Success with ${successModel}`);
            return res.json({ response: botResponse });
        }

        if (wasRateLimited) {
            return res.status(429).json({
                error: "Rate limit reached. Please wait 30 seconds and try again! ⏳"
            });
        }

        return res.status(500).json({
            error: "The AI is currently busy. Please try again in a moment.",
            details: lastError?.message || "All models failed"
        });

    } catch (error) {
        console.error("Gemini Controller Error:", error);
        res.status(500).json({ error: "Failed to connect to the AI service." });
    }
};
