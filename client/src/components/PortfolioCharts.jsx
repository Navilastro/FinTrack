import { useState } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  convertFromUsd,
  formatCurrency,
  formatPercent,
  getCurrencyMeta,
} from '../utils/formatters.js';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const PALETTE = ['#1e40af', '#60a5fa', '#2da48f', '#f59e0b', '#8b5cf6', '#ec4899'];

export default function PortfolioCharts({ assets, baseCurrency = 'USD', fxRate = 1 }) {
  const [barMode, setBarMode] = useState('value');
  const list = Array.isArray(assets) ? assets : [];
  const currencyMeta = getCurrencyMeta(baseCurrency);
  const totalValue = list.reduce(
    (sum, item) => sum + convertFromUsd(item.current_value || 0, fxRate),
    0
  );

  const doughnutData = {
    labels: list.map((item) => item.asset_name),
    datasets: [
      {
        data: list.map((item) =>
          Number(convertFromUsd(item.current_value || 0, fxRate).toFixed(2))
        ),
        backgroundColor: list.map((_, idx) => PALETTE[idx % PALETTE.length]),
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 4,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `${ctx.label}: ${formatCurrency(ctx.parsed, baseCurrency)}`,
        },
      },
    },
  };

  const barData =
    barMode === 'value'
      ? {
          labels: list.map((item) => `${item.asset_name} (${item.symbol})`),
          datasets: [
            {
              label: 'Initial investment',
              data: list.map((item) =>
                Number(convertFromUsd(item.initial_cost || 0, fxRate).toFixed(2))
              ),
              backgroundColor: '#dbe3f8',
              borderRadius: 6,
              barPercentage: 0.65,
            },
            {
              label: 'Current value',
              data: list.map((item) =>
                Number(convertFromUsd(item.current_value || 0, fxRate).toFixed(2))
              ),
              backgroundColor: '#2452f0',
              borderRadius: 6,
              barPercentage: 0.65,
            },
          ],
        }
      : {
          labels: list.map((item) => `${item.asset_name} (${item.symbol})`),
          datasets: [
            {
              label: 'Return %',
              data: list.map((item) => Number(item.profit_loss_percent || 0)),
              backgroundColor: list.map((item) =>
                Number(item.profit_loss_percent || 0) >= 0 ? '#10b981' : '#ef4444'
              ),
              borderRadius: 6,
              barPercentage: 0.45,
            },
          ],
        };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: barMode === 'value',
        position: 'top',
        align: 'end',
        labels: { boxWidth: 10, usePointStyle: true, pointStyle: 'circle' },
      },
      tooltip: {
        callbacks: {
          label: (ctx) =>
            barMode === 'value'
              ? `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y, baseCurrency)}`
              : `${ctx.dataset.label}: ${formatPercent(ctx.parsed.y)}`,
        },
      },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: {
          callback: (val) =>
            barMode === 'value' ? `${currencyMeta.symbol}${val}` : `${val}%`,
        },
      },
    },
  };

  return (
    <div className="row g-4 mb-4">
      <div className="col-12 col-lg-5">
        <div className="card ft-card p-4 h-100">
          <div className="d-flex justify-content-between align-items-start mb-3">
            <div>
              <h6 className="fw-bold mb-1">Asset allocation</h6>
              <p className="text-muted small mb-0">Distribution by current value ({baseCurrency})</p>
            </div>
            <span className="text-muted">
              <i className="bi bi-pie-chart"></i>
            </span>
          </div>

          {list.length === 0 ? (
            <div className="text-center text-muted py-5 my-auto">No holdings to visualize yet.</div>
          ) : (
            <div className="row align-items-center g-3 my-auto">
              <div className="col-sm-6">
                <div className="position-relative mx-auto" style={{ height: '210px', maxWidth: '210px' }}>
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                  <div className="ft-doughnut-center">
                    <span className="ft-xs text-muted">Total assets</span>
                    <span className="fs-3 fw-bold text-dark lh-1 my-1">
                      {String(list.length).padStart(2, '0')}
                    </span>
                    <span className="ft-xs text-muted">in your portfolio</span>
                  </div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="d-flex flex-column gap-3">
                  {list.slice(0, 5).map((item, idx) => {
                    const convertedVal = convertFromUsd(item.current_value || 0, fxRate);
                    const share = totalValue > 0 ? (convertedVal / totalValue) * 100 : 0;
                    return (
                      <div key={item.id || item.symbol} className="d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2">
                          <span
                            className="ft-legend-dot"
                            style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                          ></span>
                          <div className="lh-sm">
                            <div className="fw-semibold small text-dark">{item.asset_name}</div>
                            <div className="ft-xs text-muted">{formatCurrency(convertedVal, baseCurrency)}</div>
                          </div>
                        </div>
                        <span className="small fw-semibold text-dark">{share.toFixed(1)}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="col-12 col-lg-7">
        <div className="card ft-card p-4 h-100">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
            <div>
              <h6 className="fw-bold mb-1">Investment performance</h6>
              <p className="text-muted small mb-0">Initial cost vs. current value ({baseCurrency})</p>
            </div>
            <div className="btn-group btn-group-sm" role="group" aria-label="Chart display mode">
              <button
                type="button"
                className={`btn ${barMode === 'value' ? 'btn-light border fw-semibold' : 'btn-outline-light text-muted border'}`}
                onClick={() => setBarMode('value')}
              >
                Value
              </button>
              <button
                type="button"
                className={`btn ${barMode === 'percent' ? 'btn-light border fw-semibold' : 'btn-outline-light text-muted border'}`}
                onClick={() => setBarMode('percent')}
              >
                Return %
              </button>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="text-center text-muted py-5 my-auto">Add assets to compare cost vs. current value.</div>
          ) : (
            <div style={{ height: '240px' }}>
              <Bar data={barData} options={barOptions} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
