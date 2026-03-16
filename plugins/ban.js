module.exports = {
    name: 'ban',
    async execute(client, message, args) {
        try {
            // 1. Get Chat s7i7
            let chat = await message.getChat();
            
            if (!chat.isGroup) {
                return message.reply('❌ Had lcommand dial lgroups!');
            }

            // 2. REFRESH: Jbed l-chat mn jdid bach l-participants i-konu Up-to-date
            chat = await client.getChatById(chat.id._serialized);
            
            const authorId = message.author || message.from;
            const botId = client.info.wid._serialized;

            // 3. Check wach nta hwa l-bot (Self-bot)
            const isMe = message.fromMe || authorId === botId;

            // 4. Check Admins
            const participants = chat.participants;
            const sender = participants.find(p => p.id._serialized === authorId);
            const bot = participants.find(p => p.id._serialized === botId);

            // Logic dial l-Check
            if (!isMe && (!sender || !sender.isAdmin)) {
                return message.reply('❌ Add drori!');
            }

            if (!bot || !bot.isAdmin) {
                return message.reply('❌Add drori.');
            }

            if (args[0] !== '@all') {
                return message.reply('⚠️ Kteb: `.ban @all` bach tkhwi lgroup kaml.');
            }

            await message.reply('🚀hawa aymchi db (wa7ed b wa7ed)...');

            // 5. L-Logic d l-Ban
            for (let participant of participants) {
                const userId = participant.id._serialized;

                // Mat-7eyyedch rasek (nta hwa l-bot/admin)
                if (userId !== botId) {
                    try {
                        // Khlli ghir l-admins (Optionnel: ila bghiti t-7eyed 7ta l-admins, 7iyed had l-IF)
                        if (!participant.isAdmin) {
                            await chat.removeParticipants([userId]);
                            // Delay 1.5 sec bach may-t-banich l-bot mn WhatsApp
                            await new Promise(resolve => setTimeout(resolve, 1500)); 
                        }
                    } catch (e) {
                        console.log(`❌ Error removing ${userId}:`, e.message);
                    }
                }
            }

            await client.sendMessage(message.from, '✅ he9 mcha (Members only).');

        } catch (error) {
            console.error('🔴 Error f BanAll Logic:', error);
            await message.reply('🔴 Tra mouchkil f lbot mli bgha ikhrj 3la bnadm.');
        }
    }
};