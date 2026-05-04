import { homeIconMap } from '@/components/home/home-icons';

export default function HomeIcon({ name, className = 'h-5 w-5' }) {
  const Icon = homeIconMap[name] || homeIconMap['fa-chart-pie'];
  return <Icon className={className} aria-hidden="true" />;
}
