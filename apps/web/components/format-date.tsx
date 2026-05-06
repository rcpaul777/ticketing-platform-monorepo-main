"use client";

export function LocalDate({ date, className }: { date: string | Date; className?: string }) {
  return (
    <span className={className}>
      {new Date(date).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })}
    </span>
  );
}

export function LocalTime({ date, className }: { date: string | Date; className?: string }) {
  return (
    <span className={className}>
      {new Date(date).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })}
    </span>
  );
}

export function LocalDayMonth({ date, className }: { date: string | Date; className?: string }) {
  return (
    <span className={className}>
      {new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}
    </span>
  );
}
