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

const robuxMenu = Markup.keyboard([
  ["40 Robux","80 Robux","160 Robux","200 Robux"],
  ["240 Robux","360 Robux","400 Robux","500 Robux"],
  ["740 Robux","1000 Robux"],
  ["⬅️ Orqaga"]
]).resize();

const starsMenu = Markup.keyboard([
  ["50 Stars","100 Stars","150 Stars","200 Stars"],
  ["500 Stars","1000 Stars"],
  ["⬅️ Orqaga"]
]).resize();

const bonusMenu = Markup.keyboard([
  ['🔗 Mening linkim', '💳 Balansni ko‘rish'],
  ['💸 Yechar olish', '⬅️ Orqaga']
]).resize();

const adminMenu = Markup.keyboard([
  ['🟢 Buyurtmalar ON', '🔴 Buyurtmalar OFF'],
  ['📊 Statistika']
]).resize();

// ===== OPTIONS =====
const robuxOptions = {
  "40 Robux": 8000,
  "80 Robux": 16000,
  "160 Robux": 33000,
  "200 Robux": 36000,
  "240 Robux": 42000,
  "360 Robux": 55000,
  "400 Robux": 59000,
  "500 Robux": 80000,
  "740 Robux": 110000,
  "1000 Robux": 165000
};

const starsOptions = {
  "50 Stars": 13000,
  "100 Stars": 24000,
  "150 Stars": 36000,
  "200 Stars": 48000,
  "500 Stars": 115000,
  "1000 Stars": 215000
};

// ===== HELPERS =====
function ensureUser(userId, username) {
  if (!db.users[userId]) {
    db.users[userId] = {
      username: username || 'Foydalanuvchi',
      buyurtmalar: [],
      balance: 0,
      stars: 0,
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

// ===== ADMINGA MUROJAAT =====
bot.hears('📞 Adminga murojaat', (ctx) => {
  ctx.reply('Admin bilan bog‘lanish uchun: @crpytouzb\n\nIltimos xabar yuborishdan oldin o‘zingizni tanishtiring.');
});

// ===== ROBUX =====
bot.hears('💰 Robux sotib olish', (ctx) => ctx.reply('Robux miqdorini tanlang:', robuxMenu));
bot.hears(Object.keys(robuxOptions), (ctx) => {
  const userId = ctx.from.id;
  const product = ctx.message.text;
  const price = robuxOptions[product];
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Robux", product, price };
  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price} UZS\n\nIltimos Roblox username va parolingizni kiriting:`);
});

// ===== STARS =====
bot.hears('⭐ Stars sotib olish', (ctx) => ctx.reply('Stars miqdorini tanlang:', starsMenu));
bot.hears(Object.keys(starsOptions), (ctx) => {
  const userId = ctx.from.id;
  const product = ctx.message.text;
  const price = starsOptions[product];
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Stars", product, price };
  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price} UZS\n\nIltimos Roblox username va parolingizni kiriting:`);

  if (db.adminSettings.sendOrders) {
    for (let admin of ADMIN_IDS) {
      ctx.telegram.sendMessage(admin, `🛒 YANGI BUYURTMA\n📦 ${product}\n💳 Narxi: ${price} UZS\n👤 @${ctx.from.username}\n🆔 ID: ${ctx.from.id}`);
    }
  }
});

// ===== TELEGRAM PREMIUM =====
bot.hears('💎 Telegram Premium', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Premium", product: "Telegram Premium" };
  db.users[userId].premium = true;
  saveDB();
  ctx.reply(`✅ Telegram Premium tanlandi.\n💳 Narxi: 43 000 UZS\n\nTo‘lov uchun karta:\n${PAYMENT_CARD}`);
});

// ===== INSTAGRAM =====
bot.hears('📸 Instagram galochka', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Instagram", product: "Instagram galochka (1 oy)" };
  ctx.reply(`✅ Instagram galochka (1 oy)\n💳 Narxi: 12 000 UZS\n\nIltimos login va parolni kiriting.`);
});

// ===== BONUS =====
bot.hears('💰 Bonus', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  ctx.reply(`🔗 Sizning referral linkingiz:\nhttps://t.me/Instrouz_bot?start=${userId}`, bonusMenu);
});

bot.hears('🔗 Mening linkim', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  ctx.reply(`Sizning shaxsiy linkingiz:\nhttps://t.me/Instrouz_bot?start=${userId}`, bonusMenu);
});

bot.hears('💳 Balansni ko‘rish', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  const robux = db.users[userId].balance || 0;
  const stars = db.users[userId].stars || 0;
  ctx.reply(`💰 Sizning balansingiz:\nRobux: ${robux}\nStars: ${stars}`, bonusMenu);
});

bot.hears('💸 Yechar olish', async (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  const robux = db.users[userId].balance || 0;
  const stars = db.users[userId].stars || 0;
  const total = robux + stars;

  if (total < 40) {
    ctx.reply("⚠️ Balansingizda yetarli mablag' yo'q. Minimal 40 bo'lishi kerak.", bonusMenu);
    return;
  }

  db.users[userId].balance = 0;
  db.users[userId].stars = 0;
  saveDB();

  for (let admin of ADMIN_IDS) {
    await ctx.telegram.sendMessage(admin, `💰 Yechar olish\n@${db.users[userId].username} ${total} Robux/Stars yechib oldi. Yangi balans: 0`);
  }

  ctx.reply(`✅ Siz ${total} Robux/Stars yechib oldingiz.\n📨 Adminlarga xabar yuborildi.\n💳 Yangi balans: 0`, bonusMenu);
});

// ===== ADMIN PANEL =====
bot.command('admin', (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  ctx.reply('Admin panel:', adminMenu);
});

bot.hears('🟢 Buyurtmalar ON', (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  db.adminSettings.sendOrders = true;
  saveDB();
  ctx.reply('✅ Buyurtmalar adminga jonatiladi.', adminMenu);
});

bot.hears('🔴 Buyurtmalar OFF', (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  db.adminSettings.sendOrders = false;
  saveDB();
  ctx.reply('❌ Buyurtmalar adminga yuborilmaydi.', adminMenu);
});

bot.hears('📊 Statistika', (ctx) => {
  if (!ADMIN_IDS.includes(ctx.from.id)) return;
  let totalUsers = Object.keys(db.users).length;
  let totalOrders = 0;
  for (let u in db.users) if (db.users[u].buyurtmalar) totalOrders += db.users[u].buyurtmalar.length;
  ctx.reply(`📊 Statistika\n\nFoydalanuvchilar soni: ${totalUsers}\nBuyurtmalar soni: ${totalOrders}`);
});

// ===== LAUNCH =====
bot.launch().then(() => console.log('✅ Bot ishga tushdi'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
