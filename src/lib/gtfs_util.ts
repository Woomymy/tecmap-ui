import { StopScheduleRelationship } from './enums';

/**
 * Formats delay informations (x min, On time, cancelled, ...)
 * @param seconds
 * @returns
 */
export function formatDelay(
  seconds: number,
  scheduleRelationship: StopScheduleRelationship
): string {
  if (scheduleRelationship === StopScheduleRelationship.Skipped) {
    return 'Annulé';
  } else if (seconds === 0) {
    return "À l'heure";
  } else {
    const sign = seconds > 0 ? '+' : '';
    const minutes = Math.floor(seconds / 60);

    return `${sign}${minutes} min.`;
  }
}

export function formatTime(seconds: number) {
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor((seconds % 3600) / 60);

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function getDelayClasses(real_time: boolean, departure_delay: number, bg: boolean = false) {
  return real_time
    ? departure_delay != 0
      ? bg
        ? 'bg-bus-late'
        : 'text-bus-late'
      : bg
        ? 'bg-bus-on-time'
        : 'text-bus-on-time'
    : bg
      ? 'bg-bus-no-data'
      : 'text-bus-no-data';
}
