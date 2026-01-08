const { Telegraf, Markup } = require('telegraf');
const fs = require('fs');

// ===== CONFIG =====
const BOT_TOKEN = "8221138612:AAE7t-oC1-tp442G-HIWohHbGYxq9WgbVH8";
const ADMIN_IDS = [5670994230]; // Ko'p admin qo'shish mumkin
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
const userState = {}; // buyurtmalar holati

// ===== MENYU =====
const mainMenu = Markup.keyboard([
  ['💰 Robux sotib olish', '⭐ Stars sotib olish'],
  ['💎 Telegram Premium', '📸 Instagram galochka'],
  ['📞 Adminga murojaat', '🎁 Bonus']
]).resize();

const robuxOptions = {
  "40 Robux": "8 000 UZS",
  "80 Robux": "16 000 UZS",
  "160 Robux": "33 000 UZS",
  "200 Robux": "36 000 UZS",
  "240 Robux": "42 000 UZS",
  "360 Robux": "55 000 UZS",
  "400 Robux": "59 000 UZS",
  "500 Robux": "80 000 UZS",
  "740 Robux": "110 000 UZS",
  "1000 Robux": "165 000 UZS"
};

const starsOptions = {
  "50 Stars": "13 000 UZS",
  "100 Stars": "24 000 UZS",
  "150 Stars": "36 000 UZS",
  "200 Stars": "48 000 UZS",
  "500 Stars": "115 000 UZS",
  "1000 Stars": "215 000 UZS"
};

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

const adminMenu = Markup.keyboard([
  ['🟢 Buyurtmalar ON', '🔴 Buyurtmalar OFF'],
  ['📊 Statistika']
]).resize();

const bonusMenu = Markup.keyboard([
  ['🔗 Referral link', '💰 Balansni ko‘rish'],
  ['💸 Yechib olish', '⬅️ Orqaga']
]).resize();

// ===== FUNKSIYA FOYDALANUVCHI TEKSHIRISH =====
function ensureUser(userId, username) {
  if (!db.users[userId]) {
    db.users[userId] = {
      username: username || "NoName",
      buyurtmalar: [],
      balance: 0,
      premium: false,
      usedReferral: false,
      ref: null
    };
    saveDB();
  }
}

// ===== START =====
bot.start((ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username || ctx.from.first_name);

  // Referral ishlashi
  if (ctx.startPayload) {
    const refId = parseInt(ctx.startPayload);

    if (refId !== userId && db.users[refId] && !db.users[userId].usedReferral) {
      db.users[refId].balance += db.users[userId].premium ? 5 : 4;
      db.users[userId].usedReferral = true;
      db.users[userId].ref = refId;
      saveDB();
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

  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price}\n\nIltimos Roblox username va parolingizni kiriting:`);
});

// ===== STARS =====
bot.hears('⭐ Stars sotib olish', (ctx) => ctx.reply('Stars miqdorini tanlang:', starsMenu));
bot.hears(Object.keys(starsOptions), (ctx) => {
  const userId = ctx.from.id;
  const product = ctx.message.text;
  const price = starsOptions[product];

  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Stars", product, price };

  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price}\n\nTo‘lov uchun karta:\n${PAYMENT_CARD}`);

  if (db.adminSettings.sendOrders) {
    ADMIN_IDS.forEach(admin => {
      ctx.telegram.sendMessage(admin, `🛒 YANGI BUYURTMA\n📦 ${product}\n💳 Narxi: ${price}\n👤 @${ctx.from.username}\n🆔 ID: ${ctx.from.id}`);
    });
  }
});

// ===== INSTAGRAM =====
bot.hears('📸 Instagram galochka', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Instagram", product: "Instagram galochka (1 oy)" };

  ctx.reply(`✅ Instagram galochka (1 oy)\n💳 Narxi: 12 000 UZS\n\nIltimos login va parolni kiriting.`);
});

// ===== TELEGRAM PREMIUM =====
bot.hears('💎 Telegram Premium', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  userState[userId] = { type: "Premium", product: "Telegram Premium", price: 43000, premium: true };
  db.users[userId].premium = true;
  saveDB();

  ctx.reply(`✅ Telegram Premium tanlandi.\n💳 Narxi: 43 000 UZS (1 oy)\n\nTo‘lov uchun karta:\n${PAYMENT_CARD}`);
});

// ===== BONUS MENU =====
bot.hears('🎁 Bonus', (ctx) => {
  ctx.reply('Bonus menyu:', bonusMenu);
});

// Referral link berish
bot.hears('🔗 Referral link', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  ctx.reply(`Sizning linkingiz: https://t.me/${ctx.botInfo.username}?start=${userId}`);
});

// Balansni ko‘rish
bot.hears('💰 Balansni ko‘rish', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  ctx.reply(`Sizning balansingiz: ${db.users[userId].balance || 0} Robux`);
});

// Yechar olish
bot.hears('💸 Yechar olish', (ctx) => {
  const userId = ctx.from.id;
  ensureUser(userId, ctx.from.username);
  if ((db.users[userId].balance || 0) < 40) {
    ctx.reply("⚠️ Balansingizda yetarli Robux yo'q. Minimal 40 Robux bo'lishi kerak.");
  } else {
    db.users[userId].balance -= 40;
    saveDB();
    ctx.reply("✅ Siz 40 Robux yechib oldingiz. Yangi balans: " + db.users[userId].balance + " Robux");
  }
});

// ===== USER TEXT =====
bot.on('text', (ctx) => {
  const userId = ctx.from.id;
  const order = userState[userId];
  if (!order) return;

  if (order.type === "Robux" || order.type === "Instagram") {
    order.credentials = ctx.message.text;
    ctx.reply("✅ Ma'lumot qabul qilindi. Iltimos endi chekni rasm qilib yuboring.");
  }
});

// ===== PHOTO HANDLER =====
bot.on('photo', async (ctx) => {
  const userId = ctx.from.id;
  const order = userState[userId];
  if (!order) return ctx.reply("⚠️ Avval xizmat tanlang.\n/start buyrug‘ini bosib qaytadan boshlang.", mainMenu);

  ensureUser(userId, ctx.from.username);
  if (!db.users[userId].buyurtmalar) db.users[userId].buyurtmalar = [];

  db.users[userId].buyurtmalar.push(`${order.product} — ${order.credentials || "Ma'lumot yo'q"}`);
  saveDB();

  let caption = `🛒 YANGI BUYURTMA\n\n👤 @${ctx.from.username}\n📦 ${order.product}`;
  if (order.credentials) caption += `\n🔐 Login: ${order.credentials}`;
  caption += `\n🆔 ID: ${userId}`;

  if (db.adminSettings.sendOrders) {
    for (let admin of ADMIN_IDS) {
      await ctx.telegram.sendPhoto(admin, ctx.message.photo[ctx.message.photo.length - 1].file_id, { caption });
    }
  }

  ctx.reply("✅ Rahmat! Chekingiz qabul qilindi.\n📨 Buyurtmangiz adminga jo‘natildi.\n⏰ 12 soat ichida siz bilan bog‘lanamiz.", mainMenu);
  userState[userId] = null;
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
  for (let u in db.users) {
    if (db.users[u].buyurtmalar) totalOrders += db.users[u].buyurtmalar.length;
  }
  ctx.reply(`📊 Statistika\n\nFoydalanuvchilar soni: ${totalUsers}\nBuyurtmalar soni: ${totalOrders}`);
});

// ===== LAUNCH =====
bot.launch().then(() => console.log('✅ Bot ishga tushdi'));
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
