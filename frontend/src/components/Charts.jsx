import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  LineChart,
  Line,
  CartesianGrid
} from 'recharts';

// Custom Tooltip component for premium look
const CustomTooltip = ({ active, payload, label, formatter }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f172a]/95 border border-gray-800 rounded-lg p-3 shadow-glass text-xs">
        {label && <p className="text-gray-400 mb-1 font-semibold">{label}</p>}
        {payload.map((item, idx) => (
          <p key={idx} style={{ color: item.color }} className="font-medium">
            {item.name}: {formatter ? formatter(item.value) : item.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// 1. Healthy vs Waste Pie Chart
export const WastePieChart = ({ data }) => {
  // data should be like: [{ name: 'Healthy', value: 80 }, { name: 'Waste Candidates', value: 20 }]
  const COLORS = ['#10b981', '#ef4444'];

  return (
    <div className="w-full h-64 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            iconType="circle"
            formatter={(value) => <span className="text-xs font-semibold text-gray-300">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// 2. Top Costly Waste Resources Bar Chart
export const TopWasteBarChart = ({ data }) => {
  // data should be like: [{ name: 'Resource A', cost: 1200 }, ...]
  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis 
            dataKey="name" 
            stroke="#9ca3af" 
            fontSize={9}
            tickLine={false}
          />
          <YAxis 
            stroke="#9ca3af" 
            fontSize={9}
            tickLine={false}
            tickFormatter={(value) => `$${value}`}
          />
          <Tooltip content={<CustomTooltip formatter={(v) => `$${v.toFixed(2)}`} />} />
          <Bar dataKey="cost" name="Monthly Cost" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill="#3b82f6" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// 3. Savings Opportunity Timeline Line Chart
export const SavingsLineChart = ({ totalSavings }) => {
  // Projects optimization timeline over 6 months
  const projectSavingsData = [
    { month: 'Initial', cost: 100, savings: 0 },
    { month: 'Month 1', cost: 85, savings: totalSavings * 0.25 },
    { month: 'Month 2', cost: 70, savings: totalSavings * 0.55 },
    { month: 'Month 3', cost: 55, savings: totalSavings * 0.80 },
    { month: 'Month 4', cost: 48, savings: totalSavings * 0.90 },
    { month: 'Month 5', cost: 45, savings: totalSavings * 1.00 },
  ];

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={projectSavingsData}
          margin={{ top: 10, right: 15, left: -10, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
          <XAxis 
            dataKey="month" 
            stroke="#9ca3af" 
            fontSize={10}
            tickLine={false}
          />
          <YAxis 
            stroke="#9ca3af" 
            fontSize={10}
            tickLine={false}
            tickFormatter={(value) => `$${value.toFixed(0)}`}
          />
          <Tooltip content={<CustomTooltip formatter={(v) => `$${v.toFixed(2)}`} />} />
          <Legend 
            verticalAlign="top"
            height={36}
            formatter={(value) => <span className="text-xs font-semibold text-gray-300">{value}</span>}
          />
          <Line 
            type="monotone" 
            dataKey="savings" 
            name="Cumulative Savings" 
            stroke="#06b6d4" 
            strokeWidth={3}
            activeDot={{ r: 6 }} 
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
