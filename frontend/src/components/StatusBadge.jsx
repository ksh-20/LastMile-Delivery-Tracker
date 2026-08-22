import React from 'react';
import { 
  CheckCircle2, Clock, Truck, Package, 
  AlertTriangle, RotateCcw, XCircle, UserCheck 
} from 'lucide-react';

export const getStatusConfig = (status) => {
  switch (status) {
    case 'CREATED':
      return {
        label: 'Order Created',
        bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
        dot: 'bg-blue-400',
        icon: Package,
      };
    case 'ASSIGNED':
      return {
        label: 'Agent Assigned',
        bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30',
        dot: 'bg-indigo-400',
        icon: UserCheck,
      };
    case 'PICKED_UP':
      return {
        label: 'Picked Up',
        bg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30',
        dot: 'bg-cyan-400',
        icon: Package,
      };
    case 'IN_TRANSIT':
      return {
        label: 'In Transit',
        bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
        dot: 'bg-amber-400 animate-pulse',
        icon: Truck,
      };
    case 'OUT_FOR_DELIVERY':
      return {
        label: 'Out for Delivery',
        bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
        dot: 'bg-purple-400 animate-ping',
        icon: Truck,
      };
    case 'DELIVERED':
      return {
        label: 'Delivered',
        bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        dot: 'bg-emerald-400',
        icon: CheckCircle2,
      };
    case 'FAILED':
      return {
        label: 'Delivery Failed',
        bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
        dot: 'bg-rose-400 animate-pulse',
        icon: AlertTriangle,
      };
    case 'RESCHEDULED':
      return {
        label: 'Rescheduled',
        bg: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
        dot: 'bg-orange-400',
        icon: RotateCcw,
      };
    case 'CANCELLED':
      return {
        label: 'Cancelled',
        bg: 'bg-slate-500/10 text-slate-400 border-slate-500/30',
        dot: 'bg-slate-400',
        icon: XCircle,
      };
    default:
      return {
        label: status || 'Unknown',
        bg: 'bg-slate-700/20 text-slate-300 border-slate-600/30',
        dot: 'bg-slate-400',
        icon: Clock,
      };
  }
};

export default function StatusBadge({ status, size = 'md', showIcon = true }) {
  const config = getStatusConfig(status);
  const Icon = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  }[size] || 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border backdrop-blur-sm shadow-sm ${config.bg} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {showIcon && <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />}
      <span>{config.label}</span>
    </span>
  );
}
