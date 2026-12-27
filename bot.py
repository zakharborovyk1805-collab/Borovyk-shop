import os
import asyncio
from aiohttp import web
from aiogram import Bot, Dispatcher, F
from aiogram.types import LabeledPrice, PreCheckoutQuery, Message
from aiogram.filters import CommandStart

TOKEN = os.environ.get("BOT_TOKEN")
bot = Bot(token=TOKEN)
dp = Dispatcher()

@dp.message(CommandStart())
async def cmd_start(message: Message):
    await message.answer("🍄 Ласкаво просимо в Borovyk Shop!\nНатисніть кнопку «Магазин» зліва внизу, щоб обрати товари Roblox за ⭐.")

@dp.pre_checkout_query()
async def process_pre_checkout(query: PreCheckoutQuery):
    await query.answer(ok=True)

@dp.message(F.successful_payment)
async def process_successful_payment(message: Message):
    item = message.successful_payment.invoice_payload
    stars = message.successful_payment.total_amount
    await message.answer(f"✅ Оплата {stars} ⭐ за «{item}» пройшла успішно!\nНапишіть ваш нік у Roblox, щоб отримати товар.")

async def create_invoice(request):
    data = await request.json()
    title = data.get("title", "Товар Roblox")
    price = int(data.get("price", 1))
    link = await bot.create_invoice_link(
        title=title,
        description=f"Покупка в Borovyk Shop: {title}",
        payload=title,
        provider_token="",
        currency="XTR",
        prices=[LabeledPrice(label=title, amount=price)]
    )
    return web.json_response({"url": link}, headers={"Access-Control-Allow-Origin": "*"})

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
