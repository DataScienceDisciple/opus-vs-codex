function startOfDay(input: Date) {
  const day = new Date(input);
  day.setHours(0, 0, 0, 0);
  return day;
}

export function getPeriodBoundaries(now = new Date()) {
  const currentDay = startOfDay(now);
  const weekStart = new Date(currentDay);
  const dayOfWeek = weekStart.getDay();
  const distanceFromMonday = (dayOfWeek + 6) % 7;
  weekStart.setDate(weekStart.getDate() - distanceFromMonday);

  const monthStart = new Date(currentDay.getFullYear(), currentDay.getMonth(), 1);

  return {
    weekStart: weekStart.getTime(),
    monthStart: monthStart.getTime(),
  };
}

export function formatDate(timestamp: number) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
