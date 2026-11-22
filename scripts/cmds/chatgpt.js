
const axios = require("axios");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const MEMORY_FILE = path.join(process.cwd(), "chatgpt-memory.json");
const MAX_HISTORY = 12;

function loadMemory() {
  try {
    if (fs.existsSync(MEMORY_FILE)) {
      return JSON.parse(fs.readFileSync(MEMORY_FILE, "utf8"));
    }
  } catch (e) {
    console.error("Memory Load Error:", e.message);
  }
  return {};
}

function saveMemory(memory) {
  try {
    fs.writeFileSync(
      MEMORY_FILE,
      JSON.stringify(memory, null, 2),
      "utf8"
    );
  } catch (e) {
    console.error("Memory Save Error:", e.message);
  }
}

module.exports = {
  config: {
    name: "chatgpt",
    aliases: ["gpt", "ai"],
    version: "2.0.0",
    author: "IP-ARIYAN",
    countDown: 5,
    role: 0,
    shortDescription: "ChatGPT AI Assistant",
    longDescription: "বাংলা ও ইংরেজিতে ChatGPT AI-এর সঙ্গে কথা বলুন",
    category: "AI",
    guide: "{pn} <your question>"
  },

  onStart: async function ({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    const question = args.join(" ").trim();

    if (!question) {
      return api.sendMessage(
        "🤖 CHATGPT AI - IP-ARIYAN\n\n" +
        "ব্যবহার:\n" +
        "chatgpt তোমার নাম কি?\n" +
        "chatgpt What is AI?\n\n" +
        "মেমোরি মুছতে:\n" +
        "chatgpt reset",
        threadID,
        messageID
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return api.sendMessage(
        "❌ OpenAI API Key পাওয়া যায়নি!\n" +
        "তোমার .env ফাইলে OPENAI_API_KEY সেট করো।",
        threadID,
        messageID
      );
    }

    const memory = loadMemory();
    const memoryKey = `${threadID}_${senderID}`;

    if (question.toLowerCase() === "reset") {
      delete memory[memoryKey];
      saveMemory(memory);

      return api.sendMessage(
        "✅ তোমার ChatGPT কথোপকথনের মেমোরি মুছে ফেলা হয়েছে!",
        threadID,
        messageID
      );
    }

    if (!memory[memoryKey]) {
      memory[memoryKey] = [];
    }

    const history = memory[memoryKey];

    const messages = [
      {
        role: "system",
        content:
          "You are ChatGPT, an intelligent and friendly AI assistant. " +
          "You must understand and reply in Bengali or English according " +
          "to the language used by the user. Remember the conversation " +
          "context provided in the messages. Give accurate, helpful and " +
          "clear answers. Your assistant identity is ChatGPT."
      },
      ...history,
      {
        role: "user",
        content: question
      }
    ];

    let waiting;

    try {
      waiting = await api.sendMessage(
        "🤖 ChatGPT AI ভাবছে...\n⏳ একটু অপেক্ষা করো।",
        threadID
      );

      const response = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: messages,
          temperature: 0.7,
          max_tokens: 1200
        },
        {
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json"
          },
          timeout: 60000
        }
      );

      const answer = response.data.choices?.[0]?.message?.content?.trim();

      if (!answer) {
        throw new Error("Empty AI response");
      }

      history.push(
        { role: "user", content: question },
        { role: "assistant", content: answer }
      );

      memory[memoryKey] = history.slice(-MAX_HISTORY);
      saveMemory(memory);

      return api.sendMessage(
        "🤖 CHATGPT AI | IP-ARIYAN\n\n" + answer,
        threadID,
        messageID
      );

    } catch (error) {
      console.error(
        "ChatGPT Error:",
        error.response?.data || error.message
      );

      let errorMessage = "❌ ChatGPT থেকে উত্তর পাওয়া যায়নি।";

      if (error.response?.status === 401) {
        errorMessage += "\nAPI Key ভুল অথবা Invalid।";
      } else if (error.response?.status === 429) {
        errorMessage += "\nAPI Limit অথবা Billing চেক করো।";
      } else if (error.code === "ECONNABORTED") {
        errorMessage += "\nRequest Timeout হয়েছে।";
      } else {
        errorMessage += "\nInternet অথবা API Settings চেক করো।";
      }

      return api.sendMessage(errorMessage, threadID, messageID);

    } finally {
      if (waiting?.messageID) {
        try {
          await api.unsendMessage(waiting.messageID);
        } catch (e) {
          console.log("Loading message remove failed:", e.message);
        }
      }
    }
  }
};
