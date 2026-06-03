import os
import sys
import django
import asyncio

from django.conf import settings
from aiogram import Bot, Dispatcher
from aiogram.filters import Command
from aiogram.types import Message
from asgiref.sync import sync_to_async


DJANGO_PROJECT_PATH = "/Users/isken/Documents/Theards-minimalca/Threads-monomalca-back"
DJANGO_SETTINGS_MODULE = "config.settings"


sys.path.append(DJANGO_PROJECT_PATH)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", DJANGO_SETTINGS_MODULE)

django.setup()

from accounts.models import Profile, TelegramLinkCode


bot = Bot(token=settings.BOT_TOKEN)
dp = Dispatcher()


@sync_to_async
def connect_telegram_account(code, telegram_id, telegram_name, telegram_username):
    try:
        link_code = TelegramLinkCode.objects.select_related("user__profile").get(code=code)
    except TelegramLinkCode.DoesNotExist:
        return False, "Код привязки не найден или уже недействителен."

    user = link_code.user
    profile = user.profile

    if link_code.is_used and profile.telegram_connected:
        return True, "Telegram уже подключён к аккаунту."

    if Profile.objects.filter(telegram_id=telegram_id).exclude(user=user).exists():
        return False, "Этот Telegram уже подключён к другому аккаунту."

    profile.telegram_id = telegram_id
    profile.telegram_name = telegram_name
    profile.telegram_username = telegram_username
    profile.telegram_connected = True
    profile.save(update_fields=[
        "telegram_id",
        "telegram_name",
        "telegram_username",
        "telegram_connected",
    ])

    link_code.is_used = True
    link_code.save(update_fields=["is_used"])

    return True, "Telegram успешно подключён к аккаунту."


@dp.message(Command("start"))
async def start_handler(message: Message):
    args = message.text.split(maxsplit=1)

    if len(args) < 2:
        await message.answer(
            "Привет. Чтобы подключить аккаунт, нажми кнопку подключения Telegram в профиле сайта."
        )
        return

    code = args[1].strip()

    success, text = await connect_telegram_account(
        code=code,
        telegram_id=message.chat.id,
        telegram_name=message.from_user.full_name,
        telegram_username=message.from_user.username,
    )

    await message.answer(text)


async def main():
    print("Starting...")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
