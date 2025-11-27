import dotenv from "dotenv";
dotenv.config();

import TelegramBot from "node-telegram-bot-api";
import moment from "moment-timezone";
import axios from "axios";

// Flujos profesionales
import { createTaskFlow } from "./flows/createTask.js";
import { editTaskFlow } from "./flows/editTask.js";
import { deleteTaskFlow } from "./flows/deleteTask.js";

// Sistema de recordatorios
import { startReminders } from "./reminders.js";

// Inicializar bot
const bot = new TelegramBot(process.env.TELEGRAM_TOKEN, { polling: true });
const API = process.env.BACKEND_URL + "/tareas";

console.log("🤖 Bot de Agenda Profesional iniciado...");
console.log("📡 API:", API);

// =========================================================
//      📗 BOTÓN VERDE — ABRIR MENÚ PRINCIPAL
// =========================================================
export function sendAgendaButton(bot, chatId) {
  bot.sendMessage(chatId, "📗 *Abrir menú de agenda:*", {
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [
          {
            text: "📗 Mi Agenda",
            callback_data: "open_menu",
          },
        ],
      ],
    },
  });
}

// =========================================================
//      📌 MENÚ PRINCIPAL
// =========================================================
export function sendMainMenu(bot, chatId) {
  bot.sendMessage(
    chatId,
    "📅 *Agenda Inteligente Profesional*\n\nSelecciona una opción:",
    {
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🆕 Nueva tarea", callback_data: "new_task" }],
          [{ text: "📋 Ver mis tareas", callback_data: "list_tasks" }],
          [{ text: "📅 Hoy", callback_data: "show_today" }],
          [{ text: "🗓 Esta semana", callback_data: "show_week" }],
          [{ text: "🔍 Buscar tarea", callback_data: "search_task" }],
          [
            { text: "✏ Editar tarea", callback_data: "edit_task" },
            { text: "🗑 Eliminar tarea", callback_data: "delete_task" },
          ],
        ],
      },
    }
  );
}

// =========================================================
//                      /start
// =========================================================
bot.onText(/\/start/, (msg) => {
  const chatId = String(msg.chat.id);
  sendAgendaButton(bot, chatId);
});

// =========================================================
//                MANEJO DE BOTONES DEL MENÚ
// =========================================================
bot.on("callback_query", async (cb) => {
  const chatId = String(cb.message.chat.id);
  const data = cb.data;

  // Botón verde → Abrir menú
  if (data === "open_menu") return sendMainMenu(bot, chatId);

  if (data === "new_task") return createTaskFlow(bot, chatId, API);
  if (data === "edit_task") return editTaskFlow(bot, chatId, API);

  // Eliminar → flujo → al terminar vuelve a menú
  if (data === "delete_task") return deleteTaskFlow(bot, chatId, API, sendAgendaButton);

  if (data === "list_tasks") return listTasks(bot, chatId);
  if (data === "show_today") return showToday(bot, chatId);
  if (data === "show_week") return showWeek(bot, chatId);

  if (data === "search_task") {
    bot.sendMessage(chatId, "🔍 *Escribe una palabra clave para buscar:*", {
      parse_mode: "Markdown",
    });

    bot.once("message", (msg) => searchTasks(bot, chatId, msg.text));
  }
});

// =========================================================
//                    LISTAR TAREAS
// =========================================================
async function listTasks(bot, chatId) {
  try {
    const { data } = await axios.get(`${API}/chat/${chatId}`);

    if (data.length === 0) {
      bot.sendMessage(chatId, "📭 *No tienes tareas registradas.*", {
        parse_mode: "Markdown",
      });
      return sendAgendaButton(bot, chatId);
    }

    let texto = "📋 *Tus tareas:*\n\n";

    for (const t of data) {
      const fecha = moment(t.fecha).format("YYYY-MM-DD");

      texto += `🆔 *${t.id}*\n`;
      texto += `📌 ${t.titulo}\n`;
      texto += `📅 ${fecha} ${t.hora}\n`;
      texto += `🏷 ${t.categoria}\n`;
      texto += `⭐ Prioridad: ${t.prioridad}\n\n`;
    }

    bot.sendMessage(chatId, texto, { parse_mode: "Markdown" });
    sendAgendaButton(bot, chatId);

  } catch (err) {
    bot.sendMessage(chatId, "❌ Error obteniendo tareas.");
    sendAgendaButton(bot, chatId);
  }
}

// =========================================================
//                    TAREAS DE HOY
// =========================================================
async function showToday(bot, chatId) {
  try {
    const { data } = await axios.get(`${API}/hoy/${chatId}`);

    if (data.length === 0) {
      bot.sendMessage(chatId, "📭 *Hoy no tienes tareas.*", {
        parse_mode: "Markdown",
      });
      return sendAgendaButton(bot, chatId);
    }

    let texto = "📅 *Tareas de hoy:*\n\n";

    data.forEach((t) => {
      texto += `📌 ${t.titulo} — ${t.hora}\n`;
    });

    bot.sendMessage(chatId, texto, { parse_mode: "Markdown" });
    sendAgendaButton(bot, chatId);

  } catch (err) {
    bot.sendMessage(chatId, "❌ Error consultando tareas de hoy.");
    sendAgendaButton(bot, chatId);
  }
}

// =========================================================
//                   TAREAS DE LA SEMANA
// =========================================================
async function showWeek(bot, chatId) {
  try {
    const { data } = await axios.get(`${API}/semana/${chatId}`);

    if (data.length === 0) {
      bot.sendMessage(chatId, "📭 *Esta semana no tienes tareas.*");
      return sendAgendaButton(bot, chatId);
    }

    let texto = "🗓 *Tareas de esta semana:*\n\n";

    data.forEach((t) => {
      const f = moment(t.fecha).format("YYYY-MM-DD");
      texto += `📌 ${t.titulo} — ${f} ${t.hora}\n`;
    });

    bot.sendMessage(chatId, texto, { parse_mode: "Markdown" });
    sendAgendaButton(bot, chatId);

  } catch (err) {
    bot.sendMessage(chatId, "❌ Error consultando la semana.");
    sendAgendaButton(bot, chatId);
  }
}

// =========================================================
//                  BUSCAR TAREAS
// =========================================================
async function searchTasks(bot, chatId, keyword) {
  try {
    const { data } = await axios.get(`${API}/buscar/${chatId}?q=${keyword}`);

    if (data.length === 0) {
      bot.sendMessage(chatId, "🔍 No se encontraron coincidencias.");
      return sendAgendaButton(bot, chatId);
    }

    let texto = `🔎 *Resultados para:* "${keyword}"\n\n`;
    data.forEach((t) => {
      texto += `📌 ${t.titulo} — ${t.hora}\n`;
    });

    bot.sendMessage(chatId, texto, { parse_mode: "Markdown" });
    sendAgendaButton(bot, chatId);

  } catch (err) {
    bot.sendMessage(chatId, "❌ Error al buscar tareas.");
    sendAgendaButton(bot, chatId);
  }
}

// =========================================================
//          INICIAR SISTEMA DE RECORDATORIOS
// =========================================================
startReminders(bot, API);
