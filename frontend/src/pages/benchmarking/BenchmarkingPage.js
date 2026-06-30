import React, { useEffect, useState, useMemo } from 'react';
import { Search, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import api from '../../services/api';
import { Card, CardHeader, CardBody } from '../../components/common/Card';

function fmtZAR(n) {
  return `R ${Number(n).toLocaleString('en-ZA')}`;
}

function vsMarketBadge(our, median) {
  if (!median) return null;
  const pct = (((our - median) / median) * 100).toFixed(1);
  const above = our >= median;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: above ? '#d1e7dd' : '#f8d7da',
      color: above ? '#0a3622' : '#842029',
      padding: '2px 8px', borderRadius: 12, fontSize: 12, fontWeight: 600,
    }}>
      {above ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
      {above ? '+' : ''}{pct}%
    </span>
  );
}

function SummaryCard({ icon, label, value, color }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 20, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ background: color + '20', color, borderRadius: 8, padding: 10 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{label}</div>
      </div>
    </div>
  );
}

function PercentileChart({ row }) {
  const min = row.p25 * 0.85;
  const max = row.p90 * 1.10;
  const range = max - min;
  const toPos = (v) => `${Math.max(0, Math.min(100, ((v - min) / range) * 100)).toFixed(1)}%`;

  const markers = [
    { label: 'P25', value: row.p25, color: '#94a3b8' },
    { label: 'P50', value: row.p50, color: '#3182ce' },
    { label: 'P75', value: row.p75, color: '#22c55e' },
    { label: 'P90', value: row.p90, color: '#f59e0b' },
    { label: 'Ours', value: row.our_avg, color: row.our_avg >= row.p50 ? '#22c55e' : '#e53e3e', isOurs: true },
  ].sort((a, b) => a.value - b.value);

  return (
    <div style={{ padding: '20px 24px', background: '#f7fafc', borderTop: '1px solid #e2e8f0' }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Salary vs Market — {row.job_title}</h4>
      <div style={{ position: 'relative', height: 56, marginBottom: 24 }}>
        {/* Track */}
        <div style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 6, background: '#e2e8f0', borderRadius: 4 }} />
        {/* Range fill P25–P75 */}
        <div style={{
          position: 'absolute', top: 24, height: 6, borderRadius: 4,
          left: toPos(row.p25), right: `${(100 - parseFloat(toPos(row.p75))).toFixed(1)}%`,
          background: '#3182ce40',
        }} />
        {/* Markers */}
        {markers.map((m) => (
          <div key={m.label} style={{ position: 'absolute', left: toPos(m.value), transform: 'translateX(-50%)' }}>
            <div style={{
              width: m.isOurs ? 14 : 10,
              height: m.isOurs ? 14 : 10,
              borderRadius: '50%',
              background: m.color,
              border: m.isOurs ? `2px solid ${m.color}` : 'none',
              marginTop: m.isOurs ? 19 : 21,
              boxShadow: m.isOurs ? `0 0 0 3px ${m.color}40` : 'none',
            }} />
          </div>
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'P25', value: row.p25, color: '#94a3b8' },
          { label: 'P50 (Median)', value: row.p50, color: '#3182ce' },
          { label: 'P75', value: row.p75, color: '#22c55e' },
          { label: 'P90', value: row.p90, color: '#f59e0b' },
          { label: 'Our Average', value: row.our_avg, color: row.our_avg >= row.p50 ? '#22c55e' : '#e53e3e' },
        ].map((m) => (
          <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: m.color }} />
            <span style={{ color: 'var(--text-muted)' }}>{m.label}:</span>
            <span style={{ fontWeight: 600 }}>{fmtZAR(m.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const INDUSTRIES = ['All Industries', 'Technology', 'Finance', 'General'];
const REGIONS = ['All Regions', 'Gauteng', 'Western Cape', 'KwaZulu-Natal'];

export default function BenchmarkingPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All Industries');
  const [region, setRegion] = useState('All Regions');
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.get('/benchmarking');
        setData(res.data.data || res.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = useMemo(() => {
    return data.filter((row) => {
      const matchSearch = !search || row.job_title.toLowerCase().includes(search.toLowerCase());
      const matchIndustry = industry === 'All Industries' || row.industry === industry;
      const matchRegion = region === 'All Regions' || row.region === region;
      return matchSearch && matchIndustry && matchRegion;
    });
  }, [data, search, industry, region]);

  const belowMarket = data.filter((r) => r.our_avg < r.p50).length;
  const aboveMarket = data.filter((r) => r.our_avg > r.p50).length;
  const atMarket = data.filter((r) => r.our_avg === r.p50).length;

  const selectedRow = data.find((r) => r.id === selectedId);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Salary Benchmarking</h1>
        <p style={{ color: 'var(--text-muted)' }}>Compare compensation against market data</p>
      </div>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
        <SummaryCard icon={<TrendingDown size={20} />} label="Roles Below Market" value={belowMarket} color="#e53e3e" />
        <SummaryCard icon={<TrendingUp size={20} />} label="Roles Above Market" value={aboveMarket} color="#22c55e" />
        <SummaryCard icon={<Minus size={20} />} label="At Market" value={atMarket} color="#3182ce" />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search job title…"
            style={{ paddingLeft: 32, width: 220 }}
          />
        </div>
        <select value={industry} onChange={(e) => setIndustry(e.target.value)} style={{ width: 160 }}>
          {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
        </select>
        <select value={region} onChange={(e) => setRegion(e.target.value)} style={{ width: 160 }}>
          {REGIONS.map((r) => <option key={r}>{r}</option>)}
        </select>
      </div>

      {/* Results table */}
      <Card>
        <CardHeader title={`Benchmark Data (${filtered.length} results)`} />
        <CardBody style={{ padding: 0 }}>
          {loading ? (
            <p style={{ padding: 20, color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <>
              <table>
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Industry</th>
                    <th>Region</th>
                    <th style={{ textAlign: 'right' }}>P25</th>
                    <th style={{ textAlign: 'right' }}>Median (P50)</th>
                    <th style={{ textAlign: 'right' }}>P75</th>
                    <th style={{ textAlign: 'right' }}>P90</th>
                    <th style={{ textAlign: 'right' }}>Our Avg</th>
                    <th>vs Market</th>
                    <th>Source</th>
                    <th style={{ textAlign: 'right' }}>Year</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => (
                    <React.Fragment key={row.id}>
                      <tr
                        onClick={() => setSelectedId(selectedId === row.id ? null : row.id)}
                        style={{ cursor: 'pointer', background: selectedId === row.id ? '#ebf8ff' : undefined }}
                      >
                        <td style={{ fontWeight: 500, color: 'var(--accent)' }}>{row.job_title}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{row.industry}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{row.region}</td>
                        <td style={{ textAlign: 'right', fontSize: 13 }}>{fmtZAR(row.p25)}</td>
                        <td style={{ textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{fmtZAR(row.p50)}</td>
                        <td style={{ textAlign: 'right', fontSize: 13 }}>{fmtZAR(row.p75)}</td>
                        <td style={{ textAlign: 'right', fontSize: 13 }}>{fmtZAR(row.p90)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600 }}>{fmtZAR(row.our_avg)}</td>
                        <td>{vsMarketBadge(row.our_avg, row.p50)}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{row.source}</td>
                        <td style={{ textAlign: 'right', color: 'var(--text-muted)', fontSize: 13 }}>{row.year}</td>
                      </tr>
                      {selectedId === row.id && (
                        <tr>
                          <td colSpan={11} style={{ padding: 0 }}>
                            <PercentileChart row={row} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={11} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                        No results found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {filtered.length > 0 && (
                <div style={{ padding: '8px 16px', color: 'var(--text-muted)', fontSize: 12, borderTop: '1px solid #e2e8f0' }}>
                  Click a row to view percentile detail
                </div>
              )}
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
