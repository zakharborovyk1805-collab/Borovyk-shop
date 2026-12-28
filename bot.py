import os
import time
import random
import asyncio
from aiohttp import web
from aiogram import Bot, Dispatcher, F
from aiogram.types import (
    LabeledPrice, PreCheckoutQuery, Message,
    ReplyKeyboardMarkup, KeyboardButton, WebAppInfo
)
from aiogram.filters import CommandStart, Command, CommandObject

TOKEN = os.environ.get("BOT_TOKEN")
ADMIN_ID = os.environ.get("ADMIN_ID")
SHOP_URL = "https://" + "zakharborovyk1805-collab.github.io/Borovyk-shop/"

bot = Bot(token=TOKEN)
dp = Dispatcher()

users = set()
referrals = {}
last_spin = {}
PROMOS = {"START": 10, "BOROVYK": 15, "LUCKY5": 5, "BONUS10": 10, "MEGA15": 15, "SUPER20": 20, "KING25": 25}

def main_kb():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🍄 Відкрити магазин", web_app=WebAppInfo(url=SHOP_URL))],
            [KeyboardButton(text="🎰 Щоденний бонус"), KeyboardButton(text="🎁 Запросити друга")],
            [KeyboardButton(text="🎟️ Промокоди"), KeyboardButton(text="💬 Написати адміну")]
        ],
        resize_keyboard=True
    )

@dp.message(CommandStart())
async def cmd_start(message: Message, command: CommandObject):
    uid = message.from_user.id
    users.add(uid)
    args = command.args
    if args and args.isdigit() and int(args) != uid and uid not in referrals:
        referrals[uid] = int(args)
        try:
            await bot.send_message(int(args), f"🎉 По вашому посиланню зайшов новий гравець: {message.from_user.full_name}!")
        except Exception:
            pass

    await message.answer(
        "🍄 Ласкаво просимо в Borovyk Shop!\n\n"
        "Купуй Robux, Premium, бандли Rivals та предмети з топ-ігор за Telegram Stars ⭐.\n"
        "Не забудь крутити 🎰 Щоденний бонус у меню нижче!",
        reply_markup=main_kb()
    )

@dp.message(Command("post"))
async def admin_broadcast(message: Message, command: CommandObject):
    if not ADMIN_ID or str(message.from_user.id) != str(ADMIN_ID):
        return
    if not command.args:
        await message.answer("✍️ Напишіть текст після команди, наприклад:\n`/post 🔥 Нові бандли вже в магазині!`", parse_mode="Markdown")
        return
    sent = 0
    for uid in list(users):
        try:
            await bot.send_message(uid, command.args)
            sent += 1
            await asyncio.sleep(0.05)
        except Exception:
            pass
    await message.answer(f"✅ Розсилку завершено! Отримали: {sent} користувачів.")

@dp.message(F.text == "🎰 Щоденний бонус")
async def daily_spin(message: Message):
    uid = message.from_user.id
    users.add(uid)
    now = time.time()
    if uid in last_spin and now - last_spin[uid] < 86400:
        hours = int((86400 - (now - last_spin[uid])) // 3600) + 1
        await message.answer(f"⏳ Ви вже крутили рулетку сьогодні!\nПовертайтеся через ~{hours} год.")
        return

    last_spin[uid] = now
    await message.answer_dice(emoji="🎰")
    await asyncio.sleep(2.5)

    prizes = [("LUCKY5", "5%"), ("BONUS10", "10%"), ("MEGA15", "15%"), ("SUPER20", "20%")]
    code, pct = random.choice(prizes)
    await message.answer(
        f"🎉 Вітаємо! Ви виграли промокод на знижку **{pct}**!\n\n"
        f"🎟️ Ваш код: `{code}`\n"
        f"Введіть його у вікні оплати в магазині!",
        parse_mode="Markdown"
    )

@dp.message(F.text == "🎁 Запросити друга")
async def ref_info(message: Message):
    users.add(message.from_user.id)
    me = await bot.get_me()
    ref_link = "https://" + f"t.me/{me.username}?start={message.from_user.id}"
    await message.answer(
        f"🎁 Реферальна програма Borovyk Shop\n\n"
        f"Надішліть це посилання друзям:\n`{ref_link}`\n\n"
        f"Коли ваш друг зробить покупку, ми отримаємо сповіщення і нарахуємо вам бонус у грі! 🔥",
        parse_mode="Markdown"
    )

@dp.message(F.text == "🎟️ Промокоди")
async def promo_info(message: Message):
    await message.answer(
        "🎟️ Базові промокоди на знижку:\n\n"
        "• `START` — знижка 10% на будь-який товар\n"
        "• `BOROVYK` — знижка 15% для підписників\n"
        "• `KING25` — знижка 25% для рангу Королівський Боровик 👑\n\n"
        "Ще знижки можна виграти щодня у розділі **🎰 Щоденний бонус**!",
        parse_mode="Markdown"
    )

@dp.message(F.text == "💬 Написати адміну")
async def support_info(message: Message):
    await message.answer("✍️ Напишіть ваше запитання одним повідомленням прямо сюди — воно миттєво передасться адміну!")

@dp.pre_checkout_query()
async def process_pre_checkout(query: PreCheckoutQuery):
    await query.answer(ok=True)

@dp.message(F.successful_payment)
async def process_successful_payment(message: Message):
    payload = message.successful_payment.invoice_payload
    stars = message.successful_payment.total_amount
    parts = payload.split("|")
    item = parts[0] if len(parts) > 0 else payload
    roblox_nick = parts[1] if len(parts) > 1 else "Не вказано"
    promo_used = parts[2] if len(parts) > 2 and parts[2] else "Без промокоду"

    await message.answer(
        f"✅ Оплата {stars} ⭐ за «{item}» пройшла успішно!\n"
        f"🎮 Нік у Roblox: {roblox_nick}\n"
        f"Адміністратор скоро видасть ваше замовлення!"
    )

    if ADMIN_ID:
        user = message.from_user
        username = f"@{user.username}" if user.username else f"ID: {user.id}"
        inviter = referrals.get(user.id)
        ref_line = f"\n🤝 Запросив гравець ID: {inviter}" if inviter else ""
        admin_text = (
            f"🔔 НОВЕ ЗАМОВЛЕННЯ В BOROVYK SHOP!\n\n"
            f"📦 Товар: {item}\n"
            f"⭐ Оплачено: {stars} зірок ({promo_used})\n"
            f"🎮 Нік у Roblox: {roblox_nick}\n"
            f"👤 Покупець: {user.full_name} ({username}){ref_line}"
        )
        try:
            await bot.send_message(chat_id=int(ADMIN_ID), text=admin_text)
        except Exception:
            pass

@dp.message(F.text)
async def forward_to_admin(message: Message):
    users.add(message.from_user.id)
    if ADMIN_ID and str(message.from_user.id) != str(ADMIN_ID):
        user = message.from_user
        username = f"@{user.username}" if user.username else f"ID: {user.id}"
        try:
            await bot.send_message(
                int(ADMIN_ID),
                f"📩 Питання від {user.full_name} ({username}):\n\n{message.text}"
            )
            await message.answer("✅ Ваше повідомлення надіслано адміну! Очікуйте на відповідь.")
        except Exception:
            pass

async def create_invoice(request):
    data = await request.json()
    title = data.get("title", "Товар Roblox")
    base_price = int(data.get("price", 1))
    nick = data.get("nick", "Не вказано").strip()
    promo = data.get("promo", "").strip().upper()

    discount = PROMOS.get(promo, 0)
    final_price = max(1, round(base_price * (100 - discount) / 100))
    promo_tag = f"Промо: {promo} -{discount}%" if discount > 0 else ""

    payload_data = f"{title}|{nick}|{promo_tag}"[:128]
    link = await bot.create_invoice_link(
        title=title,
        description=f"Товар: {title} | Нік: {nick}",
        payload=payload_data,
        provider_token="",
        currency="XTR",
        prices=[LabeledPrice(label=title, amount=final_price)]
    )
    return web.json_response({"url": link, "final_price": final_price}, headers={"Access-Control-Allow-Origin": "*"})

async def handle_options(request):
    return web.Response(headers={
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type"
    })

async def main():
    app = web.Application()
    app.router.add_post("/create-invoice", create_invoice)
    app.router.add_options("/create-invoice", handle_options)
    runner = web.AppRunner(app)
    await runner.setup()
    port = int(os.environ.get("PORT", 10000))
    site = web.TCPSite(runner, "0.0.0.0", port)
    await site.start()
    await bot.delete_webhook(drop_pending_updates=True)
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
