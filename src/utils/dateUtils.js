export const formatCountdown = (dueDateStr) => {
  const now = new Date();
  const due = new Date(dueDateStr);
  const diffMs = due - now;

  if (diffMs <= 0) return '已过期';

  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);

  if (days > 0) return `还剩 ${days} 天 ${hours} 小时`;
  if (hours > 0) return `还剩 ${hours} 小时 ${minutes} 分钟`;
  if (minutes > 0) return `还剩 ${minutes} 分钟`;
  return '马上截止！';
};

export const isOverdue = (dueDateStr) => {
  return new Date(dueDateStr) < new Date();
};

export const formatDate = (date) => {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
