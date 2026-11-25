export function formatActionTime(dateString: string): string {
    const serverDate = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(dateString);
    const date = serverDate ? new Date(
            Number(serverDate[1]),
            Number(serverDate[2]) - 1,
            Number(serverDate[3]),
            Number(serverDate[4]),
            Number(serverDate[5]),
            Number(serverDate[6]),
        ) : new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    if (serverDate && (date.getFullYear() !== Number(serverDate[1])
        || date.getMonth() !== Number(serverDate[2]) - 1
        || date.getDate() !== Number(serverDate[3])
        || date.getHours() !== Number(serverDate[4])
        || date.getMinutes() !== Number(serverDate[5])
        || date.getSeconds() !== Number(serverDate[6]))) {
        return "";
    }
    const now = new Date();
    const isToday = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate();

    return isToday
        ? date.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",})
        : date.toLocaleDateString("vi-VN", {day: "2-digit", month: "2-digit",});
}