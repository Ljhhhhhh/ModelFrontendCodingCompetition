const tasks = [
  { dueDate: "2026-01-08", status: "Done" },
  { dueDate: "2026-01-16", status: "In Progress" },
  { dueDate: "2026-01-14", status: "Review" },
  { dueDate: "2026-01-20", status: "Todo" },
  { dueDate: "2026-01-28", status: "Backlog" },
  { dueDate: "2026-01-15", status: "In Progress" },
  { dueDate: "2026-01-17", status: "Todo" },
  { dueDate: "2026-01-19", status: "Review" },
  { dueDate: "2026-01-22", status: "Backlog" },
  { dueDate: "2026-01-10", status: "Done" }
];
const CURRENT_DATE = "2026-01-15";
const currentDateMs = new Date(CURRENT_DATE).getTime();
const sevenDaysLaterMs = currentDateMs + 7 * 24 * 60 * 60 * 1000;
const dueSoonTasks = tasks.filter(t => {
    if (t.status === "Done") return false;
    const dueMs = new Date(t.dueDate).getTime();
    return dueMs >= currentDateMs && dueMs <= sevenDaysLaterMs;
}).length;
console.log(dueSoonTasks);
