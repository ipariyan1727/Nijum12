
const axios = require("axios");
const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "groupCallCard",
    version: "2.0.0",
    author: "Ariyan",
    description: "Group Call Notification Card",
    category: "events"
  },

  onStart: async function ({ api, event, threadsData }) {
    let filePath = null;

    try {
      if (!event || !event.threadID) return;

      // Detect call event
      const eventType = String(
        event.type ||
        event.eventType ||
        event.action ||
        event.logMessageType ||
        ""
      ).toLowerCase();

      const callTypes = [
        "call",
        "group_call",
        "groupcall",
        "video_call",
        "audio_call",
        "call_started",
        "call_start",
        "participant_joined_call"
      ];

      const isCallEvent =
        callTypes.some(type => eventType.includes(type)) ||
        event.call === true ||
        event.isCall === true ||
        event.callEvent === true;

      if (!isCallEvent) return;

      const threadID = event.threadID;

      // Get group name
      let groupName = "Messenger Group";

      try {
        const info = await threadsData.get(threadID);
        groupName = info?.threadName || info?.name || groupName;
      } catch (_) {
        try {
          const info = await api.getThreadInfo(threadID);
          groupName = info?.threadName || groupName;
        } catch (_) {}
      }

      // Get caller ID
      const callerID = String(
        event.senderID ||
        event.userID ||
        event.participantID ||
        event.callerID ||
        event.author ||
        event.from ||
        ""
      );

      if (!callerID) return;

      // Get user information
      let userName = "Unknown User";
      let profileURL = null;

      try {
        const users = await api.getUserInfo(callerID);
        const user = users?.[callerID];

        if (user) {
          userName =
            user.name ||
            user.fullName ||
            userName;

          profileURL =
            user.thumbSrc ||
            user.profileUrl ||
            user.image ||
            null;
        }
      } catch (error) {
        console.log("[GROUP CALL] User Error:", error.message);
      }

      // Download profile picture
      let attachment = null;

      if (profileURL) {
        try {
          const cacheDir = path.join(__dirname, "../../cache");
          await fs.ensureDir(cacheDir);

          filePath = path.join(
            cacheDir,
            `call_${callerID}_${Date.now()}.jpg`
          );

          const response = await axios.get(profileURL, {
            responseType: "arraybuffer",
            timeout: 15000,
            maxContentLength: 5 * 1024 * 1024
          });

          await fs.writeFile(filePath, response.data);
          attachment = fs.createReadStream(filePath);

        } catch (error) {
          console.log("[GROUP CALL] Image Error:", error.message);
          attachment = null;
        }
      }

      // Random theme
      const themes = [
        "🟣 Purple Neon",
        "🔵 Ocean Blue",
        "🟢 Emerald Green",
        "🔴 Red Glow",
        "🟠 Orange Fire",
        "💗 Pink Neon",
        "🩵 Cyan Glow",
        "🟡 Golden Light"
      ];

      const theme = themes[
        Math.floor(Math.random() * themes.length)
      ];

      // Bangladesh time
      const now = new Date();

      const time = now.toLocaleTimeString("en-BD", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });

      const date = now.toLocaleDateString("en-GB", {
        timeZone: "Asia/Dhaka",
        day: "2-digit",
        month: "long",
        year: "numeric"
      });

      // Notification card
      const card = `
╭━━━━━━━━━━━━━━━━━━━━╮
       📞 𝐆𝐑𝐎𝐔𝐏 𝐂𝐀𝐋𝐋
╰━━━━━━━━━━━━━━━━━━━━╯

👤 𝐍𝐚𝐦𝐞 : ${userName}

🆔 𝐈𝐃 : ${callerID}

👥 𝐆𝐫𝐨𝐮𝐩 : ${groupName}

🎨 𝐓𝐡𝐞𝐦𝐞 : ${theme}

📅 𝐃𝐚𝐭𝐞 : ${date}

🕐 𝐓𝐢𝐦𝐞 : ${time}

📞 𝐒𝐭𝐚𝐭𝐮𝐬 : 𝐉𝐨𝐢𝐧𝐞𝐝 𝐂𝐚𝐥𝐥

╭━━━━━━━━━━━━━━━━━━━━╮
          🤖 𝐌𝐈𝐌 𝐁𝐎𝐓
╰━━━━━━━━━━━━━━━━━━━━╯
`;

      // Send notification
      if (attachment) {
        await api.sendMessage(
          {
            body: card,
            attachment
          },
          threadID
        );
      } else {
        await api.sendMessage(
          { body: card },
          threadID
        );
      }

    } catch (error) {
      console.log("[GROUP CALL] Main Error:", error);
    } finally {
      // Clean temporary image
      if (filePath) {
        setTimeout(async () => {
          try {
            await fs.remove(filePath);
          } catch (error) {
            console.log("[GROUP CALL] Cache Cleanup:", error.message);
          }
        }, 30000);
      }
    }
  }
};
