const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "voice",
    aliases: ["tts", "say", "speak"],
    version: "1.0",
    author: "𝐒𝐈𝐘𝐀𝐌 𝐇𝐀𝐒𝐀𝐍",
    countDown: 5,
    role: 0,
    description: {
      bn: "টেক্সট থেকে ভয়েস তৈরি করুন",
      en: "Convert text to voice message"
    },
    category: "media",
    guide: {
      bn: "{pn} <টেক্সট> অথবা কোনো মেসেজে রিপ্লাই দিয়ে {pn} লিখুন",
      en: "{pn} <text> or reply to a message with {pn}"
    }
  },

  onStart: async function ({ api, event, args, message }) {
    const apiKey = "sk_car_LcL9iv2LyJG7U86zyPUd9H";
    let text = args.join(" ");

    if (!text && event.messageReply && event.messageReply.body) {
      text = event.messageReply.body;
    }

    if (!text) {
      return message.reply("⚠️ ভয়েসে রূপান্তর করার জন্য কিছু লিখুন অথবা কোনো মেসেজে রিপ্লাই দিন।");
    }

    const cacheDir = path.join(__dirname, "cache");
    await fs.ensureDir(cacheDir);
    const filePath = path.join(cacheDir, `tts_${Date.now()}.mp3`);

    try {
      const response = await axios({
        method: "POST",
        url: "https://api.cartesia.ai/tts/bytes",
        headers: {
          "X-API-Key": apiKey,
          "Cartesia-Version": "2024-06-10",
          "Content-Type": "application/json"
        },
        data: {
          model_id: "sonic-multilingual",
          transcript: text,
          voice: {
            mode: "id",
            id: "a0e99841-438c-4a64-b679-ae501e7d6091"
          },
          output_format: {
            container: "mp3",
            bit_rate: 128000,
            sample_rate: 44100
          }
        },
        responseType: "arraybuffer"
      });

      await fs.writeFile(filePath, Buffer.from(response.data));

      await message.reply({
        attachment: fs.createReadStream(filePath)
      }, () => {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      });
    } catch (error) {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      const errMsg = error.response?.data
        ? Buffer.from(error.response.data).toString("utf8")
        : error.message;
      return message.reply(`❌ ভয়েস তৈরি করতে সমস্যা হয়েছে:\n${errMsg}`);
    }
  }
};
