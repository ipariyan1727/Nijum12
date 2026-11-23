const ADMIN_ID = "100002713940044";

module.exports = {
  config: {
    name: "adminMention",
    version: "1.0.0",
    author: "Ariyan",
    description: "Admin Mention Auto Reply",
    category: "events"
  },

  onStart: async function ({ api, event }) {
    try {
      if (!event.mentions) return;

      const mentionedIDs = Object.keys(event.mentions);

      if (!mentionedIDs.includes(100002713940044)) return;

      const reply =
        "বস আরিয়ান কে Mention দিলে চুম্মাইয়া ঠোঁটের কালার চেঞ্জ কইরা, লামু__//💋😾😾🔨";

      return api.sendMessage(reply, event.threadID);

    } catch (error) {
      console.log(
        "[ADMIN MENTION ERROR]:",
        error.message
      );
    }
  }
};
