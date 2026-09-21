export function formatDelay(seconds: number) {
    const sign = seconds > 0 ? "+" : "";
    const minutes = Math.floor(seconds / 60);

    return `${sign}${minutes} min.`
}

export function formatTime(seconds: number) {
    const hours = Math.floor(seconds / 3600) % 24;
    const minutes = Math.floor((seconds % 3600) / 60);

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function getDelayClasses(real_time: boolean, departure_delay: number) {
    return real_time ? departure_delay != 0 ? "text-bus-late" : "text-bus-on-time" : "text-bus-no-data";
}
