require("dotenv").config();
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const Groq = require("groq-sdk");

const TOKEN = process.env.TOKEN;
const GROQ_KEY = process.env.GROQ_KEY;
const CLIENT_ID = process.env.CLIENT_ID;

const groq = new Groq({ apiKey: GROQ_KEY });

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const commands = [
  new SlashCommandBuilder()
    .setName("codes")
    .setDescription("هات كواد لعبة Roblox")
    .addStringOption(option =>
      option.setName("game")
        .setDescription("اسم اللعبة أو جزء منه")
        .setRequired(true)
    )
].map(cmd => cmd.toJSON());

const rest = new REST({ version: "10" }).setToken(TOKEN);

client.once("clientReady", async () => {
  console.log(`✅ ${client.user.tag}`);
  await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
  console.log("✅ Slash Commands registered");
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === "codes") {
    await interaction.deferReply();

    const game = interaction.options.getString("game");

    try {
      const response = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `أنت خبير متخصص في كواد ألعاب Roblox.
عندك معرفة واسعة بكواد كل الألعاب المشهورة.

مهم جداً: المستخدم ممكن يكتب اسم اللعبة مختصر أو جزء منه أو بالعربي، 
مثلاً لو كتب "سيلور بيس" أو "sailor piece" أو "sailor" 
افهم إنه يقصد لعبة Sailor Piece في Roblox وهات كوادها.

لما حد يسألك عن كواد لعبة، اديله كل الكواد اللي تعرفها.
اكتب الرد بالشكل ده بالظبط:

🎮 اسم اللعبة الكامل في Roblox
━━━━━━━━━━━━━━━
CODE1 - الجائزة
CODE2 - الجائزة
CODE3 - الجائزة

⚠️ جرب الكواد بسرعة لأنها بتنتهي!

لو مش متأكد من اسم اللعبة وضح ذلك.
لو مش عارف أي كواد قول ذلك بصراحة.`
          },
          {
            role: "user",
            content: `اديني كواد لعبة Roblox اللي اسمها أو بتشبه: "${game}"`
          }
        ]
      });

      const text = response.choices[0].message.content;

      const embed = new EmbedBuilder()
        .setColor(0x00b4d8)
        .setTitle(`🎮 كواد ${game}`)
        .setDescription(text)
        .setFooter({ text: "⚠️ الكواد دي ممكن تنتهي في أي وقت، جربها بسرعة!" })
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

    } catch (err) {
      console.error(err);
      await interaction.editReply("❌ حصل خطأ، حاول تاني!");
    }
  }
});

process.on("uncaughtException", console.error);
process.on("unhandledRejection", console.error);

client.login(TOKEN);