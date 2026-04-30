import { motion } from "framer-motion";
import { History } from "lucide-react";
import type { ActivityLog as ActivityLogItem } from "../types";

interface ActivityLogProps {
  logs: ActivityLogItem[];
}

export function ActivityLog({ logs }: ActivityLogProps) {
  const recentLogs = [...logs]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 9);

  return (
    <section className="activity-panel" aria-label="Activity log">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>Recent changes</h2>
        </div>
        <History size={18} aria-hidden="true" />
      </div>
      <div className="activity-list">
        {recentLogs.map((log, index) => (
          <motion.article
            className="activity-item"
            key={log.id}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.025, duration: 0.18 }}
          >
            <span className={`log-type log-${log.type}`}>{log.type}</span>
            <div>
              <strong>{log.description}</strong>
              {log.taskTitle ? <p>{log.taskTitle}</p> : null}
              <time dateTime={log.timestamp}>{new Date(log.timestamp).toLocaleString()}</time>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
