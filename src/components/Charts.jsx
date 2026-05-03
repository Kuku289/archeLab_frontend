// ====================================================================
// Charts Component - Data Visualization for Market Research
// ====================================================================
// Purpose: Display beautiful charts for TAM/SAM/SOM, trends, etc.
// Uses Recharts library with ArcheLab's official teal & gold colors
// ====================================================================

import React from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadialBarChart,
  RadialBar
} from 'recharts';


// Based on the ArcheLab logo brand colors
const COLORS = {
  // Brand Colors from Logo
  teal: '#1a5f7a',         // Primary - Deep Teal (main text)
  gold: '#d4a574',         // Secondary - Golden Amber (arc)
  
  // Variations for UI
  tealDark: '#134e5e',     // Darker teal for hover states
  tealLight: '#2a7f9f',    // Lighter teal for accents
  goldDark: '#c89666',     // Darker gold
  goldLight: '#e6c9a8',    // Lighter gold
  
  // Supporting Colors
  success: '#10b981',      // Green for positive metrics
  warning: '#f59e0b',      // Amber for moderate
  danger: '#ef4444',       // Red for risks
  
  // Neutrals
  white: '#ffffff',
  gray50: '#f9fafb',
  gray600: '#4b5563',
  gray800: '#1f2937'
};

/**
 * ====================================================================
 * CUSTOM TOOLTIP COMPONENT (moved outside render for React rules)
 * ====================================================================
 */
const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-lg shadow-xl border-2" style={{ borderColor: COLORS.teal }}>
        <p className="font-bold" style={{ color: COLORS.teal }}>
          {payload[0].payload.fullName}
        </p>
        <p className="text-lg font-semibold" style={{ color: payload[0].fill }}>
          GHS {payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

/**
 * Shows TAM → SAM → SOM as a funnel
 * Helps visualize the market opportunity progression
 * Uses ArcheLab teal & gold gradient
 */
export const MarketSizeFunnel = ({ marketAnalysis }) => {
  
  // PREPARE DATA for the chart
  // Convert market sizes to chart-friendly format
  const data = [
    {
      name: 'TAM',
      fullName: 'Total Addressable Market',
      value: marketAnalysis?.TAM || 0,
      fill: COLORS.teal  // ArcheLab teal
    },
    {
      name: 'SAM',
      fullName: 'Serviceable Market',
      value: marketAnalysis?.SAM || 0,
      fill: COLORS.tealLight  // Lighter teal
    },
    {
      name: 'SOM',
      fullName: 'Obtainable Market',
      value: marketAnalysis?.SOM || 0,
      fill: COLORS.gold  // ArcheLab gold
    }
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-6 rounded" style={{ backgroundColor: COLORS.teal }}></div>
        <h3 className="text-xl font-bold" style={{ color: COLORS.teal }}>
          Market Size Analysis
        </h3>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" stroke={COLORS.gray600} style={{ fontWeight: 600 }} />
          <YAxis 
            stroke={COLORS.gray600} 
            tickFormatter={(value) => `${(value / 1000)}k`}
            style={{ fontWeight: 500 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      
      {/* LEGEND EXPLANATION */}
      <div className="mt-4 space-y-2 text-sm bg-gray-50 p-4 rounded-lg">
        <p className="flex items-start gap-2">
          <span className="font-bold" style={{ color: COLORS.teal }}>TAM:</span>
          <span className="text-gray-600">Everyone who could buy in this market</span>
        </p>
        <p className="flex items-start gap-2">
          <span className="font-bold" style={{ color: COLORS.tealLight }}>SAM:</span>
          <span className="text-gray-600">Who you can realistically reach</span>
        </p>
        <p className="flex items-start gap-2">
          <span className="font-bold" style={{ color: COLORS.gold }}>SOM:</span>
          <span className="text-gray-600">Who you'll actually get in year 1</span>
        </p>
      </div>
    </div>
  );
};

/**
  * Radial gauge showing success probability percentage
 * Uses ArcheLab gold for high success, teal for moderate
 */
export const SuccessProbabilityGauge = ({ aiInsights }) => {
  
  const successProbability = aiInsights?.successProbability || 0;
  
  // PREPARE DATA for radial bar chart
  // Color changes based on probability: High = Gold, Medium = Teal, Low = Warning
  const data = [
    {
      name: 'Success',
      value: successProbability,
      fill: successProbability >= 70 ? COLORS.gold : 
            successProbability >= 50 ? COLORS.teal : 
            COLORS.warning
    }
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-6 rounded" style={{ backgroundColor: COLORS.gold }}></div>
        <h3 className="text-xl font-bold" style={{ color: COLORS.teal }}>
          Success Probability
        </h3>
      </div>
      
      <ResponsiveContainer width="100%" height={250}>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="90%"
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar
            minAngle={15}
            background={{ fill: '#f3f4f6' }}
            clockWise
            dataKey="value"
            cornerRadius={10}
          />
          <text
            x="50%"
            y="45%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-5xl font-bold"
            fill={data[0].fill}
          >
            {successProbability}%
          </text>
          <text
            x="50%"
            y="60%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-sm"
            fill={COLORS.gray600}
          >
            Success Rate
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
      
      {/* SUCCESS INTERPRETATION */}
      <div className="text-center mt-4 p-3 rounded-lg" style={{ 
        backgroundColor: successProbability >= 70 ? '#fef3c7' : 
                        successProbability >= 50 ? '#dbeafe' : '#fee2e2'
      }}>
        <p className="text-sm font-semibold" style={{ 
          color: successProbability >= 70 ? COLORS.gold : 
                 successProbability >= 50 ? COLORS.teal : 
                 COLORS.danger
        }}>
          {successProbability >= 70 && '🎉 High probability of success!'}
          {successProbability >= 50 && successProbability < 70 && '👍 Good chances with proper execution'}
          {successProbability < 50 && '⚠️ Challenging - focus on differentiation'}
        </p>
      </div>
    </div>
  );
};

/**
 * ====================================================================
 * RISK SCORE GAUGE
 * ====================================================================
 * Shows the risk level for the business idea
 * Lower is better! Uses ArcheLab teal for low risk
 */
export const RiskScoreGauge = ({ aiInsights }) => {
  
  const riskScore = aiInsights?.riskScore || 50;
  
  // PREPARE DATA
  // Color coding: Low risk = teal, Medium = gold, High = danger
  const data = [
    {
      name: 'Risk',
      value: riskScore,
      fill: riskScore <= 40 ? COLORS.teal : 
            riskScore <= 70 ? COLORS.gold : 
            COLORS.danger
    }
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-6 rounded" style={{ backgroundColor: COLORS.gold }}></div>
        <h3 className="text-xl font-bold" style={{ color: COLORS.teal }}>
          Risk Assessment
        </h3>
      </div>
      
      <ResponsiveContainer width="100%" height={250}>
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="60%"
          outerRadius="90%"
          data={data}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar
            minAngle={15}
            background={{ fill: '#f3f4f6' }}
            clockWise
            dataKey="value"
            cornerRadius={10}
          />
          <text
            x="50%"
            y="45%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-5xl font-bold"
            fill={data[0].fill}
          >
            {riskScore}
          </text>
          <text
            x="50%"
            y="60%"
            textAnchor="middle"
            dominantBaseline="middle"
            className="text-sm"
            fill={COLORS.gray600}
          >
            Risk Score
          </text>
        </RadialBarChart>
      </ResponsiveContainer>
      
      {/* RISK INTERPRETATION */}
      <div className="text-center mt-4 p-3 rounded-lg" style={{ 
        backgroundColor: riskScore <= 40 ? '#dbeafe' : 
                        riskScore <= 70 ? '#fef3c7' : '#fee2e2'
      }}>
        <p className="text-sm font-semibold" style={{ 
          color: riskScore <= 40 ? COLORS.teal : 
                 riskScore <= 70 ? COLORS.gold : 
                 COLORS.danger
        }}>
          {riskScore <= 40 && '✅ Low Risk - Great opportunity!'}
          {riskScore > 40 && riskScore <= 70 && '⚠️ Moderate Risk - Manageable with planning'}
          {riskScore > 70 && '🚨 High Risk - Careful consideration needed'}
        </p>
      </div>
    </div>
  );
};

/**
 * ====================================================================
 * COMPETITION LEVEL CHART
 * ====================================================================
 * Visual representation of competition intensity
 * Uses ArcheLab colors for branding
 */
export const CompetitionChart = ({ competitorAnalysis }) => {
  
  const competitorCount = competitorAnalysis?.competitorCount || 0;
  const competitionLevel = competitorAnalysis?.competitionLevel || 'Unknown';
  
  // CREATE PIE DATA
  // Shows market share distribution
  const data = [
    { name: 'Your Opportunity', value: 25, fill: COLORS.gold },
    { name: 'Main Competitors', value: competitorCount > 0 ? 50 : 0, fill: COLORS.teal },
    { name: 'Other Players', value: competitorCount > 0 ? 25 : 0, fill: COLORS.tealLight }
  ];

  // GET competition level color
  const getLevelColor = (level) => {
    switch(level) {
      case 'Low': return COLORS.teal;
      case 'Moderate': return COLORS.gold;
      case 'High': return COLORS.warning;
      case 'Very High': return COLORS.danger;
      default: return COLORS.gray600;
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1 h-6 rounded" style={{ backgroundColor: COLORS.teal }}></div>
        <h3 className="text-xl font-bold" style={{ color: COLORS.teal }}>
          Competition Overview
        </h3>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: COLORS.gray50 }}>
          <p className="text-4xl font-bold" style={{ color: COLORS.teal }}>
            {competitorCount}
          </p>
          <p className="text-sm font-medium text-gray-600 mt-1">Active Competitors</p>
        </div>
        <div className="text-center p-4 rounded-lg" style={{ backgroundColor: COLORS.gray50 }}>
          <p className="text-xl font-bold" style={{ color: getLevelColor(competitionLevel) }}>
            {competitionLevel}
          </p>
          <p className="text-sm font-medium text-gray-600 mt-1">Competition Level</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      {/* Top Competitors List */}
      {competitorAnalysis?.topCompetitors && competitorAnalysis.topCompetitors.length > 0 && (
        <div className="mt-4 p-4 rounded-lg" style={{ backgroundColor: COLORS.gray50 }}>
          <p className="text-sm font-semibold mb-2" style={{ color: COLORS.teal }}>
            Top Competitors:
          </p>
          <ul className="space-y-1">
            {competitorAnalysis.topCompetitors.slice(0, 3).map((competitor, index) => (
              <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                <span style={{ color: COLORS.gold }}>•</span>
                {competitor}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};