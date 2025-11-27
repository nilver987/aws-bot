export function categoriesKeyboard() {
  return {
    reply_markup: {
      inline_keyboard: [
        [
          { text: "🏠 Personal", callback_data: "cat_personal" },
          { text: "💼 Trabajo", callback_data: "cat_trabajo" },
        ],
        [
          { text: "📚 Estudio", callback_data: "cat_estudio" },
          { text: "❤️ Salud", callback_data: "cat_salud" },
        ],
        [{ text: "📌 Otros", callback_data: "cat_otros" }],
      ],
    },
  };
}
