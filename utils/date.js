import moment from "moment-timezone";

// Convertir fecha a Lima
export function lima(date) {
  return moment(date).tz("America/Lima");
}

// Unir fecha + hora
export function combine(date, hour) {
  return moment.tz(`${date} ${hour}`, "YYYY-MM-DD HH:mm", "America/Lima");
}

// Validar formato hora
export function isValidHour(hour) {
  return /^\d{2}:\d{2}$/.test(hour);
}
