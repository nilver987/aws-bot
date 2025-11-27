export function buildHoursKeyboard() {
  const keyboard = [];
  for (let h = 0; h < 24; h++) {
    const row = [];
    for (let m of ["00", "30"]) {
      row.push({
        text: `${String(h).padStart(2, "0")}:${m}`,
        callback_data: `hour_${String(h).padStart(2, "0")}:${m}`,
      });
    }
    keyboard.push(row);
  }
  return { reply_markup: { inline_keyboard: keyboard } };
}
