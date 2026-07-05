 export var formatCountdown = function(dueDateStr) {
   var now = new Date();
   var due = new Date(dueDateStr);
   var diffMs = due - now;
   if (diffMs <= 0) return "\u5DF2\u8FC7\u671F";
   var totalSec = Math.floor(diffMs / 1000);
   var days = Math.floor(totalSec / 86400);
   var hours = Math.floor((totalSec % 86400) / 3600);
   var minutes = Math.floor((totalSec % 3600) / 60);
   if (days > 0) return "\u8FD8\u5269 " + days + " \u5929 " + hours + " \u5C0F\u65F6";
   if (hours > 0) return "\u8FD8\u5269 " + hours + " \u5C0F\u65F6 " + minutes + " \u5206\u949F";
   if (minutes > 0) return "\u8FD8\u5269 " + minutes + " \u5206\u949F";
   return "\u9A6C\u4E0A\u622A\u6B62\uFF01";
 };
 export var isOverdue = function(dueDateStr) { return new Date(dueDateStr) < new Date(); };
 export var formatDate = function(date) {
   var d = new Date(date);
   var pad = function(n) { return String(n).padStart(2, "0"); };
   return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
 };
