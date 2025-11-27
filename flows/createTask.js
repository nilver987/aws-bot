import { buildCalendar } from "../keyboards/calendar.js";
import { buildHoursKeyboard } from "../keyboards/hours.js";
import { categoriesKeyboard } from "../keyboards/categories.js";
import { prioritiesKeyboard } from "../keyboards/priorities.js";
import { remindersKeyboard } from "../keyboards/reminders.js";
import axios from "axios";
import moment from "moment-timezone";

// 👇 IMPORTANTE: importar botón verde
import { sendAgendaButton } from "../index.js";

export function createTaskFlow(bot, chatId, API) {
  const state = {
    chatId: String(chatId),
    titulo: "",
    descripcion: "",
    fecha: null,
    hora: "",
    categoria: "",
    prioridad: "",
    repetir: null,

    recordar15m: false,
    recordar30m: false,
    recordar1h: false,
    recordar24h: false,

    notificado15m: false,
    notificado30m: false,
    notificado1h: false,
    notificado24h: false,
  };

  bot.sendMessage(chatId, "📝 *Escribe el título de la tarea:*", {
    parse_mode: "Markdown",
  });

  bot.once("message", (msg) => {
    state.titulo = msg.text;

    bot.sendMessage(chatId, "🧾 *Escribe la descripción:*", {
      parse_mode: "Markdown",
    });

    bot.once("message", (msg2) => {
      state.descripcion = msg2.text;

      const now = moment().tz("America/Lima");

      bot.sendMessage(chatId, "📅 *Selecciona la fecha:*", {
        parse_mode: "Markdown",
        ...buildCalendar(now.year(), now.month()),
      });

      bot.once("callback_query", (cb1) => {
        if (!cb1.data.startsWith("date_")) return;

        const selected = cb1.data.replace("date_", "");

        state.fecha = new Date(`${selected}T00:00:00-05:00`);

        bot.sendMessage(chatId, "⏰ *Selecciona la hora:*", {
          parse_mode: "Markdown",
          ...buildHoursKeyboard(),
        });

        bot.once("callback_query", (cb2) => {
          if (!cb2.data.startsWith("hour_")) return;

          state.hora = cb2.data.replace("hour_", "");

          bot.sendMessage(chatId, "📂 *Selecciona categoría:*", {
            parse_mode: "Markdown",
            ...categoriesKeyboard(),
          });

          bot.once("callback_query", (cb3) => {
            const map = {
              cat_personal: "personal",
              cat_trabajo: "trabajo",
              cat_estudio: "estudio",
              cat_salud: "salud",
              cat_otros: "otros",
            };

            state.categoria = map[cb3.data] || "otros";

            bot.sendMessage(chatId, "⭐ *Selecciona prioridad:*", {
              parse_mode: "Markdown",
              ...prioritiesKeyboard(),
            });

            bot.once("callback_query", (cb4) => {
              const map2 = {
                prio_baja: "baja",
                prio_media: "media",
                prio_alta: "alta",
              };

              state.prioridad = map2[cb4.data] || "media";

              bot.sendMessage(chatId, "⏱ *Recordatorios:*", {
                parse_mode: "Markdown",
                ...remindersKeyboard(),
              });

              bot.once("callback_query", async (cb5) => {
                const d = cb5.data;

                state.recordar15m = d === "rem_15";
                state.recordar30m = d === "rem_30";
                state.recordar1h = d === "rem_60";
                state.recordar24h = d === "rem_1440";

                try {
                  await axios.post(API, state);

                  bot.sendMessage(
                    chatId,
                    "✅ *Tarea guardada exitosamente!*",
                    { parse_mode: "Markdown" }
                  );

                  // 👉 AGREGADO: mostrar botón verde
                  sendAgendaButton(bot, chatId);

                } catch (err) {
                  console.log("ERROR:", err.response?.data || err);
                  bot.sendMessage(
                    chatId,
                    "❌ *Error guardando la tarea.*",
                    { parse_mode: "Markdown" }
                  );

                  sendAgendaButton(bot, chatId);
                }
              });
            });
          });
        });
      });
    });
  });
}
