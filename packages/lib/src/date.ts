// 시간대가 없는 값은 서버가 보낸 KST 시각이다.
const HAS_TIME_ZONE = /(Z|[+-]\d{2}:?\d{2})$/i;

const KST_DATE_FORMAT = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const KST_DATE_TIME_FORMAT = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

export function toKstDate(dateTime: string): string {
  if (!HAS_TIME_ZONE.test(dateTime)) return dateTime.slice(0, 10);
  const date = new Date(dateTime);
  return Number.isNaN(date.getTime()) ? dateTime.slice(0, 10) : KST_DATE_FORMAT.format(date);
}

// "2026-12-31 09:05"
export function toKstDateTime(dateTime: string): string {
  const fallback = dateTime.slice(0, 16).replace("T", " ");
  if (!HAS_TIME_ZONE.test(dateTime)) return fallback;
  const date = new Date(dateTime);
  return Number.isNaN(date.getTime()) ? fallback : KST_DATE_TIME_FORMAT.format(date);
}
