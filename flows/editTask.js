import axios from "axios";
import moment from "moment-timezone";
import { buildCalendar } from "../keyboards/calendar.js";
import { buildHoursKeyboard } from "../keyboards/hours.js";
import { categoriesKeyboard } from "../keyboards/categories.js";
import { prioritiesKeyboard } from "../keyboards/priorities.js";
import { remindersKeyboard } from "../keyboards/reminders.js";

// 👇 AGREGADO
import { sendAgendaButton } from "../index.js";

export function editTaskFlow(bot, chatId, API) {
  bot.sendMessage(chatId, "✏ *Ingresa el ID de la tarea que deseas editar:*", {
    parse_mode: "Markdown",
  });

  bot.once("message", async (msg) => {
    const id = msg.text.trim();

    try {
      const { data: tarea } = await axios.get(`${API}/${id}`);

      if (!tarea)
        return bot.sendMessage(chatId, "❌ No existe una tarea con ese ID.");

      showEditMenu(bot, chatId, tarea, API);
    } catch (err) {
      bot.sendMessage(chatId, "❌ Error buscando tarea.");
      sendAgendaButton(bot, chatId);
    }
  });
}

function showEditMenu(bot, chatId, tarea, API) {
  bot.sendMessage(
    chatId,
    `✏ *Editar tarea*\n📌 ${tarea.titulo}\nSelecciona qué deseas modificar:`,
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "📝 Título", callback_data: `edit_title_${tarea.id}` }],
          [{ text: "🧾 Descripción", callback_data: `edit_desc_${tarea.id}` }],
          [{ text: "📅 Fecha", callback_data: `edit_date_${tarea.id}` }],
          [{ text: "⏰ Hora", callback_data: `edit_hour_${tarea.id}` }],
          [{ text: "📂 Categoría", callback_data: `edit_cat_${tarea.id}` }],
          [{ text: "⭐ Prioridad", callback_data: `edit_prio_${tarea.id}` }],
          [{ text: "⏱ Recordatorios", callback_data: `edit_rem_${tarea.id}` }],
        ],
      },
    }
  );

  bot.once("callback_query", async (cb) => {
    const [_, field, id] = cb.data.split("_");

    switch (field) {
      case "title":
        return editTitle(bot, chatId, id, API);

      case "desc":
        return editDescription(bot, chatId, id, API);

      case "date":
        return editDate(bot, chatId, id, API);

      case "hour":
        return editHour(bot, chatId, id, API);

      case "cat":
        return editCategory(bot, chatId, id, API);

      case "prio":
        return editPriority(bot, chatId, id, API);

      case "rem":
        return editReminders(bot, chatId, id, API);
    }
  });
}

// ------------------------------------------------------------
// CAMPOS INDIVIDUALES
// ------------------------------------------------------------

function editTitle(bot, chatId, id, API) {
  bot.sendMessage(chatId, "📝 Escribe el nuevo título:");

  bot.once("message", async (msg) => {
    await axios.patch(`${API}/${id}`, { titulo: msg.text });
    bot.sendMessage(chatId, "✅ Título actualizado.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editDescription(bot, chatId, id, API) {
  bot.sendMessage(chatId, "🧾 Escribe la nueva descripción:");

  bot.once("message", async (msg) => {
    await axios.patch(`${API}/${id}`, { descripcion: msg.text });
    bot.sendMessage(chatId, "✅ Descripción actualizada.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editDate(bot, chatId, id, API) {
  const now = moment().tz("America/Lima");

  bot.sendMessage(chatId, "📅 Selecciona nueva fecha:", {
    ...buildCalendar(now.year(), now.month()),
  });

  bot.once("callback_query", async (cb) => {
    const date = cb.data.replace("date_", "");
    await axios.patch(`${API}/${id}`, { fecha: date });
    bot.sendMessage(chatId, "✅ Fecha actualizada.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editHour(bot, chatId, id, API) {
  bot.sendMessage(chatId, "⏰ Selecciona nueva hora:", {
    ...buildHoursKeyboard(),
  });

  bot.once("callback_query", async (cb) => {
    const hour = cb.data.replace("hour_", "");
    await axios.patch(`${API}/${id}`, { hora: hour });
    bot.sendMessage(chatId, "✅ Hora actualizada.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editCategory(bot, chatId, id, API) {
  bot.sendMessage(chatId, "📂 Elige nueva categoría:", {
    ...categoriesKeyboard(),
  });

  bot.once("callback_query", async (cb) => {
    const map = {
      cat_personal: "personal",
      cat_trabajo: "trabajo",
      cat_estudio: "estudio",
      cat_salud: "salud",
      cat_otros: "otros",
    };

    await axios.patch(`${API}/${id}`, { categoria: map[cb.data] });
    bot.sendMessage(chatId, "✅ Categoría actualizada.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editPriority(bot, chatId, id, API) {
  bot.sendMessage(chatId, "⭐ Selecciona nueva prioridad:", {
    ...prioritiesKeyboard(),
  });

  bot.once("callback_query", async (cb) => {
    const map = {
      prio_baja: "baja",
      prio_media: "media",
      prio_alta: "alta",
    };

    await axios.patch(`${API}/${id}`, { prioridad: map[cb.data] });
    bot.sendMessage(chatId, "✅ Prioridad actualizada.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}

function editReminders(bot, chatId, id, API) {
  bot.sendMessage(chatId, "⏱ Actualiza recordatorios:", {
    ...remindersKeyboard(),
  });

  bot.once("callback_query", async (cb) => {
    const sel = cb.data;

    const values = {
      rem_15: { recordar15m: true },
      rem_30: { recordar30m: true },
      rem_60: { recordar1h: true },
      rem_1440: { recordar24h: true },
      rem_none: {
        recordar15m: false,
        recordar30m: false,
        recordar1h: false,
        recordar24h: false,
      },
    };

    await axios.patch(`${API}/${id}`, values[sel]);
    bot.sendMessage(chatId, "✅ Recordatorios actualizados.");

    // AGREGADO
    sendAgendaButton(bot, chatId);
  });
}
