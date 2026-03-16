module.exports = {
    name: 'resetlink',
    async execute(client, message, args) {
        try {
            const chat = await message.getChat();

            // 1. Check wach hna f Group
            if (!chat.isGroup) {
                return message.reply('❌ Had l-command dial lgrps !');
            }

            // 2. Check Permissions (Bot khassu i-koun Admin)
            const botId = client.info.wid._serialized;
            const participants = chat.participants;
            const bot = participants.find(p => p.id._serialized === botId);

            if (!bot || !bot.isAdmin) {
                return message.reply('❌ 3ti lbot Admin bach i-9der ireset link.');
            }

            // 3. Check wach s-sayed li sift l-amr hwa l-Owner (nta) wla Admin
            const authorId = message.author || message.from;
            const user = participants.find(p => p.id._serialized === authorId);
            const isMe = message.fromMe;

            if (!isMe && (!user || !user.isAdmin)) {
                return message.reply('❌ Ghir lAdmins li i9dru ibeddlo link dyal lgroup.');
            }

            // 4. Action: Revoke & Get New Link
            await chat.revokeInvite(); // Had s-satar kiy-m7i l-link l-qdim
            const newLink = await chat.getInviteCode(); // Kiy-jbed l-code jdid

            await client.sendMessage(chat.id._serialized, `🔄 *link dyal lgroup tbeddel!* \n\n🔗 *L-link l-jdid:* \nhttps://chat.whatsapp.com/${newLink}`);

            // Msa7 l-amr dyalk bach may-bqach m-mkhser l-view
            try { await message.delete(true); } catch (e) {}

        } catch (error) {
            console.error('🔴 Error f ResetLink:', error);
            await message.reply('🔴 Tra mouchkil mli knt knbeddel llink. T2kd blli lbot Admin.');
        }
    }
};