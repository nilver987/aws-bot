export function remindersKeyboard() {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "⏳ 15 min antes", callback_data: "rem_15" },
          { text: "⏰ 30 min antes", callback_data: "rem_30" },
        ],
        [
          { text: "🕒 1 hora antes", callback_data: "rem_60" },
          { text: "📅 24 horas antes", callback_data: "rem_1440" },
        ],
        [{ text: "❌ Sin recordatorio", callback_data: "rem_none" }],
      ],
    },
  };
}
