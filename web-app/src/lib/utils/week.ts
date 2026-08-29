export type WeekDay = {
    date: string;
    dayName: string;
    shortDayName: string;
    dayNumber: number;
    isToday: boolean;
};

function toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date): Date {
    const result = new Date(date);
    const day = result.getDay();

    // Sunday = 0, Monday = 1
    const difference = day === 0 ? -6 : 1 - day;

    result.setDate(result.getDate() + difference);
    result.setHours(0, 0, 0, 0);

    return result;
}

export function getWeekDays(offset = 0): WeekDay[] {
    const today = new Date();

    const start = startOfWeek(today);

    start.setDate(start.getDate() + offset * 7);

    return Array.from({ length: 7 }, (_, index) => {
        const date = new Date(start);
        date.setDate(start.getDate() + index);

        return {
            date: toDateKey(date),
            dayName: date.toLocaleDateString(undefined, {
                weekday: 'long'
            }),
            shortDayName: date.toLocaleDateString(undefined, {
                weekday: 'short'
            }),
            dayNumber: date.getDate(),
            isToday:
                toDateKey(date) ===
                toDateKey(today)
        };
    });
}

export function formatWeekRange(days: WeekDay[]): string {
    if (!days.length) {
        return '';
    }

    const first = new Date(`${days[0].date}T00:00:00`);
    const last = new Date(
        `${days[days.length - 1].date}T00:00:00`
    );

    const sameMonth =
        first.getMonth() === last.getMonth() &&
        first.getFullYear() === last.getFullYear();

    if (sameMonth) {
        return `${first.toLocaleDateString(undefined, {
            month: 'long'
        })} ${first.getDate()}–${last.getDate()}, ${last.getFullYear()}`;
    }

    return `${first.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric'
    })} - ${last.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    })}`;
}
