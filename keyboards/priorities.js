export function prioritiesKeyboard() {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🟢 Baja", callback_data: "prio_baja" },
          { text: "🟡 Media", callback_data: "prio_media" },
          { text: "🔴 Alta", callback_data: "prio_alta" },
        ],
      ],
    },
  };
}
