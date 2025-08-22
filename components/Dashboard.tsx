
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AnalysisResult } from '../types';
import { ThumbsUpIcon, ThumbsDownIcon, MinusCircleIcon, ScaleIcon, SparklesIcon } from './icons';

interface DashboardProps {
  results: AnalysisResult[];
}

const sentimentColors = {
  positive: '#14b8a6', // teal-500
  neutral: '#64748b', // slate-500
  negative: '#d946ef', // fuchsia-500
};


const Dashboard: React.FC<DashboardProps> = ({ results }) => {
  const summary = useMemo(() => {
    if (results.length === 0) {
      return {
        total: 0,
        positive: 0,
        neutral: 0,
        negative: 0,
        avgConfidence: 0,
      };
    }
    const positive = results.filter(r => r.sentiment === 'positive').length;
    const neutral = results.filter(r => r.sentiment === 'neutral').length;
    const negative = results.filter(r => r.sentiment === 'negative').length;
    const totalConfidence = results.reduce((sum, r) => sum + r.confidence, 0);
    
    return {
      total: results.length,
      positive,
      neutral,
      negative,
      avgConfidence: totalConfidence / results.length,
    };
  }, [results]);

  const chartData = [
    { name: 'Positive', count: summary.positive, fill: sentimentColors.positive },
    { name: 'Neutral', count: summary.neutral, fill: sentimentColors.neutral },
    { name: 'Negative', count: summary.negative, fill: sentimentColors.negative },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatCard icon={ThumbsUpIcon} title="Positive" value={summary.positive} total={summary.total} color="text-teal-400" />
      <StatCard icon={MinusCircleIcon} title="Neutral" value={summary.neutral} total={summary.total} color="text-slate-400" />
      <StatCard icon={ThumbsDownIcon} title="Negative" value={summary.negative} total={summary.total} color="text-fuchsia-400" />
      <StatCard icon={ScaleIcon} title="Avg. Confidence" value={`${(summary.avgConfidence * 100).toFixed(1)}%`} color="text-cyan-400" />

      <div className="md:col-span-2 lg:col-span-4 bg-slate-900/50 rounded-lg p-6 border border-slate-700/80 shadow-2xl backdrop-blur-xl">
        <h3 className="text-xl font-semibold mb-4 text-white flex items-center"><SparklesIcon className="w-5 h-5 mr-2 text-cyan-400" />Sentiment Distribution</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'rgba(100, 116, 139, 0.1)' }}
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '0.5rem' }}
                labelStyle={{ color: '#f8fafc' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

interface StatCardProps {
    icon: React.ElementType;
    title: string;
    value: number | string;
    total?: number;
    color: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon: Icon, title, value, total, color }) => {
    const percentage = total && typeof value === 'number' && total > 0 ? (value / total * 100).toFixed(1) : null;
    return (
        <div className="bg-slate-900/50 rounded-lg p-5 border border-slate-700/80 flex items-start space-x-4 shadow-2xl backdrop-blur-xl">
            <div className={`p-2 bg-slate-800/50 rounded-md ${color}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <p className="text-sm text-slate-400">{title}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
                {percentage && <p className="text-xs text-slate-500">{percentage}% of total</p>}
            </div>
        </div>
    );
};

export default Dashboard;