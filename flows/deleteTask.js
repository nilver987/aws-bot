import axios from "axios";
import { sendAgendaButton } from "../index.js";

export function deleteTaskFlow(bot, chatId, API) {
  bot.sendMessage(chatId, "🗑 *Ingresa el ID de la tarea que deseas eliminar:*", {
    parse_mode: "Markdown",
  });

  bot.once("message", async (msg) => {
    const id = msg.text.trim();

    try {
      const { data: tarea } = await axios.get(`${API}/${id}`);

      if (!tarea)
        return bot.sendMessage(chatId, "❌ No existe una tarea con ese ID.");

      bot.sendMessage(
        chatId,
        `⚠️ *¿Eliminar esta tarea?*\n\n📌 ${tarea.titulo}\n📅 ${tarea.fecha} ${tarea.hora}`,
        {
          parse_mode: "Markdown",
          reply_markup: {
            inline_keyboard: [
              [{ text: "🗑 Sí, eliminar", callback_data: `delete_yes_${id}` }],
              [{ text: "❌ Cancelar", callback_data: `delete_no` }],
            ],
          },
        }
      );

      bot.once("callback_query", async (cb) => {
        if (cb.data === "delete_no") {
          bot.sendMessage(chatId, "❌ Eliminación cancelada.");
          return sendAgendaButton(bot, chatId);
        }

        if (cb.data.startsWith("delete_yes")) {
          await axios.delete(`${API}/${id}`);

          bot.sendMessage(
            chatId,
            "🗑 *Tarea eliminada correctamente.*",
            { parse_mode: "Markdown" }
          );

          // MOSTRAR BOTÓN VERDE
          return sendAgendaButton(bot, chatId);
        }
      });
    } catch (err) {
      bot.sendMessage(chatId, "❌ Error buscando la tarea.");
      sendAgendaButton(bot, chatId);
    }
  });
}
