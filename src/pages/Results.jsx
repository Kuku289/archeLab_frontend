// ====================================================================
// Results Page - Enhanced Market Research Analysis
// Deep explanations + informative UI for ArcheLab
// ====================================================================
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById } from '../services/researchService';
import { MarketSizeFunnel, SuccessProbabilityGauge, RiskScoreGauge, CompetitionChart } from '../components/Charts';
import ProjectChat from '../components/Projectchat';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// ArcheLab official colors
const C = {
  teal: '#1a5f7a',
  gold: '#d4a574',
  tealDark: '#134e5e',
  goldLight: '#e6c9a8',
  goldDark: '#b89464',
  tealLight: '#2a7a94',
  tealBg: '#f0f7fa',
  goldBg: '#fdf6ee',
  gray50: '#f9fafb',
};

// ─── Reusable Info Tooltip ─────────────────────────────────────────────────────
const InfoTooltip = ({ text }) => {
  const [show, setShow] = useState(false);
  return (
    <span className="relative inline-block ml-1">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="w-4 h-4 rounded-full text-white text-xs font-bold inline-flex items-center justify-center cursor-help"
        style={{ backgroundColor: C.tealLight, fontSize: '10px' }}
      >?</button>
      {show && (
        <div className="absolute z-50 bottom-6 left-1/2 -translate-x-1/2 w-56 p-3 rounded-lg shadow-xl text-xs text-gray-700 leading-relaxed pointer-events-none"
          style={{ backgroundColor: '#fff', border: `1px solid ${C.goldLight}` }}>
          {text}
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45"
            style={{ backgroundColor: '#fff', borderRight: `1px solid ${C.goldLight}`, borderBottom: `1px solid ${C.goldLight}` }} />
        </div>
      )}
    </span>
  );
};

// ─── Section Header ────────────────────────────────────────────────────────────
const SectionHeader = ({ icon, title, subtitle }) => (
  <div className="flex items-start gap-3 mb-6">
    <div className="text-3xl">{icon}</div>
    <div>
      <h3 className="text-xl font-bold" style={{ color: C.teal }}>{title}</h3>
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);

// ─── Explainer Box ─────────────────────────────────────────────────────────────
const ExplainerBox = ({ children, type = 'info' }) => {
  const styles = {
    info:    { bg: C.tealBg,  border: C.tealLight, icon: 'ℹ️' },
    tip:     { bg: C.goldBg,  border: C.gold,       icon: '💡' },
    warning: { bg: '#fff8f0', border: '#f5a623',    icon: '⚠️' },
    success: { bg: '#f0faf4', border: '#34a853',    icon: '✅' },
  };
  const s = styles[type];
  return (
    <div className="flex gap-3 p-4 rounded-lg mb-4 text-sm leading-relaxed"
      style={{ backgroundColor: s.bg, border: `1px solid ${s.border}` }}>
      <span className="text-base flex-shrink-0">{s.icon}</span>
      <div className="text-gray-700">{children}</div>
    </div>
  );
};

// ─── Metric Card ───────────────────────────────────────────────────────────────
const MetricCard = ({ label, value, subtext, tooltip, accent, large }) => (
  <div className="rounded-xl p-5 bg-white shadow-sm border" style={{ borderColor: C.goldLight }}>
    <div className="flex items-center justify-between mb-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
        {label}
        {tooltip && <InfoTooltip text={tooltip} />}
      </p>
      {accent && (
        <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
          style={{ backgroundColor: accent.bg, color: accent.color }}>
          {accent.label}
        </span>
      )}
    </div>
    <p className={`font-bold mt-1 ${large ? 'text-3xl' : 'text-xl'}`} style={{ color: C.teal }}>
      {value}
    </p>
    {subtext && <p className="text-xs text-gray-500 mt-1">{subtext}</p>}
  </div>
);

// ─── Score Bar ─────────────────────────────────────────────────────────────────
const ScoreBar = ({ label, value, max = 100, color, tooltip }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-gray-600">
          {label}
          {tooltip && <InfoTooltip text={tooltip} />}
        </span>
        <span className="text-sm font-bold" style={{ color }}>{value}/{max}</span>
      </div>
      <div className="h-2.5 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
};

// ─── Tag ───────────────────────────────────────────────────────────────────────
const Tag = ({ label, color = C.teal }) => (
  <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full mr-2 mb-2"
    style={{ backgroundColor: color + '18', color }}>
    {label}
  </span>
);

// ─── Funding Card ─────────────────────────────────────────────────────────────
const FundingCard = ({ item, type }) => {
  const typeConfig = {
    Grant:       { icon: '🎁', color: '#059669', bg: '#f0faf4', label: 'Grant' },
    Loan:        { icon: '🏦', color: '#2563eb', bg: '#eff6ff', label: 'Loan' },
    Investment:  { icon: '💼', color: '#7c3aed', bg: '#f5f3ff', label: 'Investment' },
    Competition: { icon: '🏆', color: '#d97706', bg: '#fffbeb', label: 'Competition' },
  };
  const cfg = typeConfig[type] || typeConfig.Grant;
  return (
    <div className="rounded-xl p-5 bg-white shadow-sm border hover:shadow-md transition-shadow"
      style={{ borderColor: C.goldLight }}>
      <div className="flex items-start justify-between mb-3">
        <span className="text-2xl">{cfg.icon}</span>
        <span className="text-xs font-bold px-2 py-1 rounded-full"
          style={{ backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
      </div>
      <h5 className="font-bold text-gray-800 mb-1">{item.name}</h5>
      <p className="text-xs text-gray-500 mb-3">
        {item.provider || item.investor || item.organizer}
      </p>
      <div className="space-y-1 text-sm text-gray-600 mb-4">
        <p><span className="font-semibold">Amount: </span>{item.amount || item.typicalAmount || item.prize}</p>
        {item.interestRate && item.interestRate !== 'N/A' && (
          <p><span className="font-semibold">Interest Rate: </span>{item.interestRate}</p>
        )}
        {item.deadline && item.deadline !== 'Rolling' && (
          <p><span className="font-semibold">Deadline: </span>{item.deadline}</p>
        )}
      </div>
      {item.description && (
        <p className="text-xs text-gray-500 mb-4 leading-relaxed">{item.description}</p>
      )}
      {item.eligibility && (
        <div className="text-xs p-2 rounded-lg mb-3" style={{ backgroundColor: C.tealBg, color: C.tealDark }}>
          <span className="font-semibold">Eligibility: </span>{item.eligibility}
        </div>
      )}
      {item.applicationLink && (
        <a href={item.applicationLink} target="_blank" rel="noopener noreferrer"
          className="inline-block w-full text-center px-4 py-2 rounded-lg text-white font-semibold text-sm transition"
          style={{ backgroundColor: C.teal }}>
          Apply / Learn More →
        </a>
      )}
    </div>
  );
};

// ─── Competitor Badge ─────────────────────────────────────────────────────────
const CompetitorBadge = ({ name, index }) => {
  const colors = [C.teal, C.tealLight, C.gold, '#7c3aed', '#059669'];
  const c = colors[index % colors.length];
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-white shadow-sm border"
      style={{ borderLeft: `4px solid ${c}`, borderTop: `1px solid ${C.goldLight}`, borderRight: `1px solid ${C.goldLight}`, borderBottom: `1px solid ${C.goldLight}` }}>
      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
        style={{ backgroundColor: c }}>
        {index + 1}
      </div>
      <span className="font-medium text-gray-700">{name}</span>
    </div>
  );
};

// ─── Risk / Success Interpretation ────────────────────────────────────────────
const getRiskLabel = (score) => {
  if (score <= 30) return { label: 'Low Risk', color: '#059669', bg: '#f0faf4' };
  if (score <= 60) return { label: 'Moderate Risk', color: '#d97706', bg: '#fffbeb' };
  return { label: 'High Risk', color: '#dc2626', bg: '#fff1f1' };
};

const getSuccessLabel = (score) => {
  if (score >= 70) return { label: 'Strong Potential', color: '#059669', bg: '#f0faf4' };
  if (score >= 50) return { label: 'Good Potential', color: '#2563eb', bg: '#eff6ff' };
  return { label: 'Moderate Potential', color: '#d97706', bg: '#fffbeb' };
};

const getCompetitionColor = (level) => {
  const map = { Low: '#059669', Moderate: '#2563eb', High: '#d97706', 'Very High': '#dc2626' };
  return map[level] || C.teal;
};

const fmt = (n) => n ? `GHS ${Number(n).toLocaleString()}` : 'N/A';
const fmtM = (n) => {
  if (!n) return 'N/A';
  if (n >= 1e6) return `GHS ${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `GHS ${(n / 1e3).toFixed(1)}K`;
  return `GHS ${n.toLocaleString()}`;
};

// ══════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const Results = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true);
        const response = await getProjectById(id);
        if (response.success) setProject(response.data);
      } catch (err) {
        setError('Failed to load project details');
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  // ── PDF Export ────────────────────────────────────────────────────────────
  const handleExportPDF = () => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      const W = doc.internal.pageSize.width;
      const H = doc.internal.pageSize.height;
      const M = 18;
      const IW = W - M * 2;
      let y = 0;

      const TEAL  = [26,  95,  122];
      const TEALD = [19,  78,  94];
      const GOLD  = [212, 165, 116];
      const GOLDD = [184, 148, 100];
      const WHITE = [255, 255, 255];
      const BLACK = [30,  30,  30];
      const GRAY  = [120, 120, 120];
      const LGRAY = [240, 242, 244];
      const GREEN = [5,   150, 105];
      const AMBER = [217, 119,  6];
      const RED   = [220,  38,  38];

      const needPage = (space = 30) => {
        if (y + space > H - 20) { addFooter(); doc.addPage(); addBorder(); y = M + 8; }
      };

      const setFont = (size, style = 'normal', color = BLACK) => {
        doc.setFontSize(size);
        doc.setFont(undefined, style);
        doc.setTextColor(...color);
      };

      const addBorder = () => {
        doc.setDrawColor(...TEAL);
        doc.setLineWidth(0.6);
        doc.rect(8, 8, W - 16, H - 16);
        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.3);
        doc.rect(10, 10, W - 20, H - 20);
      };

      const sectionBanner = (title, icon = '') => {
        needPage(18);
        doc.setFillColor(...TEAL);
        doc.rect(M, y, IW, 10, 'F');
        doc.setFillColor(...GOLD);
        doc.rect(M, y + 10, IW, 1.2, 'F');
        setFont(11, 'bold', WHITE);
        doc.text(`${icon}  ${title}`, M + 4, y + 7);
        y += 16;
      };

      const bodyText = (text, indent = 0, color = BLACK, size = 9) => {
        setFont(size, 'normal', color);
        const lines = doc.splitTextToSize(text, IW - indent - 4);
        lines.forEach(line => {
          needPage(6);
          doc.text(line, M + indent + 2, y);
          y += 5;
        });
        y += 1;
      };

      const scoreBar = (label, value, max, color, py) => {
        setFont(8.5, 'normal', GRAY);
        doc.text(label, M + 2, py);
        setFont(8.5, 'bold', color);
        doc.text(`${value}/${max}`, W - M - 14, py);
        const barW = IW - 16;
        const barX = M + 2;
        doc.setFillColor(...LGRAY);
        doc.roundedRect(barX, py + 1.5, barW, 3.5, 1.5, 1.5, 'F');
        doc.setFillColor(...color);
        const fill = Math.max(2, (value / max) * barW);
        doc.roundedRect(barX, py + 1.5, fill, 3.5, 1.5, 1.5, 'F');
        return py + 10;
      };

      const addFooter = () => {
        const pg = doc.internal.getCurrentPageInfo().pageNumber;
        const total = doc.internal.pages.length - 1;
        setFont(7.5, 'normal', GRAY);
        doc.text(
          `ArcheLab Market Research Report  ·  ${project.businessIdea.substring(0, 40)}  ·  Page ${pg} of ${total}`,
          W / 2, H - 12, { align: 'center' }
        );
        doc.setDrawColor(...GOLD);
        doc.setLineWidth(0.3);
        doc.line(M, H - 15, W - M, H - 15);
      };

      const fmtGHS = (n) => {
        if (!n) return 'N/A';
        if (n >= 1e6) return `GHS ${(n / 1e6).toFixed(2)}M`;
        if (n >= 1e3) return `GHS ${(n / 1e3).toFixed(1)}K`;
        return `GHS ${Number(n).toLocaleString()}`;
      };

      const riskColor  = (r) => r <= 30 ? GREEN : r <= 60 ? AMBER : RED;
      const succColor  = (s) => s >= 70 ? GREEN : s >= 50 ? TEAL  : AMBER;
      const riskLabel  = (r) => r <= 30 ? 'Low Risk' : r <= 60 ? 'Moderate Risk' : 'High Risk';
      const succLabel  = (s) => s >= 70 ? 'Strong Potential' : s >= 50 ? 'Good Potential' : 'Moderate Potential';
      const compColor  = (l) => ({ Low: GREEN, Moderate: TEAL, High: AMBER, 'Very High': RED }[l] || TEAL);
      const trendColor = (t) => ({ Growing: GREEN, Stable: TEAL, Declining: RED }[t] || TEAL);

      const ma = project.marketAnalysis     || {};
      const ca = project.competitorAnalysis || {};
      const ta = project.trendAnalysis      || {};
      const ai = project.aiInsights         || {};
      const fo = project.fundingOpportunities;
      const dateStr = new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' });

      // ════════════════════════════════════════════════════════════════════
      // PAGE 1 — COVER
      // ════════════════════════════════════════════════════════════════════
      addBorder();
      doc.setFillColor(...TEAL);
      doc.rect(0, 0, W, 72, 'F');
      doc.setFillColor(...GOLD);
      doc.rect(0, 72, W, 3, 'F');
      setFont(26, 'bold', WHITE);
      doc.text('ArcheLab', W / 2, 28, { align: 'center' });
      setFont(11, 'normal', [212, 192, 160]);
      doc.text('AI-Powered Market Research Platform', W / 2, 38, { align: 'center' });
      doc.setFillColor(...GOLD);
      doc.roundedRect(W / 2 - 32, 44, 64, 12, 3, 3, 'F');
      setFont(9.5, 'bold', TEALD);
      doc.text('MARKET RESEARCH REPORT', W / 2, 52, { align: 'center' });
      y = 88;
      doc.setFillColor(...LGRAY);
      doc.roundedRect(M, y, IW, 28, 3, 3, 'F');
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.8);
      doc.line(M, y, M, y + 28);
      setFont(14, 'bold', TEAL);
      const ideaLines = doc.splitTextToSize(project.businessIdea, IW - 12);
      doc.text(ideaLines, M + 6, y + 10);
      y += 36;
      const metaItems = [
        ['Industry',      project.industry],
        ['Target Market', project.targetMarket],
        ['Location',      project.location],
        ['Report Date',   dateStr],
        ['Status',        project.status?.toUpperCase() || 'COMPLETED'],
      ];
      metaItems.forEach(([label, val], i) => {
        const col = i % 2 === 0 ? M : W / 2 + 5;
        const row = Math.floor(i / 2);
        const ry = y + row * 11;
        setFont(7.5, 'bold', GRAY);
        doc.text(label.toUpperCase(), col, ry);
        setFont(9, 'normal', BLACK);
        doc.text(String(val), col, ry + 4.5);
      });
      y += Math.ceil(metaItems.length / 2) * 11 + 8;
      doc.setFillColor(...TEAL);
      doc.roundedRect(M, y, IW, 7, 2, 2, 'F');
      setFont(8, 'bold', WHITE);
      doc.text('KEY FINDINGS SNAPSHOT', W / 2, y + 5, { align: 'center' });
      y += 11;
      const kpis = [
        { label: 'Success Probability', value: `${ai.successProbability || 0}%`,  sub: succLabel(ai.successProbability), color: succColor(ai.successProbability) },
        { label: 'Risk Score',          value: `${ai.riskScore || 0}/100`,         sub: riskLabel(ai.riskScore),          color: riskColor(ai.riskScore)          },
        { label: 'Market Size (TAM)',   value: fmtGHS(ma.TAM),                     sub: `${ma.marketSize || '—'} market`, color: TEAL                              },
        { label: 'Competition',         value: ca.competitionLevel || '—',         sub: `${ca.competitorCount || 0} players`, color: compColor(ca.competitionLevel) },
      ];
      const boxW = (IW - 9) / 4;
      kpis.forEach((k, i) => {
        const bx = M + i * (boxW + 3);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(...k.color);
        doc.setLineWidth(0.4);
        doc.roundedRect(bx, y, boxW, 22, 2, 2, 'FD');
        doc.setFillColor(...k.color);
        doc.roundedRect(bx, y, boxW, 3, 2, 2, 'F');
        setFont(11, 'bold', k.color);
        doc.text(k.value, bx + boxW / 2, y + 13, { align: 'center' });
        setFont(6.5, 'normal', GRAY);
        doc.text(k.label, bx + boxW / 2, y + 8, { align: 'center' });
        doc.text(k.sub,   bx + boxW / 2, y + 18, { align: 'center' });
      });
      y += 28;
      if (ai.summary) {
        doc.setFillColor(...TEAL);
        doc.roundedRect(M, y, IW, 6, 2, 2, 'F');
        setFont(8, 'bold', WHITE);
        doc.text('AI MARKET SUMMARY', W / 2, y + 4.2, { align: 'center' });
        y += 10;
        doc.setFillColor(240, 247, 250);
        const sumLines = doc.splitTextToSize(ai.summary, IW - 8);
        const sumH = sumLines.length * 5 + 8;
        doc.roundedRect(M, y, IW, sumH, 2, 2, 'F');
        doc.setDrawColor(...TEAL);
        doc.setLineWidth(0.6);
        doc.line(M, y, M, y + sumH);
        setFont(9, 'normal', BLACK);
        sumLines.forEach((l, i) => doc.text(l, M + 5, y + 6 + i * 5));
        y += sumH + 6;
      }
      setFont(7, 'italic', GRAY);
      doc.text(
        'This report is confidential and prepared exclusively for the project owner. Data is based on AI analysis and market estimates.',
        W / 2, H - 22, { align: 'center' }
      );
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 2 — TABLE OF CONTENTS
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      setFont(18, 'bold', TEAL);
      doc.text('Table of Contents', M, y); y += 4;
      doc.setFillColor(...GOLD);
      doc.rect(M, y, IW, 1, 'F'); y += 8;
      const tocItems = [
        ['1', 'Executive Summary',        '3'],
        ['2', 'Market Size Analysis',     '4'],
        ['3', 'Competitor Analysis',      '5'],
        ['4', 'Market Trend Analysis',    '6'],
        ['5', 'AI Insights & Scores',     '7'],
        ['6', 'AI Recommendations',       '8'],
        ['7', 'Funding Opportunities',    '9'],
        ['8', 'Executive Action Plan',   '10'],
        ['9', 'Sources & Methodology',   '11'],  // NEW
      ];
      tocItems.forEach(([num, title, pg], i) => {
        const ty = y + i * 13;
        doc.setFillColor(i % 2 === 0 ? 248 : 255, i % 2 === 0 ? 250 : 255, i % 2 === 0 ? 252 : 255);
        doc.rect(M, ty - 4, IW, 12, 'F');
        doc.setFillColor(...TEAL);
        doc.circle(M + 5, ty + 2, 3.5, 'F');
        setFont(8, 'bold', WHITE);
        doc.text(num, M + 5, ty + 3, { align: 'center' });
        setFont(10, 'normal', BLACK);
        doc.text(title, M + 14, ty + 3);
        doc.setDrawColor(...LGRAY);
        doc.setLineWidth(0.3);
        doc.setLineDashPattern([1, 1], 0);
        doc.line(M + 14 + doc.getTextWidth(title) + 3, ty + 2, W - M - 14, ty + 2);
        doc.setLineDashPattern([], 0);
        setFont(9, 'bold', TEAL);
        doc.text(`p.${pg}`, W - M - 2, ty + 3, { align: 'right' });
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 3 — EXECUTIVE SUMMARY
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('1. EXECUTIVE SUMMARY', '📋');
      bodyText(`This report presents a comprehensive market research analysis for the business idea: "${project.businessIdea}". The analysis was conducted using AI-powered market intelligence, Google Trends data (Ghana), and competitive benchmarking specific to the Ghanaian business environment.`, 0, BLACK, 9.5);
      y += 2;
      if (ai.summary) {
        doc.setFillColor(240, 247, 250);
        const sl = doc.splitTextToSize(ai.summary, IW - 8);
        const sh = sl.length * 5 + 8;
        doc.roundedRect(M, y, IW, sh, 2, 2, 'F');
        doc.setFillColor(...TEAL);
        doc.rect(M, y, 2.5, sh, 'F');
        setFont(9, 'normal', BLACK);
        sl.forEach((l, i) => doc.text(l, M + 6, y + 6 + i * 5));
        y += sh + 8;
      }
      setFont(10, 'bold', TEAL);
      doc.text('Performance Scores', M + 2, y); y += 6;
      y = scoreBar('Success Probability', ai.successProbability || 0, 100, succColor(ai.successProbability), y);
      y = scoreBar('Risk Score (lower is better)', ai.riskScore || 0, 100, riskColor(ai.riskScore), y);
      y = scoreBar('Market Trend Score', ta.trendScore || 0, 100, TEAL, y);
      y += 2;
      const riskInterp = ai.riskScore <= 30 ? 'Low risk — market conditions are favourable for entry.' : ai.riskScore <= 60 ? 'Moderate risk — success depends on strong execution and differentiation.' : 'High risk — careful validation and a niche strategy are strongly recommended.';
      const succInterp = ai.successProbability >= 70 ? 'Strong market potential. The fundamentals — market size, growth, and competition — are working in your favour.' : ai.successProbability >= 50 ? 'Good potential with identifiable challenges. Early customer validation is key.' : 'Moderate potential. A highly targeted niche approach is advisable before major investment.';
      autoTable(doc, {
        startY: y,
        head: [['Score', 'Value', 'Rating', 'Interpretation']],
        body: [
          ['Success Probability', `${ai.successProbability || 0}%`, succLabel(ai.successProbability), succInterp],
          ['Risk Score',          `${ai.riskScore || 0}/100`,       riskLabel(ai.riskScore),          riskInterp],
          ['Market Trend',        `${ta.trendScore || 0}/100`,      ta.trendDirection || 'Stable',    `Market interest in ${project.industry} is ${(ta.trendDirection || 'Stable').toLowerCase()} in Ghana.`],
          ['Competition',         ca.competitionLevel || '—',       `${ca.competitorCount || 0} players`, `${ca.competitionLevel} competition in the ${project.industry} sector.`],
        ],
        theme: 'grid',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5, textColor: BLACK },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        columnStyles: { 3: { cellWidth: 70 } },
        margin: { left: M, right: M },
      });
      y = doc.lastAutoTable.finalY + 6;
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 4 — MARKET SIZE ANALYSIS
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('2. MARKET SIZE ANALYSIS', '📈');
      bodyText('Market sizing estimates the revenue potential of your business using the TAM-SAM-SOM framework — the global standard used by investors and analysts to evaluate business opportunities.', 0, BLACK, 9.5);
      y += 4;
      const samPct = ma.TAM ? Math.round((ma.SAM / ma.TAM) * 100) : 0;
      const somPct = ma.SAM ? Math.round((ma.SOM / ma.SAM) * 100) : 0;
      const mktCards = [
        { label: 'TAM', full: 'Total Addressable Market',     value: fmtGHS(ma.TAM), pct: '100% of market',       desc: 'The full revenue opportunity if your product captured every possible customer in Ghana.', color: TEAL,        w: IW },
        { label: 'SAM', full: 'Serviceable Available Market', value: fmtGHS(ma.SAM), pct: `~${samPct}% of TAM`,  desc: `The portion you can realistically reach with your current model and channels.`,          color: [42,122,148], w: IW * 0.85 },
        { label: 'SOM', full: 'Serviceable Obtainable Market',value: fmtGHS(ma.SOM), pct: `~${somPct}% of SAM`,  desc: `Your realistic year-1 capture. This is your actual target revenue.`,                   color: GOLD,         w: IW * 0.65 },
      ];
      mktCards.forEach(card => {
        needPage(20);
        const cx = M + (IW - card.w) / 2;
        doc.setFillColor(...card.color);
        doc.roundedRect(cx, y, card.w, 17, 2, 2, 'F');
        setFont(10, 'bold', WHITE);
        doc.text(`${card.label} — ${card.full}`, cx + 5, y + 6);
        setFont(11, 'bold', WHITE);
        doc.text(card.value, cx + 5, y + 13);
        setFont(8, 'normal', [220, 235, 240]);
        doc.text(card.pct, cx + card.w - 5, y + 13, { align: 'right' });
        y += 20;
        setFont(8, 'normal', GRAY);
        const dl = doc.splitTextToSize(card.desc, IW - 8);
        dl.forEach(l => { doc.text(l, M + (IW - card.w) / 2 + 3, y); y += 4.5; });
        y += 4;
      });
      y += 2;
      autoTable(doc, {
        startY: y,
        head: [['Metric', 'Value', 'What This Means For Your Business']],
        body: [
          ['TAM', fmtGHS(ma.TAM), `Your industry in Ghana is worth ${fmtGHS(ma.TAM)} in total annual revenue. This is your ceiling.`],
          ['SAM', fmtGHS(ma.SAM), `You can realistically target ${fmtGHS(ma.SAM)} (${samPct}% of TAM) based on your model and reach.`],
          ['SOM', fmtGHS(ma.SOM), `A realistic first-year revenue target is ${fmtGHS(ma.SOM)} (${somPct}% of SAM). Use this for financial projections.`],
          ['Market Size',     ma.marketSize  || 'N/A', ma.marketSize === 'Large' ? 'A large market gives room to grow and attracts investor interest.' : ma.marketSize === 'Medium' ? 'A medium market is manageable for a startup with focused targeting.' : 'A smaller market calls for high margins and tight niche focus.'],
          ['Growth Rate',     ma.growthRate  || 'N/A', 'Higher growth means more new customers every year — easier to grow even with modest market share.'],
          ['Trend Direction', ta.trendDirection || 'N/A', ta.trendDirection === 'Growing' ? 'Positive signal — demand is actively increasing in Ghana right now.' : ta.trendDirection === 'Declining' ? 'Caution — search interest is falling. Investigate before committing.' : 'Stable demand. Plan for steady, not explosive, growth.'],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 2: { cellWidth: 95 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 5 — COMPETITOR ANALYSIS
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('3. COMPETITOR ANALYSIS', '⚔️');
      bodyText(`Understanding your competition helps you identify market gaps, set pricing, and build your differentiation strategy. The ${project.industry} sector in Ghana currently has approximately ${ca.competitorCount || 0} active competitors.`, 0, BLACK, 9.5);
      y += 4;
      const cl = ca.competitionLevel || 'Unknown';
      const cc = compColor(cl);
      doc.setFillColor(...cc);
      doc.roundedRect(M, y, IW, 14, 2, 2, 'F');
      setFont(13, 'bold', WHITE);
      doc.text(`${cl} Competition`, W / 2, y + 9, { align: 'center' });
      y += 18;
      const compInterp = {
        Low:       'Low competition may indicate an untapped opportunity or an unproven market. Validate whether demand exists before scaling.',
        Moderate:  'Moderate competition confirms market demand while leaving room for new entrants. Focus on a clear differentiator to capture share.',
        High:      'High competition requires a sharp value proposition, niche targeting, or a structural advantage in cost, distribution, or technology.',
        'Very High':'A saturated market demands breakthrough differentiation. Consider finding an underserved sub-segment within the broader market.',
      };
      bodyText(compInterp[cl] || 'Assess the market carefully before entry.', 0, BLACK, 9);
      y += 2;
      if (ca.topCompetitors && ca.topCompetitors.length > 0) {
        setFont(10, 'bold', TEAL);
        doc.text('Identified Key Competitors', M + 2, y); y += 5;
        autoTable(doc, {
          startY: y,
          head: [['#', 'Competitor Name', 'Suggested Research Action']],
          body: ca.topCompetitors.map((comp, i) => [String(i + 1), comp, 'Visit website · Check social media reviews · Note pricing and gaps in offering']),
          theme: 'grid',
          headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
          bodyStyles: { fontSize: 8 },
          columnStyles: { 0: { cellWidth: 10 }, 2: { cellWidth: 85, fontStyle: 'italic', textColor: [100,100,100] } },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          margin: { left: M, right: M },
        });
        y = doc.lastAutoTable.finalY + 8;
      }
      sectionBanner('COMPETITIVE STRATEGY RECOMMENDATIONS', '💡');
      autoTable(doc, {
        startY: y,
        head: [['Strategy', 'Why It Works in Ghana', 'How to Execute']],
        body: [
          ['Differentiate on service quality', 'Customer service is a key differentiator in Ghanaian markets where trust drives decisions.', 'Respond fast, deliver reliably, follow up after every sale.'],
          ['Target an underserved sub-segment', 'Existing players often overlook specific demographics, regions, or use-cases.', `Focus on one specific segment within ${project.targetMarket} that competitors ignore.`],
          ['Build word-of-mouth early',         'Ghanaian markets are relationship-driven. Referrals outperform advertising.',              'Make your first 10 customers so happy they tell others. Incentivise referrals.'],
          ['Leverage digital channels',         'Mobile penetration is high in Ghana. Digital presence builds credibility quickly.',          'Establish social media, Google Business profile, and a basic website from day one.'],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 1: { cellWidth: 60 }, 2: { cellWidth: 65 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 6 — TREND ANALYSIS
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('4. MARKET TREND ANALYSIS', '📡');
      bodyText('Trend data is sourced from Google Trends (Ghana) and reflects 12-month search interest for your industry and business idea keywords. This shows whether consumer demand is growing, stable, or declining.', 0, BLACK, 9.5);
      y += 4;
      const trendDir = ta.trendDirection || 'Stable';
      const trendC   = trendColor(trendDir);
      const trendIcon = trendDir === 'Growing' ? '↑ GROWING' : trendDir === 'Declining' ? '↓ DECLINING' : '→ STABLE';
      doc.setFillColor(...trendC);
      doc.roundedRect(M, y, IW, 16, 2, 2, 'F');
      setFont(14, 'bold', WHITE);
      doc.text(trendIcon, W / 2, y + 6.5, { align: 'center' });
      setFont(8, 'normal', [220, 235, 240]);
      doc.text(`Trend Score: ${ta.trendScore || 0} / 100  ·  Source: Google Trends Ghana`, W / 2, y + 12.5, { align: 'center' });
      y += 22;
      const tBarW = IW - 10;
      doc.setFillColor(...LGRAY);
      doc.roundedRect(M + 5, y, tBarW, 7, 2, 2, 'F');
      doc.setFillColor(...trendC);
      doc.roundedRect(M + 5, y, Math.max(4, (ta.trendScore / 100) * tBarW), 7, 2, 2, 'F');
      setFont(7.5, 'bold', WHITE);
      doc.text(`${ta.trendScore || 0}%`, M + 5 + Math.max(4, (ta.trendScore / 100) * tBarW) - 2, y + 5, { align: 'right' });
      y += 14;
      const dataPoints = ta.dataPoints || [];
      if (dataPoints.length > 3) {
        needPage(55);
        setFont(9, 'bold', TEAL);
        doc.text('12-Month Trend Chart (Ghana)', M + 2, y); y += 4;
        const chartX = M + 5, chartY = y, chartW = IW - 10, chartH = 40;
        doc.setFillColor(248, 250, 252);
        doc.rect(chartX, chartY, chartW, chartH, 'F');
        doc.setDrawColor(...LGRAY);
        doc.setLineWidth(0.3);
        [0, 25, 50, 75, 100].forEach(pct => {
          const gy = chartY + chartH - (pct / 100) * chartH;
          doc.line(chartX, gy, chartX + chartW, gy);
          setFont(6, 'normal', GRAY);
          doc.text(String(pct), chartX - 7, gy + 1.5);
        });
        const pts = dataPoints.map((d, i) => ({
          x: chartX + (i / (dataPoints.length - 1)) * chartW,
          y: chartY + chartH - ((d.value || 0) / 100) * chartH,
        }));
        doc.setDrawColor(...trendC);
        doc.setLineWidth(0.8);
        for (let i = 0; i < pts.length - 1; i++) {
          doc.line(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
        }
        doc.setFillColor(...trendC.map(v => Math.min(255, v + 140)));
        doc.setDrawColor(...trendC);
        doc.setLineWidth(0);
        pts.forEach((pt, i) => {
          if (i < pts.length - 1) {
            const np = pts[i + 1];
            doc.triangle(pt.x, pt.y, np.x, np.y, pt.x, chartY + chartH, 'F');
            doc.triangle(np.x, np.y, np.x, chartY + chartH, pt.x, chartY + chartH, 'F');
          }
        });
        pts.forEach((pt, i) => {
          if (i % Math.max(1, Math.floor(dataPoints.length / 8)) === 0 && dataPoints[i].date) {
            setFont(5.5, 'normal', GRAY);
            doc.text(dataPoints[i].date.substring(0, 6), pt.x, chartY + chartH + 4, { align: 'center' });
          }
        });
        y += chartH + 10;
      }
      autoTable(doc, {
        startY: y,
        head: [['Trend Metric', 'Value', 'What It Means']],
        body: [
          ['Direction',   trendDir,                    trendDir === 'Growing' ? 'Consumer interest is actively increasing. Good time to enter.' : trendDir === 'Declining' ? 'Demand is softening. Investigate seasonality vs structural decline.' : 'Stable demand. Growth will come from execution, not market tailwind.'],
          ['Trend Score', `${ta.trendScore || 0}/100`, ta.trendScore >= 70 ? 'High search interest — strong consumer awareness of this industry.' : ta.trendScore >= 40 ? 'Moderate interest — demand exists but may need marketing to grow.' : 'Low search activity — may require market education or a different keyword strategy.'],
          ['Data Source', 'Google Trends GH',          'Based on real search volume data from Ghana over the past 12 months.'],
        ],
        theme: 'grid',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 8 },
        columnStyles: { 2: { cellWidth: 95 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 7 — AI INSIGHTS & SCORES
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('5. AI INSIGHTS & SCORES', '🤖');
      bodyText('The following scores and insights were generated by ArcheLab\'s AI engine, trained on African market data and tuned specifically for the Ghanaian business environment.', 0, BLACK, 9.5);
      y += 4;
      const scoreCards = [
        { label: 'Success Probability', value: ai.successProbability || 0, max: 100, unit: '%',    color: succColor(ai.successProbability), badge: succLabel(ai.successProbability) },
        { label: 'Risk Score',          value: ai.riskScore || 0,          max: 100, unit: '/100', color: riskColor(ai.riskScore),          badge: riskLabel(ai.riskScore)          },
        { label: 'Trend Score',         value: ta.trendScore || 0,         max: 100, unit: '/100', color: TEAL,                             badge: ta.trendDirection || 'Stable'    },
      ];
      const scW = (IW - 6) / 3;
      scoreCards.forEach((sc, i) => {
        const sx = M + i * (scW + 3);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(...sc.color);
        doc.setLineWidth(0.5);
        doc.roundedRect(sx, y, scW, 28, 2, 2, 'FD');
        setFont(7, 'normal', GRAY);
        doc.text(sc.label.toUpperCase(), sx + scW / 2, y + 6, { align: 'center' });
        setFont(18, 'bold', sc.color);
        doc.text(`${sc.value}${sc.unit}`, sx + scW / 2, y + 18, { align: 'center' });
        const barX = sx + 4, barW2 = scW - 8;
        doc.setFillColor(...LGRAY);
        doc.roundedRect(barX, y + 20, barW2, 2.5, 1, 1, 'F');
        doc.setFillColor(...sc.color);
        doc.roundedRect(barX, y + 20, Math.max(2, (sc.value / sc.max) * barW2), 2.5, 1, 1, 'F');
        setFont(6.5, 'normal', GRAY);
        doc.text(sc.badge, sx + scW / 2, y + 26.5, { align: 'center' });
      });
      y += 34;
      autoTable(doc, {
        startY: y,
        head: [['Score', 'Value', 'Rating', 'Detailed Interpretation']],
        body: [
          ['Success Probability', `${ai.successProbability || 0}%`, succLabel(ai.successProbability), ai.successProbability >= 70 ? 'Strong market potential. The combination of market size, growth trends, and competition creates favourable entry conditions. Focus on execution speed and customer acquisition.' : ai.successProbability >= 50 ? 'Good potential with identifiable challenges. Thorough customer validation and a clear differentiation strategy will determine success. Avoid premature scaling.' : 'Challenging conditions. A tight niche focus, lean operations, and extensive market validation are essential. Consider an MVP approach before major investment.'],
          ['Risk Score',          `${ai.riskScore || 0}/100`,       riskLabel(ai.riskScore),          ai.riskScore <= 30 ? 'Low risk environment. Market fundamentals are favourable. Key remaining risks are execution-related: team capability, product-market fit, and operational efficiency.' : ai.riskScore <= 60 ? 'Moderate risk. Manageable with proper planning. Key mitigation strategies: validate demand before building, keep initial costs lean, and build one revenue stream before diversifying.' : 'High risk. Proceed with extreme caution. Required mitigations: deep competitor analysis, validated demand from real customers, and a minimum 6-month cash runway before launch.'],
          ['Market Trend',        `${ta.trendScore || 0}/100`,      ta.trendDirection || 'Stable',    ta.trendDirection === 'Growing' ? 'Growing market interest in Ghana is a strong positive signal. Early movers in growing markets typically capture disproportionate market share. Consider accelerating your timeline.' : ta.trendDirection === 'Declining' ? 'Declining search interest may indicate seasonal patterns or a structural market shift. Investigate whether this is temporary or permanent before proceeding.' : 'Stable demand is predictable and plannable. You will not have explosive organic growth from market tailwind, but the market exists and can be captured through targeted outreach.'],
        ],
        theme: 'grid',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 3: { cellWidth: 80 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 8 — AI RECOMMENDATIONS
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('6. AI RECOMMENDATIONS', '📋');
      bodyText('The following recommendations are generated by AI analysis of your specific business idea, industry, and target market. They are ordered by priority — implement them in sequence.', 0, BLACK, 9.5);
      y += 4;
      if (ai.recommendations && ai.recommendations.length > 0) {
        ai.recommendations.forEach((rec, i) => {
          needPage(22);
          const isFirst = i === 0;
          const cardColor = isFirst ? TEAL : [248, 250, 252];
          const textColor = isFirst ? WHITE : BLACK;
          const rl = doc.splitTextToSize(rec, IW - 22);
          const ch = rl.length * 5 + 12;
          doc.setFillColor(...cardColor);
          if (!isFirst) { doc.setDrawColor(...LGRAY); doc.setLineWidth(0.3); }
          doc.roundedRect(M, y, IW, ch, 2, 2, isFirst ? 'F' : 'FD');
          doc.setFillColor(...(isFirst ? GOLD : TEAL));
          doc.circle(M + 8, y + 7, 5, 'F');
          setFont(9, 'bold', WHITE);
          doc.text(String(i + 1), M + 8, y + 8.5, { align: 'center' });
          setFont(9, isFirst ? 'bold' : 'normal', textColor);
          rl.forEach((l, li) => doc.text(l, M + 18, y + 8 + li * 5));
          if (isFirst) {
            setFont(7, 'bold', [212, 230, 240]);
            doc.text('← HIGHEST PRIORITY', M + IW - 4, y + ch - 5, { align: 'right' });
          }
          y += ch + 4;
        });
      }
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 9 — FUNDING OPPORTUNITIES
      // ════════════════════════════════════════════════════════════════════
      if (fo && fo.totalOpportunities > 0) {
        doc.addPage(); addBorder(); y = M + 8;
        sectionBanner('7. FUNDING OPPORTUNITIES', '💰');
        bodyText(`${fo.totalOpportunities} funding opportunities have been matched to your business based on your industry (${project.industry}), target market, and location (${project.location}). Always verify current details directly with the provider before applying.`, 0, BLACK, 9.5);
        y += 4;
        const fSummary = [
          { label: 'Grants',       count: fo.grants?.length || 0,       color: GREEN,       desc: 'Free — no repayment' },
          { label: 'Loans',        count: fo.loans?.length || 0,        color: TEAL,        desc: 'Low-interest financing' },
          { label: 'Investments',  count: fo.investments?.length || 0,  color: [124,58,237], desc: 'Equity-based capital' },
          { label: 'Competitions', count: fo.competitions?.length || 0, color: AMBER,       desc: 'Prize money + exposure' },
        ];
        const fsW = (IW - 9) / 4;
        fSummary.forEach((f, i) => {
          const fx = M + i * (fsW + 3);
          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(...f.color);
          doc.setLineWidth(0.5);
          doc.roundedRect(fx, y, fsW, 18, 2, 2, 'FD');
          doc.setFillColor(...f.color);
          doc.roundedRect(fx, y, fsW, 3, 2, 2, 'F');
          setFont(14, 'bold', f.color);
          doc.text(String(f.count), fx + fsW / 2, y + 12, { align: 'center' });
          setFont(7, 'normal', GRAY);
          doc.text(f.label, fx + fsW / 2, y + 7, { align: 'center' });
          doc.text(f.desc,  fx + fsW / 2, y + 16, { align: 'center' });
        });
        y += 24;
        const printFundingSection = (title, items, type) => {
          if (!items || items.length === 0) return;
          needPage(20);
          setFont(10, 'bold', TEAL);
          doc.text(title, M + 2, y); y += 4;
          autoTable(doc, {
            startY: y,
            head: [['Name', 'Provider', 'Amount', type === 'Loan' ? 'Interest Rate' : 'Deadline', 'Eligibility']],
            body: items.map(item => [item.name || 'N/A', item.provider || item.investor || item.organizer || 'N/A', item.amount || item.typicalAmount || item.prize || 'N/A', item.deadline || item.interestRate || 'See provider', item.eligibility || 'Open — see application link']),
            theme: 'grid',
            headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 7.5 },
            bodyStyles: { fontSize: 7 },
            columnStyles: { 4: { cellWidth: 50 } },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            margin: { left: M, right: M },
          });
          y = doc.lastAutoTable.finalY + 6;
        };
        printFundingSection('GRANTS — Free Funding (No Repayment Required)', fo.grants, 'Grant');
        printFundingSection('LOANS — Low-Interest Business Financing', fo.loans, 'Loan');
        printFundingSection('INVESTMENT OPPORTUNITIES', fo.investments, 'Investment');
        printFundingSection('PITCH COMPETITIONS', fo.competitions, 'Competition');
        if (fo.fundingStrategy) {
          needPage(30);
          doc.setFillColor(240, 247, 250);
          doc.setDrawColor(...TEAL);
          doc.setLineWidth(0.5);
          const fsY = y;
          const stratLines = [`Target Amount: ${fo.fundingStrategy.recommendedAmount || 'N/A'}`, `Timeline: ${fo.fundingStrategy.timeline || 'N/A'}`];
          const allSteps = (fo.fundingStrategy.fundingMix || []).map((s, i) => `${i + 1}. ${s}`);
          const totalH = (stratLines.length + allSteps.length + 2) * 5.5 + 16;
          doc.roundedRect(M, fsY, IW, totalH, 2, 2, 'FD');
          setFont(9, 'bold', TEAL);
          doc.text('Recommended Funding Strategy', M + 5, fsY + 7);
          let sy = fsY + 13;
          stratLines.forEach(l => { setFont(8.5, 'normal', BLACK); doc.text(l, M + 5, sy); sy += 5.5; });
          setFont(8.5, 'bold', BLACK); doc.text('Action Plan:', M + 5, sy); sy += 5.5;
          allSteps.forEach(l => { setFont(8, 'normal', GRAY); doc.text(l, M + 8, sy); sy += 5.5; });
          y = fsY + totalH + 6;
        }
        addFooter();
      }

      // ════════════════════════════════════════════════════════════════════
      // PAGE 10 — EXECUTIVE ACTION PLAN
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('8. EXECUTIVE ACTION PLAN', '🚀');
      bodyText(`Based on the complete analysis of your business idea "${project.businessIdea}", the following action plan provides a structured roadmap to move from research to execution.`, 0, BLACK, 9.5);
      y += 4;
      const actionPhases = [
        { phase: 'Phase 1 — Validate (Weeks 1–4)', color: TEAL, actions: [{ task: 'Customer discovery interviews', detail: `Speak with 15–20 potential customers in your ${project.targetMarket} segment. Ask about their current problems — not your solution.` }, { task: 'Competitor deep-dive', detail: `Research each of the ${ca.competitorCount || 0} competitors identified. Document their pricing, weaknesses, and gaps.` }, { task: 'Define your unique value proposition', detail: 'Write one sentence explaining why a customer would choose you. If you cannot write it clearly, refine your offering first.' }] },
        { phase: 'Phase 2 — Build MVP (Weeks 5–12)', color: [42, 122, 148], actions: [{ task: 'Build minimum viable product', detail: 'Create the simplest version of your product that delivers your core value proposition. Avoid over-engineering at this stage.' }, { task: 'Onboard first 10 customers', detail: 'Focus entirely on making your first 10 customers extremely successful. Their feedback will shape your product roadmap.' }, { task: 'Apply for grant funding', detail: `You have ${fo?.grants?.length || 0} grant opportunities matched. Start applications now as they often take 4–8 weeks to process.` }] },
        { phase: 'Phase 3 — Launch & Grow (Month 4+)', color: GOLD, actions: [{ task: 'Execute digital marketing strategy', detail: 'Establish social media presence, Google Business profile, and start content marketing targeting your key search terms.' }, { task: 'Build strategic partnerships', detail: 'Identify 3–5 potential partners (suppliers, distributors, complementary businesses) who can accelerate your reach.' }, { task: 'Seek investment or loans', detail: `With early traction, approach the ${fo?.investments?.length || 0} investment opportunities and loan providers identified in this report.` }] },
      ];
      actionPhases.forEach(phase => {
        needPage(30);
        doc.setFillColor(...phase.color);
        doc.roundedRect(M, y, IW, 8, 2, 2, 'F');
        setFont(9, 'bold', WHITE);
        doc.text(phase.phase, M + 4, y + 5.5);
        y += 12;
        phase.actions.forEach((action, ai2) => {
          needPage(18);
          doc.setFillColor(248, 250, 252);
          doc.setDrawColor(...phase.color);
          doc.setLineWidth(0.3);
          const al = doc.splitTextToSize(action.detail, IW - 22);
          const ah = al.length * 4.5 + 13;
          doc.roundedRect(M, y, IW, ah, 1.5, 1.5, 'FD');
          doc.setFillColor(...phase.color);
          doc.circle(M + 6, y + 6.5, 3.5, 'F');
          setFont(7.5, 'bold', WHITE);
          doc.text(String(ai2 + 1), M + 6, y + 7.8, { align: 'center' });
          setFont(8.5, 'bold', BLACK);
          doc.text(action.task, M + 14, y + 7);
          setFont(7.5, 'normal', GRAY);
          al.forEach((l, li) => doc.text(l, M + 14, y + 12 + li * 4.5));
          y += ah + 3;
        });
        y += 4;
      });
      needPage(40);
      sectionBanner('KEY METRICS TO TRACK', '📊');
      autoTable(doc, {
        startY: y,
        head: [['Metric', 'Target (Year 1)', 'Why It Matters']],
        body: [
          ['Monthly Revenue',           fmtGHS(Math.round((ma.SOM || 0) / 12)), 'Monthly SOM divided by 12 — your realistic monthly revenue target.'],
          ['Customer Acquisition Cost', 'Track from first sale',                 'Cost to acquire each customer. Lower is better. Aim to reduce by 20% each quarter.'],
          ['Customer Retention Rate',   '> 70%',                                 'How many customers return. High retention = lower CAC and stronger word-of-mouth.'],
          ['Net Promoter Score',        '> 50',                                  'Would customers recommend you? High NPS predicts sustainable growth.'],
          ['Gross Margin',              '> 40%',                                 'Revenue minus direct costs. Needed to fund growth without external capital.'],
        ],
        theme: 'striped',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 2: { cellWidth: 85 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // PAGE 11 — SOURCES & METHODOLOGY  ← NEW
      // ════════════════════════════════════════════════════════════════════
      doc.addPage(); addBorder(); y = M + 8;
      sectionBanner('9. SOURCES & METHODOLOGY', '📚');
      bodyText('This report was generated using a combination of AI analysis, real-time market data, and verified Ghanaian economic sources. The following sources informed the market sizing, trend analysis, and recommendations in this report.', 0, BLACK, 9.5);
      y += 4;

      const sources = project.sources?.length > 0 ? project.sources : [
        { name: 'Google Trends Ghana',              description: 'Real-time search interest data for Ghana over the past 12 months', url: 'https://trends.google.com' },
        { name: 'World Bank – Ghana Economic Data', description: 'GDP, population, and sector growth statistics for Ghana',          url: 'https://data.worldbank.org/country/ghana' },
        { name: 'Ghana Statistical Service',        description: 'Official national census, business and economic data',              url: 'https://statsghana.gov.gh' },
        { name: 'GIPC – Ghana Investment Promotion Centre', description: 'Investment sector reports and industry benchmarks',         url: 'https://www.gipcghana.com' },
        { name: 'Google Gemini AI (gemini-1.5-flash)', description: 'AI-generated market analysis, competitor research, and recommendations tailored to this specific business idea', url: 'https://deepmind.google/technologies/gemini' },
      ];

      autoTable(doc, {
        startY: y,
        head: [['Source', 'Description', 'URL']],
        body: sources.map(s => [s.name, s.description, s.url]),
        theme: 'grid',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 0: { cellWidth: 48 }, 2: { cellWidth: 55, textColor: [26, 95, 122] } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      y = doc.lastAutoTable.finalY + 8;

      sectionBanner('METHODOLOGY NOTES', '🔬');
      const methodNotes = [
        ['Market Sizing (TAM/SAM/SOM)', 'Estimated using industry growth benchmarks for Ghana, World Bank sector data, and AI analysis calibrated to Ghanaian purchasing power and population demographics.'],
        ['Competitor Analysis',         'AI-identified competitors are based on known market participants in Ghana\'s industry landscape. Manual verification against current market conditions is recommended.'],
        ['Trend Analysis',              'Google Trends data reflects relative search interest in Ghana over a 12-month period. An index of 100 = peak popularity; 50 = half of peak. Not an absolute volume metric.'],
        ['AI Scores (Risk & Success)',  'Scores are generated by Gemini AI based on market conditions, competition level, and industry benchmarks. They are indicative estimates — not guarantees of outcome.'],
        ['Funding Opportunities',       'Matched from a curated database of Ghana-specific funding sources. Verify all details (amounts, deadlines, eligibility) directly with providers before applying.'],
        ['Data Currency',               `This report was generated on ${dateStr}. Market conditions, competition, and funding availability may change. Revisit your analysis every 6–12 months.`],
      ];
      autoTable(doc, {
        startY: y,
        head: [['Data Category', 'Methodology & Limitations']],
        body: methodNotes,
        theme: 'striped',
        headStyles: { fillColor: TEAL, textColor: WHITE, fontStyle: 'bold', fontSize: 8 },
        bodyStyles: { fontSize: 7.5 },
        columnStyles: { 0: { cellWidth: 52, fontStyle: 'bold' }, 1: { cellWidth: IW - 52 - 4 } },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: M, right: M },
      });
      y = doc.lastAutoTable.finalY + 8;

      // Disclaimer box
      needPage(20);
      doc.setFillColor(255, 248, 240);
      doc.setDrawColor(245, 166, 35);
      doc.setLineWidth(0.5);
      const discLines = doc.splitTextToSize('DISCLAIMER: This report is generated by AI and is intended as a starting point for market research, not a substitute for professional advice. ArcheLab makes no guarantees regarding the accuracy of market estimates or the success of any business venture. Always conduct your own primary research and consult relevant professionals before making major business decisions.', IW - 8);
      const discH = discLines.length * 4.5 + 10;
      doc.roundedRect(M, y, IW, discH, 2, 2, 'FD');
      setFont(7.5, 'italic', [120, 80, 20]);
      discLines.forEach((l, i) => doc.text(l, M + 5, y + 7 + i * 4.5));
      y += discH + 6;

      addFooter();

      // ════════════════════════════════════════════════════════════════════
      // Fix page numbers across all pages
      // ════════════════════════════════════════════════════════════════════
      const total = doc.internal.pages.length - 1;
      for (let i = 1; i <= total; i++) {
        doc.setPage(i);
        setFont(7.5, 'normal', GRAY);
        const current = doc.splitTextToSize(
          `ArcheLab Market Research Report  ·  ${project.businessIdea.substring(0, 40)}  ·  Page ${i} of ${total}`,
          IW
        );
        doc.text(current[0], W / 2, H - 12, { align: 'center' });
      }

      const cleanName = project.businessIdea.substring(0, 35).trim().replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_');
      const dateTag = new Date().toISOString().split('T')[0];
      doc.save(`ArcheLab_${cleanName}_${dateTag}.pdf`);

    } catch (err) {
      console.error('PDF error:', err);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: C.tealBg }}>
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-14 w-14 border-4 border-t-transparent mb-4"
          style={{ borderColor: C.teal, borderTopColor: 'transparent' }} />
        <p className="font-semibold" style={{ color: C.teal }}>Loading your market research...</p>
      </div>
    </div>
  );

  if (error || !project) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-red-600 text-xl mb-4">{error || 'Project not found'}</p>
        <button onClick={() => navigate('/dashboard')}
          className="px-6 py-3 rounded-lg text-white font-semibold"
          style={{ backgroundColor: C.teal }}>← Back to Dashboard</button>
      </div>
    </div>
  );

  const ma = project.marketAnalysis || {};
  const ca = project.competitorAnalysis || {};
  const ta = project.trendAnalysis || {};
  const ai = project.aiInsights || {};
  const fo = project.fundingOpportunities;

  const riskLabel = getRiskLabel(ai.riskScore || 50);
  const successLabel = getSuccessLabel(ai.successProbability || 50);
  const competitionColor = getCompetitionColor(ca.competitionLevel);
  const samPct = ma.TAM ? Math.round((ma.SAM / ma.TAM) * 100) : 0;
  const somPct = ma.SAM ? Math.round((ma.SOM / ma.SAM) * 100) : 0;

  // ── Tabs — Sources tab added ──────────────────────────────────────────────
  const tabs = [
    { id: 'overview',    label: '📊 Overview' },
    { id: 'market',      label: '📈 Market Size' },
    { id: 'competition', label: '⚔️ Competition' },
    { id: 'insights',    label: '🤖 AI Insights' },
    { id: 'funding',     label: `💰 Funding (${fo?.totalOpportunities || 0})` },
    { id: 'sources',     label: '📚 Sources' },  // NEW
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: C.gray50 }}>

      {/* ── Top Nav Bar ──────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 shadow-sm" style={{ backgroundColor: C.teal }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-white text-sm font-semibold opacity-90 hover:opacity-100 transition">
            ← Dashboard
          </button>
          <span className="text-white font-bold text-sm hidden sm:block truncate max-w-xs opacity-80">
            {project.businessIdea}
          </span>
          <button onClick={handleExportPDF}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition"
            style={{ backgroundColor: C.gold, color: C.tealDark }}>
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* ── Hero Header ──────────────────────────────────────────────────────── */}
      <div style={{ background: `linear-gradient(135deg, ${C.tealDark} 0%, ${C.teal} 60%, ${C.tealLight} 100%)` }}>
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Tag label={project.industry} color={C.gold} />
            <Tag label={project.location} color="#fff" />
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-green-500 text-white">
              ✓ Analysis Complete
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 leading-snug">
            {project.businessIdea}
          </h1>
          <p className="text-white opacity-70 text-sm mb-8">
            Target Market: <span className="font-semibold opacity-90">{project.targetMarket}</span>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Success Probability', value: `${ai.successProbability || 0}%`, sub: successLabel.label, color: successLabel.color },
              { label: 'Risk Score',          value: `${ai.riskScore || 0}/100`,       sub: riskLabel.label,    color: riskLabel.color    },
              { label: 'Market Size',         value: fmtM(ma.TAM),                     sub: `${ma.marketSize || '—'} market`, color: C.gold },
              { label: 'Competition',         value: ca.competitionLevel || '—',       sub: `${ca.competitorCount || 0} active players`, color: competitionColor },
            ].map(k => (
              <div key={k.label} style={{ background: 'rgba(0,0,0,0.25)', borderRadius: 12, padding: '14px 16px', border: '1px solid rgba(255,255,255,0.15)' }}>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{k.label}</p>
                <p style={{ color: '#fff', fontWeight: 700, fontSize: '1.15rem', lineHeight: 1, marginBottom: 4 }}>{k.value}</p>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.72rem' }}>{k.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tabs ─────────────────────────────────────────────────────────────── */}
      <div className="bg-white border-b sticky top-12 z-30 shadow-sm">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                className="px-4 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition"
                style={{
                  borderColor: activeTab === t.id ? C.teal : 'transparent',
                  color: activeTab === t.id ? C.teal : '#6b7280'
                }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tab Content ──────────────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* ════════ OVERVIEW TAB ════════ */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="📋" title="What This Report Tells You"
                subtitle="A quick guide to understanding your market research results" />
              <ExplainerBox type="info">
                This report was generated by ArcheLab's AI engine, which analysed your business idea against
                real Ghanaian market data, Google Trends signals, and competitive intelligence.
                Each section below gives you both the <strong>raw data</strong> and an <strong>explanation of what it means</strong> for
                your specific business. Read the full report before making any major decisions.
              </ExplainerBox>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                {[
                  { label: '📈 Market Analysis', color: C.tealLight, bg: C.tealBg, desc: 'How large is your total market and what share is realistic for you to capture?' },
                  { label: '⚔️ Competition',     color: C.goldDark,  bg: C.goldBg, desc: 'Who are you competing against and how fierce is the competition in your space?' },
                  { label: '🤖 AI Insights',     color: C.tealLight, bg: C.tealBg, desc: 'Smart recommendations, risk assessment, and probability of success from our AI.' },
                  { label: '💰 Funding',          color: C.goldDark,  bg: C.goldBg, desc: 'Grants, loans, investors, and competitions matched to your business profile.' },
                ].map(item => (
                  <div key={item.label} className="rounded-lg p-4 border" style={{ borderColor: item.color, backgroundColor: item.bg }}>
                    <p className="text-sm font-bold mb-1" style={{ color: item.color }}>{item.label}</p>
                    <p className="text-xs text-gray-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="🎯" title="Your Scores at a Glance"
                subtitle="Key metrics that summarise how viable your business idea is" />
              <div className="space-y-4">
                <ScoreBar label="Success Probability" value={ai.successProbability || 0} color={successLabel.color} tooltip="The AI's estimate of your chances of building a viable business in this market. Above 60% is considered strong." />
                <ScoreBar label="Risk Score"          value={ai.riskScore || 0}          color={riskLabel.color}    tooltip="A measure of how risky this venture is (0 = very safe, 100 = very risky). Lower is better." />
                <ScoreBar label="Market Trend Score"  value={ta.trendScore || 0}          color={C.teal}             tooltip="How much interest and momentum this industry has right now, based on real Google Trends data from Ghana." />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="rounded-lg p-4" style={{ backgroundColor: successLabel.bg }}>
                  <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: successLabel.color }}>Success Probability — {successLabel.label}</p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {ai.successProbability >= 70 ? `A ${ai.successProbability}% probability indicates strong market conditions for your business. This does not guarantee success, but it means the fundamentals are working in your favour.` : ai.successProbability >= 50 ? `A ${ai.successProbability}% probability suggests solid potential, but there are some challenges to navigate. Focus on differentiation and lean validation before committing major resources.` : `A ${ai.successProbability}% probability suggests a tougher path. It calls for careful validation, a strong niche strategy, and lean execution.`}
                  </p>
                </div>
                <div className="rounded-lg p-4" style={{ backgroundColor: riskLabel.bg }}>
                  <p className="text-xs font-bold uppercase tracking-wide mb-1" style={{ color: riskLabel.color }}>Risk Level — {riskLabel.label}</p>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {ai.riskScore <= 30 ? 'Low risk typically means moderate competition, a growing market, and realistic market sizing. Validate with real customers before scaling.' : ai.riskScore <= 60 ? 'Moderate risk means you are entering a competitive but accessible market. Success depends heavily on execution quality and customer understanding.' : 'High risk signals intense competition or uncertain demand. Consider a niche pivot or extended market validation before investing heavily.'}
                  </p>
                </div>
              </div>
            </div>

            {ai.summary && (
              <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
                <SectionHeader icon="🤖" title="AI Market Summary" subtitle="What the AI concluded about your market after deep analysis" />
                <div className="p-5 rounded-xl text-gray-700 leading-relaxed text-sm" style={{ backgroundColor: C.tealBg, borderLeft: `4px solid ${C.teal}` }}>
                  {ai.summary}
                </div>
                <ExplainerBox type="tip">
                  This summary is based on industry benchmarks, Ghana-specific market data, and the details
                  you provided. It is a starting point — not a final verdict. Use it alongside your own
                  primary research for the best picture.
                </ExplainerBox>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="📡" title="Market Trend Signal" subtitle="Real-time demand data for your industry from Google Trends (Ghana)" />
              <div className="flex items-center gap-4 p-5 rounded-xl" style={{ backgroundColor: C.tealBg }}>
                <div className="text-5xl">{ta.trendDirection === 'Growing' ? '📈' : ta.trendDirection === 'Declining' ? '📉' : '➡️'}</div>
                <div className="flex-1">
                  <p className="text-lg font-bold" style={{ color: C.teal }}>{ta.trendDirection || 'Stable'}</p>
                  <p className="text-sm text-gray-500">Trend direction over the past 12 months in Ghana</p>
                  <div className="mt-2 h-2 rounded-full bg-gray-200 w-full max-w-xs">
                    <div className="h-full rounded-full" style={{ width: `${ta.trendScore || 50}%`, backgroundColor: C.teal }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Trend Score: {ta.trendScore || 0}/100</p>
                </div>
              </div>
              <ExplainerBox type="info">
                <strong>What is a Trend Score?</strong> It is a 0–100 index of how much people in Ghana are
                searching for topics related to your industry. A score above 60 means strong and growing
                interest. Below 40 means limited search demand.
              </ExplainerBox>
              {ta.trendDirection === 'Growing' && <ExplainerBox type="success">A <strong>Growing</strong> trend is a positive signal. Demand for businesses like yours is increasing in Ghana right now.</ExplainerBox>}
              {ta.trendDirection === 'Declining' && <ExplainerBox type="warning">A <strong>Declining</strong> trend warrants caution. Shrinking search interest could mean the market is cooling.</ExplainerBox>}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MarketSizeFunnel marketAnalysis={ma} />
              <CompetitionChart competitorAnalysis={ca} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SuccessProbabilityGauge aiInsights={ai} />
              <RiskScoreGauge aiInsights={ai} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tabs.slice(1).map(t => (
                <button key={t.id} onClick={() => setActiveTab(t.id)}
                  className="rounded-xl p-4 text-sm font-semibold text-white transition hover:opacity-90 shadow-sm"
                  style={{ backgroundColor: C.teal }}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ════════ MARKET SIZE TAB ════════ */}
        {activeTab === 'market' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="📈" title="Understanding Your Market Size"
                subtitle="TAM, SAM, and SOM — the three numbers every investor will ask about" />
              <ExplainerBox type="info">
                Market sizing is the process of estimating how large a business opportunity is.
                The three-tier framework below — TAM, SAM, SOM — is the global standard for answering that question.
              </ExplainerBox>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'TAM', full: 'Total Addressable Market',     value: fmtM(ma.TAM), icon: '🌍', color: C.teal,      bg: C.tealBg, desc: 'The total revenue opportunity if you captured 100% of your entire market — every single potential customer in Ghana who could ever buy from you.', pct: '100% of the market' },
                  { label: 'SAM', full: 'Serviceable Available Market', value: fmtM(ma.SAM), icon: '🎯', color: C.tealLight, bg: '#e8f4f8', desc: `The portion of the TAM you can realistically reach with your current business model, product, and geography. This is roughly ${samPct}% of your total market.`, pct: `~${samPct}% of TAM` },
                  { label: 'SOM', full: 'Serviceable Obtainable Market',value: fmtM(ma.SOM), icon: '🏁', color: C.gold,      bg: C.goldBg, desc: `The realistic share you can capture in your first few years, given your resources, competition, and execution capacity. About ${somPct}% of your SAM.`, pct: `~${somPct}% of SAM` },
                ].map(m => (
                  <div key={m.label} className="rounded-xl p-5 border" style={{ backgroundColor: m.bg, borderColor: m.color + '40' }}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-2xl">{m.icon}</span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide" style={{ color: m.color }}>{m.label}</p>
                        <p className="text-xs text-gray-500">{m.full}</p>
                      </div>
                    </div>
                    <p className="text-2xl font-bold mb-1" style={{ color: m.color }}>{m.value}</p>
                    <p className="text-xs text-gray-500 mb-3">{m.pct}</p>
                    <p className="text-xs text-gray-600 leading-relaxed">{m.desc}</p>
                  </div>
                ))}
              </div>
              <ExplainerBox type="tip">
                <strong>What should you focus on?</strong> Your SOM is your real target for year 1–2.
                If the SOM value looks too small to build a sustainable business, consider expanding your
                target geography or adjusting your product scope.
              </ExplainerBox>
              <MarketSizeFunnel marketAnalysis={ma} />
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <MetricCard label="Market Size Category" value={ma.marketSize || '—'} subtext="Classification of your total market" tooltip="Small = under GHS 3M TAM, Medium = 3M–8M, Large = over 8M" accent={ma.marketSize === 'Large' ? { label: 'High Ceiling', bg: '#f0faf4', color: '#059669' } : ma.marketSize === 'Medium' ? { label: 'Good Potential', bg: '#eff6ff', color: '#2563eb' } : { label: 'Niche Focus', bg: '#fffbeb', color: '#d97706' }} />
                <MetricCard label="Annual Growth Rate" value={ma.growthRate || '—'} subtext="How fast this market is expanding each year" tooltip="A higher growth rate means more new customers enter the market each year, making it easier to find first customers." />
              </div>
              <ExplainerBox type="info">
                <strong>What does the growth rate mean for you?</strong> If your market grows at 20% per year
                and you capture even a small slice, your potential revenue grows automatically over time.
              </ExplainerBox>
            </div>
          </div>
        )}

        {/* ════════ COMPETITION TAB ════════ */}
        {activeTab === 'competition' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="⚔️" title="Competitive Landscape"
                subtitle="Who you are competing against and what that means for your strategy" />
              <ExplainerBox type="info">
                Every business operates in a competitive environment. Understanding competition helps you
                find gaps in the market, decide how to price your product, and figure out what you need
                to do differently to win customers.
              </ExplainerBox>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <MetricCard label="Active Competitors"  value={ca.competitorCount || 0}    subtext="Businesses currently competing for the same customers" tooltip="This is an estimate of direct competitors operating in your target market in Ghana." large />
                <MetricCard label="Competition Level"   value={ca.competitionLevel || '—'} subtext="Overall intensity of competition" accent={{ label: ca.competitionLevel || '—', bg: competitionColor + '18', color: competitionColor }} large />
                <MetricCard label="Trend Direction"     value={ta.trendDirection || '—'}   subtext="Market momentum (Google Trends, Ghana)" tooltip="Whether search interest in your industry is growing, stable, or declining in Ghana." large />
              </div>
              <div className="rounded-xl p-5 mb-6" style={{ backgroundColor: competitionColor + '12', border: `1px solid ${competitionColor}30` }}>
                <p className="font-bold mb-2" style={{ color: competitionColor }}>{ca.competitionLevel} Competition — What This Means For You</p>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {ca.competitionLevel === 'Low' && 'Low competition is a double-edged sword. It could mean you have found an untapped gap — which is excellent. But it could also mean that others have tried and failed. Do primary research to confirm which situation applies.'}
                  {ca.competitionLevel === 'Moderate' && 'Moderate competition means the market is proven but not yet saturated. This is often the sweet spot for new entrants. Focus on a clear differentiator to stand out.'}
                  {ca.competitionLevel === 'High' && 'High competition means you are entering a crowded market. This requires a sharply differentiated product, a tight niche focus, or a structural cost/distribution advantage.'}
                  {ca.competitionLevel === 'Very High' && 'Very high competition means the market is saturated. Consider narrowing your target niche or finding an underserved segment within the broader market.'}
                </p>
              </div>
              <CompetitionChart competitorAnalysis={ca} />
              {ca.topCompetitors && ca.topCompetitors.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-bold text-gray-700 mb-3">Identified Key Competitors <InfoTooltip text="These are the main players the AI identified in your target market. Study them to understand their strengths, weaknesses, pricing, and gaps." /></h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                    {ca.topCompetitors.map((comp, i) => <CompetitorBadge key={i} name={comp} index={i} />)}
                  </div>
                  <ExplainerBox type="tip">
                    <strong>How to use this competitor list:</strong> For each competitor above, try to find
                    their website or social media. Note their pricing, what customers complain about in
                    reviews, and what they seem to be missing. These gaps are your opportunities.
                  </ExplainerBox>
                </div>
              )}
              <div className="mt-6">
                <h4 className="font-bold text-gray-700 mb-3">Suggested Competitive Strategies</h4>
                <div className="space-y-3">
                  {[
                    { title: 'Differentiate on service quality',    desc: 'In Ghana, customer service is often a key differentiator. A business that responds fast, delivers reliably, and builds trust can win customers even from cheaper competitors.', icon: '⭐' },
                    { title: 'Target an underserved sub-segment',   desc: `Instead of competing across the full ${project.industry} market, consider targeting a specific demographic, region, or use-case that existing players are ignoring.`, icon: '🎯' },
                    { title: 'Build strong word-of-mouth early',    desc: 'Ghanaian markets are relationship-driven. Early customers who become advocates are worth more than any advertising spend. Invest in making your first 10 customers extremely happy.', icon: '🗣️' },
                  ].map((s, i) => (
                    <div key={i} className="flex gap-3 p-4 rounded-lg border" style={{ borderColor: C.goldLight, backgroundColor: C.goldBg }}>
                      <span className="text-2xl flex-shrink-0">{s.icon}</span>
                      <div>
                        <p className="font-semibold text-sm text-gray-800 mb-1">{s.title}</p>
                        <p className="text-xs text-gray-600 leading-relaxed">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════ AI INSIGHTS TAB ════════ */}
        {activeTab === 'insights' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="🤖" title="AI Insights & Recommendations"
                subtitle="Detailed analysis and actionable next steps from our AI engine" />
              <ExplainerBox type="info">
                These insights were generated by analysing your business idea against market data, competition
                levels, and industry trends specific to Ghana. Each recommendation is ranked by importance —
                start from the top and work your way down.
              </ExplainerBox>
              {ai.summary && (
                <div className="p-5 rounded-xl mb-6" style={{ backgroundColor: C.tealBg, borderLeft: `4px solid ${C.teal}` }}>
                  <p className="text-sm font-bold mb-2" style={{ color: C.teal }}>Market Summary</p>
                  <p className="text-sm text-gray-700 leading-relaxed">{ai.summary}</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div className="rounded-xl p-5 border" style={{ backgroundColor: successLabel.bg, borderColor: successLabel.color + '40' }}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-sm" style={{ color: successLabel.color }}>Success Probability</p>
                    <span className="text-2xl font-bold" style={{ color: successLabel.color }}>{ai.successProbability || 0}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-gray-200 mb-3">
                    <div className="h-full rounded-full transition-all" style={{ width: `${ai.successProbability || 0}%`, backgroundColor: successLabel.color }} />
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {ai.successProbability >= 70 ? 'Your business idea has strong potential in this market. The combination of market size, growth trends, and competition levels creates favourable conditions for a new entrant.' : ai.successProbability >= 50 ? 'There is real opportunity here, but it will require smart execution. Focus on validating your assumptions early and iterating quickly.' : 'The market presents real challenges. A highly targeted niche approach and thorough customer discovery are essential before committing significant resources.'}
                  </p>
                </div>
                <div className="rounded-xl p-5 border" style={{ backgroundColor: riskLabel.bg, borderColor: riskLabel.color + '40' }}>
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-bold text-sm" style={{ color: riskLabel.color }}>Risk Score</p>
                    <span className="text-2xl font-bold" style={{ color: riskLabel.color }}>{ai.riskScore || 0}/100</span>
                  </div>
                  <div className="h-3 rounded-full bg-gray-200 mb-3">
                    <div className="h-full rounded-full transition-all" style={{ width: `${ai.riskScore || 0}%`, backgroundColor: riskLabel.color }} />
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    {ai.riskScore <= 30 ? 'This is a relatively safe market to enter. Risk factors are manageable and the environment is favourable for new business creation.' : ai.riskScore <= 60 ? 'Moderate risk means you face real challenges but they are not insurmountable. Proper planning, lean operations, and customer validation will help.' : 'This venture carries significant risk. It calls for a leaner approach, stronger differentiation, and extensive validation before major investment.'}
                  </p>
                </div>
              </div>
              <SuccessProbabilityGauge aiInsights={ai} />
              <div className="mt-6"><RiskScoreGauge aiInsights={ai} /></div>
              {ai.recommendations && ai.recommendations.length > 0 && (
                <div className="mt-6">
                  <h4 className="font-bold text-gray-700 mb-1">📋 Recommended Actions <InfoTooltip text="These are ordered by priority. Complete them in sequence for the best results." /></h4>
                  <p className="text-xs text-gray-500 mb-4">Follow these steps in order — each one builds on the last.</p>
                  <div className="space-y-3">
                    {ai.recommendations.map((rec, index) => (
                      <div key={index} className="flex gap-4 p-4 rounded-xl border" style={{ borderColor: C.goldLight, backgroundColor: index === 0 ? C.tealBg : '#fff' }}>
                        <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: index === 0 ? C.teal : C.gold }}>{index + 1}</div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-800 leading-relaxed">{rec}</p>
                          {index === 0 && <p className="text-xs mt-2 font-semibold" style={{ color: C.teal }}>← Start here. This is your highest priority action.</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-8 p-5 rounded-xl" style={{ backgroundColor: C.goldBg, border: `1px solid ${C.gold}` }}>
                <h4 className="font-bold mb-3" style={{ color: C.tealDark }}>📌 What to Do Next</h4>
                <div className="space-y-3">
                  {[
                    { step: '1. Validate with real customers',  desc: 'Talk to at least 10–15 potential customers in your target market before building anything. Ask about their problems, not your solution.' },
                    { step: '2. Study your top competitors',    desc: 'Spend a day researching each competitor identified above. Note their pricing, their weaknesses, and what customers say about them online.' },
                    { step: '3. Define your unique advantage',  desc: 'Write one sentence explaining why a customer would choose you over every competitor. If you cannot write it clearly, you need to refine your offering.' },
                    { step: '4. Apply for funding',             desc: `You have ${fo?.totalOpportunities || 0} funding opportunities matched to your business. Check the Funding tab and start with grants — they are free money.` },
                  ].map((s, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-xs font-bold px-2 py-1 rounded-full h-fit mt-0.5" style={{ backgroundColor: C.gold, color: C.tealDark }}>{i + 1}</span>
                      <div>
                        <p className="text-sm font-bold text-gray-800">{s.step}</p>
                        <p className="text-xs text-gray-600 leading-relaxed mt-0.5">{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ════════ FUNDING TAB ════════ */}
        {activeTab === 'funding' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="💰" title="Funding Opportunities"
                subtitle="Grants, loans, investors, and competitions matched to your business profile" />
              {(!fo || fo.totalOpportunities === 0) ? (
                <ExplainerBox type="warning">
                  No funding opportunities were found for your specific industry and profile at this time.
                  Try the Ghana Investment Promotion Centre (GIPC) or NEIP directly.
                </ExplainerBox>
              ) : (
                <>
                  <ExplainerBox type="info">
                    These opportunities were automatically matched to your business. <strong>Always verify details directly with the provider</strong> before applying — deadlines and amounts may have changed.
                  </ExplainerBox>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
                    {[
                      { label: 'Grants',       count: fo.grants?.length || 0,       icon: '🎁', color: '#059669' },
                      { label: 'Loans',        count: fo.loans?.length || 0,        icon: '🏦', color: '#2563eb' },
                      { label: 'Investments',  count: fo.investments?.length || 0,  icon: '💼', color: '#7c3aed' },
                      { label: 'Competitions', count: fo.competitions?.length || 0, icon: '🏆', color: '#d97706' },
                    ].map(f => (
                      <div key={f.label} className="rounded-xl p-4 text-center border bg-white" style={{ borderColor: f.color + '30' }}>
                        <p className="text-2xl mb-1">{f.icon}</p>
                        <p className="text-xl font-bold" style={{ color: f.color }}>{f.count}</p>
                        <p className="text-xs text-gray-500">{f.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                    <ExplainerBox type="success"><strong>🎁 Grants</strong> — Free money you do not have to repay. Apply for these first.</ExplainerBox>
                    <ExplainerBox type="info"><strong>🏦 Loans</strong> — Borrowed money at agreed interest rates. Good for working capital once you have revenue traction.</ExplainerBox>
                    <ExplainerBox type="tip"><strong>💼 Investments</strong> — Investors give capital in exchange for equity. Best suited for high-growth startups.</ExplainerBox>
                    <ExplainerBox type="warning"><strong>🏆 Competitions</strong> — Pitch events with prize money. Provide mentorship and visibility too.</ExplainerBox>
                  </div>
                  {fo.grants?.length > 0 && (
                    <div className="mb-8">
                      <h4 className="text-lg font-bold mb-4" style={{ color: C.teal }}>🎁 Grants — Free Funding (No Repayment)</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fo.grants.map((g, i) => <FundingCard key={i} item={g} type="Grant" />)}</div>
                    </div>
                  )}
                  {fo.loans?.length > 0 && (
                    <div className="mb-8">
                      <h4 className="text-lg font-bold mb-4" style={{ color: C.teal }}>🏦 Loans — Low-Interest Financing</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fo.loans.map((l, i) => <FundingCard key={i} item={l} type="Loan" />)}</div>
                    </div>
                  )}
                  {fo.investments?.length > 0 && (
                    <div className="mb-8">
                      <h4 className="text-lg font-bold mb-4" style={{ color: C.teal }}>💼 Investment Opportunities</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fo.investments.map((inv, i) => <FundingCard key={i} item={inv} type="Investment" />)}</div>
                    </div>
                  )}
                  {fo.competitions?.length > 0 && (
                    <div className="mb-8">
                      <h4 className="text-lg font-bold mb-4" style={{ color: C.teal }}>🏆 Pitch Competitions</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{fo.competitions.map((c, i) => <FundingCard key={i} item={c} type="Competition" />)}</div>
                    </div>
                  )}
                  {fo.fundingStrategy && (
                    <div className="rounded-xl p-6 mt-4" style={{ backgroundColor: C.goldBg, border: `1px solid ${C.gold}` }}>
                      <h4 className="text-lg font-bold mb-4" style={{ color: C.tealDark }}>💡 Recommended Funding Strategy</h4>
                      <p className="text-sm text-gray-700 mb-4"><span className="font-semibold">Target Amount: </span>{fo.fundingStrategy.recommendedAmount}</p>
                      <p className="text-sm font-semibold text-gray-700 mb-3">Action Plan:</p>
                      <ol className="space-y-3 mb-4">
                        {fo.fundingStrategy.fundingMix?.map((step, i) => (
                          <li key={i} className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: C.teal }}>{i + 1}</span>
                            <span className="text-sm text-gray-700">{step}</span>
                          </li>
                        ))}
                      </ol>
                      <p className="text-sm text-gray-600"><span className="font-semibold">Timeline: </span>{fo.fundingStrategy.timeline}</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ════════ SOURCES TAB — NEW ════════ */}
        {activeTab === 'sources' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border p-6" style={{ borderColor: C.goldLight }}>
              <SectionHeader icon="📚" title="Sources & Methodology"
                subtitle="Where the data in this report comes from and how it was generated" />
              <ExplainerBox type="info">
                Transparency matters. This section explains exactly which data sources were used to
                generate your market analysis, so you can verify findings independently or dig deeper
                into any area.
              </ExplainerBox>

              {/* Sources list */}
              <div className="space-y-4 mb-8">
                {(project.sources?.length > 0 ? project.sources : [
                  { name: 'Google Trends Ghana',              description: 'Real-time search interest data for Ghana over the past 12 months', url: 'https://trends.google.com' },
                  { name: 'World Bank – Ghana Economic Data', description: 'GDP, population, and sector growth statistics for Ghana',          url: 'https://data.worldbank.org/country/ghana' },
                  { name: 'Ghana Statistical Service',        description: 'Official national census, business and economic data',              url: 'https://statsghana.gov.gh' },
                  { name: 'GIPC – Ghana Investment Promotion Centre', description: 'Investment sector reports and industry benchmarks for Ghana', url: 'https://www.gipcghana.com' },
                  { name: 'Google Gemini AI (gemini-1.5-flash)', description: 'AI-generated market analysis, competitor research, and recommendations tailored to this specific business idea', url: 'https://deepmind.google/technologies/gemini' },
                ]).map((source, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-xl border"
                    style={{ borderColor: C.goldLight, backgroundColor: i % 2 === 0 ? C.tealBg : C.goldBg }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                      style={{ backgroundColor: C.teal }}>
                      {i + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 mb-1">{source.name}</p>
                      <p className="text-sm text-gray-600 mb-2">{source.description}</p>
                      <a href={source.url} target="_blank" rel="noopener noreferrer"
                        className="text-xs font-semibold hover:underline"
                        style={{ color: C.teal }}>
                        {source.url} →
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Methodology notes */}
              <SectionHeader icon="🔬" title="Methodology Notes"
                subtitle="How each section of this report was calculated" />
              <div className="space-y-3">
                {[
                  { category: 'Market Sizing (TAM/SAM/SOM)', note: 'Estimated using industry growth benchmarks for Ghana, World Bank sector data, and AI analysis calibrated to Ghanaian purchasing power and population demographics. TAM represents the full industry; SAM is approximately 30–60% of TAM based on your model; SOM is 5–20% of SAM as a realistic year-1 target.' },
                  { category: 'Competitor Analysis',         note: "AI-identified competitors are based on known market participants in Ghana's industry landscape. Manual verification against current market conditions is recommended before making strategic decisions." },
                  { category: 'Trend Analysis',              note: 'Google Trends data reflects relative search interest in Ghana over a 12-month period. An index of 100 = peak popularity; 50 = half of peak. This is a relative metric, not an absolute volume figure.' },
                  { category: 'AI Scores (Risk & Success)',  note: 'Scores are generated by Gemini AI based on market conditions, competition level, and industry benchmarks. They are indicative estimates — not guarantees of business outcome.' },
                  { category: 'Funding Opportunities',       note: 'Matched from a curated database of Ghana-specific funding sources. Always verify amounts, deadlines, and eligibility criteria directly with providers before applying.' },
                ].map((item, i) => (
                  <div key={i} className="p-4 rounded-lg border" style={{ borderColor: C.goldLight }}>
                    <p className="text-sm font-bold mb-1" style={{ color: C.teal }}>{item.category}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{item.note}</p>
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="mt-6 p-4 rounded-lg" style={{ backgroundColor: '#fff8f0', border: '1px solid #f5a623' }}>
                <p className="text-xs text-gray-600 leading-relaxed">
                  <span className="font-bold text-amber-700">⚠️ Disclaimer: </span>
                  This report is generated by AI and is intended as a starting point for market research,
                  not a substitute for professional advice. ArcheLab makes no guarantees regarding the
                  accuracy of market estimates or the success of any business venture. Always conduct your
                  own primary research and consult relevant professionals before making major business decisions.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Export CTA ───────────────────────────────────────────────────── */}
        <div className="mt-8 rounded-xl p-8 text-center shadow-sm border-2"
          style={{ backgroundColor: C.tealDark, borderColor: C.gold }}>
          <h3 className="text-2xl font-bold text-white mb-2">📥 Download Your Full Report</h3>
          <p className="text-white opacity-70 text-sm mb-6">
            Save a professional PDF to share with investors, partners, mentors, or your team.
          </p>
          <button onClick={handleExportPDF}
            className="px-8 py-4 rounded-lg font-bold text-lg transition shadow-xl hover:opacity-90"
            style={{ backgroundColor: C.gold, color: C.tealDark }}>
            Export to PDF
          </button>
        </div>

      </div>

      {/* Floating AI Chat */}
      <ProjectChat projectId={id} />

    </div>
  );
};

export default Results;