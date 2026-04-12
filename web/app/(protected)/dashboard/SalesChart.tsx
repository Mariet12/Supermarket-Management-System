"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip
);

export function SalesChart({
  weeklySales,
}: {
  weeklySales: { date: string; total: number }[];
}) {
  const labels = weeklySales.map((d) => {
    const date = new Date(d.date);
    return date.toLocaleDateString("ar-SA", { month: "short", day: "numeric" });
  });
  const data = weeklySales.map((d) => d.total);

  return (
    <div className="w-full min-h-[280px] h-[300px] relative">
      <Line
        data={{
          labels,
          datasets: [
            {
              label: "المبيعات (ر.س)",
              data,
              borderColor: "rgb(59, 130, 246)",
              backgroundColor: "rgba(59, 130, 246, 0.1)",
              tension: 0.4,
              fill: true,
            },
          ],
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: (v) => `${v} ر.س`,
              },
            },
          },
        }}
      />
    </div>
  );
}
