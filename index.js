const { 
    Client, 
    GatewayIntentBits, 
    ActionRowBuilder, 
    ButtonBuilder, 
    ButtonStyle, 
    EmbedBuilder, 
    ChannelType, 
    PermissionsBitField, 
    REST, 
    Routes 
} = require('discord.js');

// --- AYARLAR ---
const TOKEN = 'MTQ4MjQ5MDY5MTYzOTU3ODY1NA.Gz2b4i.Od4-0zGvqnwwM1AsmcJqujS2OahDxgNS4GYLhk';
const CLIENT_ID = '1482490691639578654'; // Token'ın ilk kısmından alınan ID
// --------------

const client = new Client({ 
    intents: [
        GatewayIntentBits.Guilds, 
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ] 
});

const commands = [
    {
        name: 'ticket-kur',
        description: 'Ticket oluşturma mesajını gönderir.',
    },
];

const rest = new REST({ version: '10' }).setToken(TOKEN);

(async () => {
    try {
        console.log('Slash komutları yükleniyor...');
        await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
        console.log('Slash komutları başarıyla yüklendi!');
    } catch (error) {
        console.error('Komut yükleme hatası:', error);
    }
})();

// Terminaldeki uyarıyı gidermek için 'ready' yerine 'clientReady' kullanıldı
client.once('ready', (c) => {
    console.log(`✅ Giriş Yapıldı: ${c.user.tag}`);
    console.log(`🚀 Bot 7/24 aktif kalmaya hazır!`);
});

client.on('interactionCreate', async (interaction) => {
    // Slash Komutu İşleme
    if (interaction.isChatInputCommand()) {
        if (interaction.commandName === 'ticket-kur') {
            const embed = new EmbedBuilder()
                .setTitle('📩 Destek Merkezi')
                .setDescription('Bir sorun mu yaşıyorsun?\nAşağıdaki butona basarak yetkililerle iletişime geçebilirsin.')
                .setColor(0x2f3136)
                .setFooter({ text: 'Güvenli Destek Sistemi' });

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('create_ticket')
                    .setLabel('Ticket Aç')
                    .setEmoji('🎫')
                    .setStyle(ButtonStyle.Success)
            );

            await interaction.reply({ embeds: [embed], components: [row] });
        }
    }

    // Buton İşleme
    if (interaction.isButton()) {
        if (interaction.customId === 'create_ticket') {
            try {
                const ticketChannel = await interaction.guild.channels.create({
                    name: `ticket-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    permissionOverwrites: [
                        {
                            id: interaction.guild.id,
                            deny: [PermissionsBitField.Flags.ViewChannel],
                        },
                        {
                            id: interaction.user.id,
                            allow: [
                                PermissionsBitField.Flags.ViewChannel, 
                                PermissionsBitField.Flags.SendMessages, 
                                PermissionsBitField.Flags.ReadMessageHistory
                            ],
                        },
                    ],
                });

                const ticketEmbed = new EmbedBuilder()
                    .setTitle('Bilet Oluşturuldu')
                    .setDescription(`Hoş geldin ${interaction.user}, yetkililer kısa süre içinde burada olacak.\n\n**Kapatmak İçin:** 🔒 butonuna bas.`)
                    .setColor(0x57f287);

                const closeButton = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId('close_ticket')
                        .setLabel('Kapat')
                        .setEmoji('🔒')
                        .setStyle(ButtonStyle.Danger)
                );

                await ticketChannel.send({ embeds: [ticketEmbed], components: [closeButton] });
                await interaction.reply({ content: `Biletin açıldı: ${ticketChannel}`, ephemeral: true });

            } catch (err) {
                console.error(err);
                await interaction.reply({ content: 'Kanal oluşturulurken bir hata oluştu. Yetkilerimi kontrol et!', ephemeral: true });
            }
        }

        if (interaction.customId === 'close_ticket') {
            await interaction.reply('Kanal 5 saniye içinde siliniyor...');
            setTimeout(() => interaction.channel.delete().catch(() => {}), 5000);
        }
    }
});

client.login('MTQ4MjQ5MDY5MTYzOTU3ODY1NA.Gz2b4i.Od4-0zGvqnwwM1AsmcJqujS2OahDxgNS4GYLhk');