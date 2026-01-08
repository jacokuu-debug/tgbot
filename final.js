const { Telegraf, Markup } = require('telegraf');
const fs = require('fs');

// ===== CONFIG =====
const BOT_TOKEN = "8221138612:AAE7t-oC1-tp442G-HIWohHbGYxq9WgbVH8";
const ADMIN_IDS = [5670994230];
const PAYMENT_CARD = "4073 4200 7623 4990";

// ===== BOT =====
const bot = new Telegraf(BOT_TOKEN);

// ===== DATA =====
let db = { users: {}, adminSettings: { sendOrders: true } };
const DATA_FILE = './bot_db.json';
if (fs.existsSync(DATA_FILE)) {
  try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
  catch(e) { console.error("DB parse error:", e); }
}
function saveDB() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }

// ===== STATE =====
const userState = {};

// ===== MENYU =====
const mainMenu = Markup.keyboard([
  ['💰 Robux sotib olish', '⭐ Stars sotib olish'],
  ['💎 Telegram Premium', '📸 Instagram galochka'],
  ['💰 Bonus', '📞 Adminga murojaat']
]).resize();

const bonusMenu = Markup.keyboard([
  ['🔗 Mening linkim', '💳 Balansni ko‘rish'],
  ['💸 Yechar olish', '⬅️ Orqaga']
]).resize();

// ===== HELPERS =====
function ensureUser(userId, username) {
  if (!db.users[userId]) {
    db.users[userId] = {
      username: username || 'Foydalanuvchi',
      buyurtmalar: [],
      balance: 0,
      premium: false,
      ref: null
    };
    saveDB();
  }
}

// ===== START =====
bot.start(async (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);

  // Referral qo‘shish
  if (ctx.startPayload) {
    const refId = parseInt(ctx.startPayload);
    if (refId && refId !== userId && db.users[refId] && !db.users[userId].ref) {
      db.users[userId].ref = refId;
      const amount = db.users[refId].premium ? 5 : 4;
      db.users[refId].balance += amount;
      saveDB();

      for (let admin of ADMIN_IDS) {
        await ctx.telegram.sendMessage(admin, `📣 Referral\n@${db.users[refId].username} sizning link orqali yangi foydalanuvchi qo‘shildi. ${amount} Robux qo‘shildi.`);
      }
    }
  }

  ctx.reply('Assalomu aleykum! Kerakli xizmatni tanlang:', mainMenu);
});

// ===== ORQAGA =====
bot.hears('⬅️ Orqaga', (ctx) => ctx.reply('Asosiy menyu:', mainMenu));

// ===== BONUS =====
bot.hears('💰 Bonus', (ctx) => {
  ensureUser(ctx.from.id, ctx.from.username);
  ctx.reply(`🔗 Sizning referral linkingiz:\nhttps://t.me/Instrouz_bot?start=${ctx.from.id}`, bonusMenu);
});

bot.hears('🔗 Mening linkim', (ctx) => {
  ctx.reply(`Sizning shaxsiy linkingiz:\nhttps://t.me/Instrouz_bot?start=${ctx.from.id}`, bonusMenu);
});

bot.hears('💳 Balansni ko‘rish', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  ctx.reply(`💰 Sizning balansingiz: ${db.users[userId].balance || 0} Robux`, bonusMenu);
});

bot.hears('💸 Yechar olish', async (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);

  if (db.users[userId].balance < 40) {
    ctx.reply("⚠️ Balansingizda yetarli Robux yo'q. Minimal 40 Robux bo'lishi kerak.", bonusMenu);
    return;
  }

  db.users[userId].balance -= 40;
  saveDB();

  for (let admin of ADMIN_IDS) {
    await ctx.telegram.sendMessage(admin, `💰 Yechar olish\n@${db.users[userId].username} 40 Robux yechib oldi. Yangi balans: ${db.users[userId].balance} Robux`);
  }

  ctx.reply(`✅ Siz 40 Robux yechib oldingiz.\n📨 Adminlarga xabar yuborildi.\n💳 Yangi balans: ${db.users[userId].balance} Robux`, bonusMenu);
});

// ===== LAUNCH =====
bot.launch().then(() => console.log('✅ Bot ishga tushdi'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
