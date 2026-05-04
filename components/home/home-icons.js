import {
  FaArrowRight,
  FaBolt,
  FaChartBar,
  FaChartLine,
  FaChartPie,
  FaHandshake,
  FaSackDollar,
  FaShieldHalved,
  FaUsers,
} from 'react-icons/fa6';

export const homeIconMap = {
  'fa-arrow-right': FaArrowRight,
  'fa-bolt': FaBolt,
  'fa-chart-bar': FaChartBar,
  'fa-chart-line': FaChartLine,
  'fa-chart-pie': FaChartPie,
  'fa-handshake': FaHandshake,
  'fa-sack-dollar': FaSackDollar,
  'fa-shield-halved': FaShieldHalved,
  'fa-users': FaUsers,
};

const accentByColor = {
  '#6366f1': {
    border: 'border-indigo-200',
    bg: 'bg-indigo-50',
    icon: 'text-indigo-500',
  },
  '#2563eb': {
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    icon: 'text-blue-600',
  },
  '#059669': {
    border: 'border-emerald-200',
    bg: 'bg-emerald-50',
    icon: 'text-emerald-600',
  },
  '#f59e0b': {
    border: 'border-amber-200',
    bg: 'bg-amber-50',
    icon: 'text-amber-500',
  },
};

export function getFeatureAccentClasses(color) {
  return accentByColor[String(color || '').toLowerCase()] || accentByColor['#2563eb'];
}
