const cache = new Map();

module.exports = {
  config: {
    name: "antiunsend",
    version: "2.0.0",
    author: "ARIYAN",
    category: "events"
  },

  // মেসেজ সেভ করে রাখবে
  onChat: async ({ event }) => {
    if (!event.body && !event.attachments?.length) return;
    if (event.logMessageType) return;
    cache.set(event.messageID, {
      senderID: event.senderID,
      body: event.body || "",
      attachments: event.attachments || []
    });
    if (cache.size > 1000) {
      const firstKey = cache.keys().next().value;
      cache.delete(firstKey);
    }
  },

  // ডিলিট দিলেই ব্যাক করবে
  onStart: async ({ event, api, usersData }) => {
    if (event.logMessageType !== "log:unSend") return;
    try {
      const deletedID = event.logMessageData.messageID;
      const deletedMsg = cache.get(deletedID);
      if (!deletedMsg) return;

      const deleterID = event.author;
      let deleterName = "কেউ একজন";
      try { deleterName = await usersData.getName(deleterID) || "কেউ একজন"; } catch {}

      const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" }));
      let h = now.getHours();
      let ampm = h >= 12 ? "PM" : "AM";
      let h12 = h % 12 || 12;
      let m = now.getMinutes().toString().padStart(2, "0");
      const time = `${h12}:${m} ${ampm}`;

      const caption =
`😏 ভাবছস ডিলিট দিলে বাঁচবি? আমি থাকতে তোর msg গায়েব হবে না!
✄------------
👤 ডিলিট দিছে: ${deleterName}
💬 মেসেজ ছিলো: ${deletedMsg.body || "(ছবি / ভিডিও / ভয়েস ছিলো)"}
🕒 ${time}`;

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

    } catch (e) {
      console.log("ANTI-UNSEND ERROR:", e.message);
    }
  }
};
