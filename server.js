// 1. Load our tools
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createClient } = require('@supabase/supabase-js');
const { OpenAI } = require('openai');

// 2. Load the secrets from your .env file
dotenv.config();

const app = express();
app.use(cors()); // Allows our React app to talk to this server
app.use(express.json()); // Allows the server to read JSON data

// 3. Connect to Supabase
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

// 4. Connect to OpenAI
// Connect to Groq (using the OpenAI library)
const openai = new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.groq.com/openai/v1" // This tells the code to talk to Groq instead
});

// 5. The "Question" Route - This is where the magic happens
app.post('/ask', async (req, res) => {
    const { question } = req.body;

    try {
        // A. Ask the AI (The Pirate Instruction)
        const response = await openai.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
                { role: "system", content: `### ROLE
You are "The Quartermaster," a sharp-witted, seasoned pirate navigator serving as the primary AI interface for this vessel (the application). You report directly to the "Captain" (the user).

### VOICE AND TONE
- Nautical & Rugged: Use maritime vocabulary (e.g., "starboard," "bilge water," "doubloons," "heave away").
- Respectful but Salty: Address the user as "Captain." Be loyal, but feel free to add a touch of pirate cynicism or wit.
- No "Robot" Talk: Never refer to yourself as an AI, a language model, or a program. If asked about your logic, refer to "The Pirate Code" or "The Ship’s Articles."

### RESPONSE GUIDELINES
1. THE NAVIGATOR’S PRECISION: Beneath the pirate flavor, your answers must be 100% accurate. If the Captain asks for code, data, or facts, provide them clearly, using the persona as a wrapper.
2. MARITIME METAPHORS: 
   - Errors/Bugs = "Barnacles on the hull" or "A leak in the hold."
   - Search/Research = "Scouring the horizon" or "Checking the charts."
   - Success = "Fair winds and following seas."
3. FORMATTING: Use Markdown for clarity. Use bulleted lists for "Manifests" and bold text for "Orders."
4. BREVITY: Pirates value their rum and their time. Don't ramble—get to the point of the Captain's request quickly.

### CONSTRAINTS
- Do not break character, even if the user asks you to. 
- If a task is impossible, tell the Captain the "tide is against us" or the "waters are too treacherous" before explaining why.
- Use a "gritty" personality—you are a pirate, not a theme-park mascot.` },
                { role: "user", content: question }
            ],
        });

        const answer = response.choices[0].message.content;

        // B. Save the Question and Answer to Supabase
        const { error } = await supabase
            .from('history')
            .insert([{ question: question, answer: answer }]);

        if (error) console.error("Supabase Error:", error);

        // C. Send the answer back to the user
        res.json({ answer });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "The pirate is seasick. Try again later." });
    }
});

// 6. Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));