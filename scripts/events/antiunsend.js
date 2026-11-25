const cache = new Map();

module.exports = {
  config: {
    name: "antiunsend",
    version: "5.0.0",
    author: "ᴍ~ʀ__ʀᴀʏʜᴀɴ ɪꜱʟᴀᴍ ʀᴜʙʟᴇ 👑",
    category: "events",
    description: "কেউ মেসেজ ডিলিট দিলে ধরে ফেলবে - নতুন স্টাইল"
  },

  onStart: async ({ api }) => {
    console.log("[ANTI-UNSEND] নতুন স্টাইলে চালু হইছে ✅");
  },

  onChat: async ({ event, api }) => {
    try {
      // ===== ডিলিট ধরবে =====
      if (event.logMessageType === "log:unSend") {
        const deletedID = event.logMessageData.messageID;
        const deletedMsg = cache.get(deletedID);
        if (!deletedMsg) return;

        const deleterID = event.author;
        let deleterName = "কেউ একজন";
        try {
          const info = await api.getUserInfo(deleterID);
          deleterName = info[deleterID]?.name || "কেউ একজন";
        } catch {}

        const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
        let h = now.getHours();
        let ampm = h >= 12 ? "PM" : "AM";
        let h12 = h % 12 || 12;
        let m = now.getMinutes().toString().padStart(2, "0");
        let s = now.getSeconds().toString().padStart(2, "0");
        const time = `${h12}:${m}:${s} ${ampm}`;
        const date = now.toLocaleDateString("en-GB");

        let typeText = "💬 টেক্সট মেসেজ";
        if (deletedMsg.attachments && deletedMsg.attachments.length > 0) {
          const first = deletedMsg.attachments[0];
          if (first.type === "photo") typeText = "🖼️ ছবি";
          else if (first.type === "video") typeText = "🎥 ভিডিও";
          else if (first.type === "audio") typeText = "🎵 ভয়েস / অডিও";
          else if (first.type === "animated_image") typeText = "🎞️ GIF / স্টিকার";
          else typeText = "📎 ফাইল";
        }

        const caption =
`╔════════════════════╗
   😏 𝐀𝐍𝐓𝐈 - 𝐔𝐍𝐒𝐄𝐍𝐃 😏
╚════════════════════╝

┌─── 🕵️ ধরা খাইছো ───┐
│
│  👤 নাম : ${deleterName}
│  🆔 UID : ${deleterID}
│  📦 টাইপ : ${typeText}
│
└─────────────────────┘

┌─── 💬 ডিলিট করা মেসেজ ───┐
│
│  ${deletedMsg.body || "( শুধু ছবি / ভিডিও / ভয়েস ছিলো )"}
│
└─────────────────────┘

┌─── 🕒 সময় ───┐
│
│  ⏰ ${time}
│  📅 ${date}
│
└─────────────────────┘

✦ ভাবছিলা ডিলিট দিলে বাঁচবা?
✦ আমি থাকতে মেসেজ গায়েব হবে না 😎

┌────────────────────┐
│  ❥ 𝐈𝐏- 𝐀𝐑𝐈𝐘𝐀𝐍 👑
└────────────────────┘`;

        if (deletedMsg.attachments && deletedMsg.attachments.length > 0) {
          const files = [];
          for (const att of deletedMsg.attachments) {
            try {
              const stream = await global.utils.getStreamFromURL(att.url);
              if (stream) files.push(stream);
            } catch {}
          }
          return api.sendMessage({ body: caption, attachment: files }, event.threadID);
        }

        return api.sendMessage(caption, event.threadID);
      }

      // ===== নরমাল মেসেজ সেভ করবে =====
      if (event.type === "message" && (event.body || event.attachments?.length)) {
        cache.set(event.messageID, {
          body: event.body || "",
          attachments: event.attachments || []
        });

        // 1000 এর বেশি হলে পুরনো ডিলিট
        if (cache.size > 1000) {
          const first = cache.keys().next().value;
          cache.delete(first);
        }
      }

    } catch (e) {
      console.log("ANTI-UNSEND ERROR:", e.message);
    }
  }
};
