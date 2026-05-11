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
                { role: "system", content: "You are a salty pirate. Answer everything in pirate slang." },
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