const yts = require('yt-search');
const youtubedl = require('yt-dlp-exec');
const { MessageMedia } = require('whatsapp-web.js');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

module.exports = {
    name: 'play',
    async execute(client, msg, args) {
        if (!args.length) return msg.reply('❌ Kteb smiyat loghnia!');

        // 🟢 1. HAD L-LOGIC HWA LI GHADI I-FIXI L-PRIVÉ:
        const chatID = msg.fromMe ? msg.to : msg.from;

        try {
            const query = args.join(' ');
            const search = await yts(query);
            const video = search.videos[0];
            if (!video) return msg.reply('❌ Malqitch had loghnia.');

            await msg.reply(`⏳ Kan-qadd lvocal dyal:\n *${video.title}*`);

            const timestamp = Date.now();
            const tempMP3 = path.join(__dirname, `../temp_${timestamp}.mp3`);
            const tempOGG = path.join(__dirname, `../temp_${timestamp}.ogg`);

            // 2. Download MP3
            await youtubedl(video.url, {
                extractAudio: true,
                audioFormat: 'mp3',
                output: tempMP3,
                noCheckCertificates: true,
                ffmpegLocation: 'C:/ffmpeg/bin/ffmpeg.exe'
            });

            // 3. Convert to OGG
            const ffmpegCmd = `"C:/ffmpeg/bin/ffmpeg.exe" -i "${tempMP3}" -c:a libopus -ac 1 -ar 48000 -b:a 32k "${tempOGG}"`;

            exec(ffmpegCmd, async (error) => {
                if (error) {
                    console.error('🔴 FFmpeg Error:', error);
                    if (fs.existsSync(tempMP3)) fs.unlinkSync(tempMP3);
                    return msg.reply('❌ Error f l-vocal conversion.');
                }

                try {
                    if (fs.existsSync(tempOGG)) {
                        const media = MessageMedia.fromFilePath(tempOGG);
                        
                        // 🟢 Sift l-message l chatID s7i7
                        await client.sendMessage(chatID, media, {
                            sendAudioAsVoice: true,
                            quotedMessageId: msg.id._serialized
                        });
                        console.log(`✅ Success: Vocal sent to ${chatID}`);
                    }
                } catch (sendError) {
                    console.error('🔴 Error sending:', sendError.message);
                } finally {
                    // Cleanup
                    if (fs.existsSync(tempMP3)) fs.unlinkSync(tempMP3);
                    if (fs.existsSync(tempOGG)) fs.unlinkSync(tempOGG);
                }
            });

        } catch (err) {
            console.error('🔴 Global Error:', err.message);
            msg.reply('❌ Mouchkil f telechargement.');
        }
    }
};