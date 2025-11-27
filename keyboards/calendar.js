import moment from "moment-timezone";

export function buildCalendar(year, month) {
  const start = moment({ year, month, day: 1 });
  const days = [];
  const weeks = [];

  for (let d = 0; d < start.daysInMonth(); d++) {
    const date = start.clone().add(d, "days");
    days.push({
      text: date.format("DD"),
      callback_data: `date_${date.format("YYYY-MM-DD")}`,
    });

    if (days.length === 7) {
      weeks.push(days.splice(0, 7));
    }
  }
  if (days.length > 0) weeks.push(days);

  return {
    reply_markup: {
      inline_keyboard: weeks,
    },
  };
}
