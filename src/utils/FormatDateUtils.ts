export function formatActionTime(dateString: string): string {
    if (/^\d{1,2}:\d{2}$/.test(dateString) || /^[1-6] ngày trước$/.test(dateString) || /^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
        return dateString;
    }
    const serverDate = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/.exec(dateString);
    const date = serverDate ? new Date(
            Date.UTC(
                Number(serverDate[1]),
                Number(serverDate[2]) - 1,
                Number(serverDate[3]),
                Number(serverDate[4]),
                Number(serverDate[5]),
                Number(serverDate[6]),
            ),
        ) : new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    if (serverDate && (date.getUTCFullYear() !== Number(serverDate[1])
        || date.getUTCMonth() !== Number(serverDate[2]) - 1
        || date.getUTCDate() !== Number(serverDate[3])
        || date.getUTCHours() !== Number(serverDate[4])
        || date.getUTCMinutes() !== Number(serverDate[5])
        || date.getUTCSeconds() !== Number(serverDate[6]))) {
        return "";
    }
    const now = new Date();
    const isToday = date.getFullYear() === now.getFullYear()
        && date.getMonth() === now.getMonth()
        && date.getDate() === now.getDate();

    if (isToday) {
        return date.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
        });
    }

    const dateNumber = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    const todayNumber = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const daysAgo = Math.floor((todayNumber - dateNumber) / 86_400_000);

    if (daysAgo >= 1 && daysAgo <= 6) {
        return `${daysAgo} ngày trước`;
    }

    return date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
}