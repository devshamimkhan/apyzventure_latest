'use client';
import { useEffect, useRef } from 'react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PIE_COLORS = { Murabaha: '#3b82f6', Mudaraba: '#f59e0b', Musharaka: '#10b981', Others: '#6366f1' };

export default function DashboardCharts({ projectTypeDist, monthlyInvestment }) {
  const pieRef = useRef(null);
  const barRef = useRef(null);
  const pieChart = useRef(null);
  const barChart = useRef(null);

  useEffect(() => {
    let Chart;
    import('chart.js/auto').then((mod) => {
      Chart = mod.default;

      if (pieChart.current) pieChart.current.destroy();
      const pieLabels = projectTypeDist.map((d) => d._id);
      const pieData = projectTypeDist.map((d) => d.count);
      pieChart.current = new Chart(pieRef.current, {
        type: 'pie',
        data: {
          labels: pieLabels,
          datasets: [{ data: pieData, backgroundColor: pieLabels.map((l) => PIE_COLORS[l] || '#94a3b8'), borderWidth: 0 }],
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } },
      });

      if (barChart.current) barChart.current.destroy();
      const barLabels = monthlyInvestment.map((m) => MONTHS[m._id.month - 1]);
      const barData = monthlyInvestment.map((m) => Number(m.total || 0));
      barChart.current = new Chart(barRef.current, {
        type: 'bar',
        data: {
          labels: barLabels,
          datasets: [{
            label: 'Investment (৳)',
            data: barData,
            backgroundColor: '#3b82f6',
            borderRadius: 8,
            barPercentage: 0.6,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (context) => `৳ ${Number(context.raw || 0).toLocaleString()}`,
              },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              grid: { color: '#e2e8f0' },
              ticks: {
                callback: (value) => Number(value || 0).toLocaleString(),
              },
              title: { display: true, text: '৳', color: '#64748b' },
            },
          },
        },
      });
    });

    return () => {
      if (pieChart.current) pieChart.current.destroy();
      if (barChart.current) barChart.current.destroy();
    };
  }, [projectTypeDist, monthlyInvestment]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card p-6">
        <h3 className="text-base font-semibold text-[#1a304c] mb-4">Project Type Distribution</h3>
        <div style={{ position: 'relative', height: 240 }}>
          <canvas ref={pieRef}></canvas>
        </div>
      </div>
      <div className="card p-6">
        <h3 className="text-base font-semibold text-[#1a304c] mb-4">Investment Growth (Last 6 Months)</h3>
        <div style={{ position: 'relative', height: 240 }}>
          <canvas ref={barRef}></canvas>
        </div>
      </div>
    </div>
  );
}
