const { Telegraf, Markup } = require('telegraf');
const fs = require('fs');

// ===== CONFIG =====
const BOT_TOKEN = "8221138612:AAE7t-oC1-tp442G-HIWohHbGYxq9WgbVH8";
const ADMIN_IDS = [8309765828]; // ko'p admin qo'shish mumkin
const PAYMENT_CARD = "4073 4200 7623 4990";

// ===== BOT =====
const bot = new Telegraf(BOT_TOKEN);

// ===== DATA =====
let db = {
  users: {},
  adminSettings: { sendOrders: true }
};

const DATA_FILE = './bot_db.json';
if (fs.existsSync(DATA_FILE)) {
  db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}
function saveDB() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

// ===== USER STATE =====
const userState = {}; // { userId: { type, product, credentials } }

// ===== MENYU =====
const mainMenu = Markup.keyboard([
  ['💰 Robux sotib olish', '📸 Instagram galochka'],
  ['⭐ Stars sotib olish', '💎 Telegram Premium'],
  ['📞 Adminga murojaat']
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

// Inline menus
const robuxMenu = Markup.inlineKeyboard(
  Object.keys(robuxOptions).map((r) =>
    Markup.button.callback(`${r} — ${robuxOptions[r]}`, `robux_${r}`)
  )
);

const starsMenu = Markup.inlineKeyboard(
  Object.keys(starsOptions).map((s) =>
    Markup.button.callback(`${s} — ${starsOptions[s]}`, `stars_${s}`)
  )
);

// ===== START =====
bot.start((ctx) => {
  const userId = ctx.from.id;
  if (!db.users[userId]) db.users[userId] = { username: ctx.from.username || ctx.from.first_name, buyurtmalar: [] };
  ctx.reply('Assalomu aleykum! Kerakli xizmatni tanlang:', mainMenu);
});

// ===== ORQAGA =====
bot.hears('⬅️ Orqaga', (ctx) => ctx.reply('Asosiy menyu:', mainMenu));

// ===== ADMINGA MUROJAAT =====
bot.hears('📞 Adminga murojaat', (ctx) => {
  ctx.reply(`Foydalanuvchi, admin bilan bog‘lanish uchun: @crpytouzb\n\nIltimos xabar yuborishdan oldin o‘zingizni tanishtiring.`);
});

// ===== ROBUX =====
bot.hears('💰 Robux sotib olish', (ctx) => {
  ctx.reply('Kerakli Robux paketini tanlang:', robuxMenu);
});

bot.action(/robux_(.+)/, (ctx) => {
  const userId = ctx.from.id;
  const product = ctx.match[1];
  const price = robuxOptions[product];

  userState[userId] = { type: "Robux", product };

  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price}\n\nIltimos Roblox username va parolingizni kiriting:`);
  ctx.answerCbQuery();
});

// ===== STARS =====
bot.hears('⭐ Stars sotib olish', (ctx) => {
  ctx.reply('Kerakli Stars paketini tanlang:', starsMenu);
});

bot.action(/stars_(.+)/, (ctx) => {
  const userId = ctx.from.id;
  const product = ctx.match[1];
  const price = starsOptions[product];

  userState[userId] = { type: "Stars", product };

  ctx.reply(`✅ ${product} tanlandi.\n💳 Narxi: ${price}\n\nIltimos to‘lovni amalga oshiring.\nTo‘lov uchun karta:\n${PAYMENT_CARD}`);
  // Matnli buyurtma adminga
  if (db.adminSettings.sendOrders) {
    for (let admin of ADMIN_IDS) {
      ctx.telegram.sendMessage(admin, `🛒 YANGI BUYURTMA!\n📦 ${product}\n💳 Narxi: ${price}\n👤 @${ctx.from.username}\n🆔 ID: ${ctx.from.id}`);
    }
  }

  ctx.answerCbQuery();
});

// ===== TELEGRAM PREMIUM =====
bot.hears('💎 Telegram Premium', (ctx) => {
  const userId = ctx.from.id;
  userState[userId] = { type: "Premium", product: "Telegram Premium" };

  ctx.reply(`✅ Telegram Premium tanlandi.\n💳 Narxi: 43 000 UZS (1 oy)\n\nTo‘lov uchun karta:\n${PAYMENT_CARD}\n\n⚠️ Chek tashlash muhim!`);
});

// ===== INSTAGRAM =====
bot.hears('📸 Instagram galochka', (ctx) => {
  const userId = ctx.from.id;
  userState[userId] = { type: "Instagram", product: "Instagram galochka (1 oy)" };

  ctx.reply(`✅ Instagram galochka (1 oy)\n💳 Narxi: 12 000 UZS\n\nIltimos login va parolni kiriting.`);
});

// ===== USER TEXT =====
bot.on('text', (ctx) => {
  const userId = ctx.from.id;
  const order = userState[userId];
  if (!order) return;

  // Faqat Robux va Instagram uchun credentials so‘raladi
  if (order.type === "Robux" || order.type === "Instagram") {
    order.credentials = ctx.message.text;
    ctx.reply("✅ Ma'lumot qabul qilindi. Iltimos endi chekni rasm qilib yuboring.");
  }
});

// ===== PHOTO HANDLER =====
bot.on('photo', async (ctx) => {
  const userId = ctx.from.id;
  const order = userState[userId];
  if (!order) {
    ctx.reply("⚠️ Avval xizmat tanlang.\n/start buyrug‘ini bosib qaytadan boshlang.", mainMenu);
    return;
  }

  if (!db.users[userId]) db.users[userId] = { username: ctx.from.username || ctx.from.first_name, buyurtmalar: [] };
  if (!db.users[userId].buyurtmalar) db.users[userId].buyurtmalar = [];

  let caption = `🛒 YANGI BUYURTMA\n\n👤 ${ctx.from.username || ctx.from.first_name}\n📦 ${order.product}\n`;
  if (order.credentials) caption += `🔐 Login: ${order.credentials}\n`;
  caption += `🆔 ID: ${userId}`;

  try {
    if (db.adminSettings.sendOrders) {
      for (let admin of ADMIN_IDS) {
        await ctx.telegram.sendPhoto(admin, ctx.message.photo[ctx.message.photo.length - 1].file_id, { caption });
      }
    }

    ctx.reply(
      "✅ Rahmat! Chekingiz qabul qilindi.\n\n📨 Buyurtmangiz adminga jo‘natildi.\n⏰ 12 soat ichida siz bilan bog‘lanamiz.",
      mainMenu
    );

    // DB ga saqlash
    db.users[userId].buyurtmalar.push(`${order.product} — ${order.credentials || "Ma'lumot yo'q"}`);
    saveDB();

    userState[userId] = null;
  } catch (err) {
    console.error(err);
    ctx.reply("❌ Rasm yuborishda xatolik bo‘ldi. Iltimos qayta urinib ko‘ring.");
  }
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
