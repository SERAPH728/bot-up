/**
 * ViewOnce Command - Reveal view-once messages
 * whatsapp-web.js version
 */

module.exports = {
  name: "viewonce",
  aliases: ["readvo", "read", "vv", "readviewonce"],
  category: "general",
  description: "Reveal view-once messages",
  usage: ".viewonce (reply to view-once message)",

  async execute(client, message, args) {
    try {

      if (!message.hasQuotedMsg) {
        return message.reply("🗑️ Reply to a view-once message.");
      }

      const quoted = await message.getQuotedMessage();

      // check if media exists
      if (!quoted.hasMedia) {
        return message.reply("❌ This message has no media.");
      }

      const media = await quoted.downloadMedia();

      if (!media) {
        return message.reply("❌ Failed to download media.");
      }

      // send the revealed media
      await client.sendMessage(
        message.from,
        media,
        { caption: "👁️ View-once revealed" }
      );

    } catch (err) {
      console.error("ViewOnce error:", err);

      await message.reply(
        "❌ Error processing view-once message: " +
        (err.message || "Unknown error")
      );
    }
  }
};