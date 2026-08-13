import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const formatRelative = (value: string): string => dayjs(value).fromNow();

export const formatDate = (value: string): string => dayjs(value).format("D MMM YYYY");

export const formatDateTime = (value: string): string => dayjs(value).format("D MMM YYYY, HH:mm");

export const formatDuration = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, "0")}`;
};

export const initials = (name: string): string =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
