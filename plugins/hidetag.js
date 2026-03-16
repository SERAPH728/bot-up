module.exports = {
    name: 'hidetag',
    async execute(client, message, args) {
        try {
            const chat = await message.getChat();
            
            // 1. Check wach hna f Group
            if (!chat.isGroup) {
                return message.reply('❌ groups only!');
            }

            // 2. Jbed l-Members kamlin bach n-taguiwhom
            const participants = chat.participants;
            const mentions = participants.map(p => p.id._serialized);

            // 3. Logic dyal l-Message
            let textToSift = "";

            // A. Ila derti Reply l-chi message
            if (message.hasQuotedMsg) {
                const quotedMsg = await message.getQuotedMessage();
                
                // Ila ktabti chi ktaba 7da .hidetag
                textToSift = args.join(' ') || quotedMsg.body || "📢 Notification!";

                if (quotedMsg.hasMedia) {
                    const media = await quotedMsg.downloadMedia();
                    await client.sendMessage(chat.id._serialized, media, {
                        caption: textToSift,
                        mentions: mentions
                    });
                } else {
                    await client.sendMessage(chat.id._serialized, textToSift, {
                        mentions: mentions
                    });
                }
            } 
            // B. Ila ktabti direct: .hidetag السلام
            else {
                textToSift = args.join(' ');
                if (!textToSift) return message.reply('⚠️ Kteb chi klam 7da lcommand (Ex: .hidetag Salam).');

                await client.sendMessage(chat.id._serialized, textToSift, {
                    mentions: mentions
                });
            }

            // 4. Msa7 l-msg dyal l-amr (Optionnel)
            try {
                await message.delete(true);
            } catch (e) {
                // Ila l-bot machi admin, ma-ghadi-ch i-9der i-msa7 message dyal bnadm akhor
            }

        } catch (error) {
            console.error('🔴 Error f Hidetag:', error.message);
        }
    }
};