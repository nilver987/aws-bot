import axios from "axios";
import moment from "moment-timezone";

export function startReminders(bot, API) {
  console.log("⏰ Sistema de recordatorios activado...");

  setInterval(async () => {
    try {
      const { data: tareas } = await axios.get(API);

      for (const tarea of tareas) {
        processReminder(bot, tarea, API);
      }
    } catch (err) {
      console.log("❌ Error leyendo tareas:", err.message);
    }
  }, 60000); // cada minuto
}

function processReminder(bot, t, API) {
  const fechaHora = moment
    .tz(`${t.fecha} ${t.hora}`, "YYYY-MM-DD HH:mm", "America/Lima")
    .toDate();

  const now = moment().tz("America/Lima");

  // 24h antes
  check(bot, now, fechaHora, 1440, t, "recordar24h", "notificado24h", API);
  // 1h antes
  check(bot, now, fechaHora, 60, t, "recordar1h", "notificado1h", API);
  // 30 min
  check(bot, now, fechaHora, 30, t, "recordar30m", "notificado30m", API);
  // 15 min
  check(bot, now, fechaHora, 15, t, "recordar15m", "notificado15m", API);

  // Exacto
  if (!t.notificado0 && now.format("YYYY-MM-DD HH:mm") === moment(fechaHora).format("YYYY-MM-DD HH:mm")) {
    bot.sendMessage(t.chatId, `🚨 *¡Es hora de tu tarea!* \n📌 ${t.titulo}`, {
      parse_mode: "Markdown",
    });
  }
}

async function check(bot, now, fechaHora, minutes, t, flagRemember, flagNotified, API) {
  if (!t[flagRemember] || t[flagNotified]) return;

  const target = moment(fechaHora).subtract(minutes, "minutes");

  if (now.format("YYYY-MM-DD HH:mm") === target.format("YYYY-MM-DD HH:mm")) {
    bot.sendMessage(
      t.chatId,
      `⏳ *Recordatorio (${minutes} min antes)*\n📌 ${t.titulo}\n🕒 ${t.hora}`,
      { parse_mode: "Markdown" }
    );

    await axios.patch(`${API}/${t.id}`, { [flagNotified]: true });
  }
}
