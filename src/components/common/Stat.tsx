import type { ReactNode } from 'react';

type StatProps = {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
};

export function Stat({ icon, label, value, detail }: StatProps) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-icon">{icon}</span>
        <span className="stat-label">{label}</span>
      </div>
      <strong>{value}</strong>
      <span className="stat-detail">{detail}</span>
    </div>
  );
}
