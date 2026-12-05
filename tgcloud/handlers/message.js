import { api } from 'sdk';

const APP_URL = 'https://app9190731817.tgcloud.ai/';

export default async function (message) {
  const text = message.text || '';

  if (text.startsWith('/start')) {
    await api.sendMessage({
      chat_id: message.chat.id,
      text: '💎 Welcome to SMS Hub!\n\nReceive SMS and view incoming messages in one place.\n\nTap below to get started.',
      reply_markup: {
        inline_keyboard: [[
          {
            text: '🚀 Open SMS Hub',
            web_app: { url: APP_URL }
          }
        ]]
      }
    });
  }
}
