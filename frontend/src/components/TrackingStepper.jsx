import React from 'react';
import { 
  CheckCircle2, Package, Truck, MapPin, 
  AlertTriangle, RotateCcw, Clock 
} from 'lucide-react';

const STEPS = [
  { key: 'CREATED', label: 'Order Placed', desc: 'Order details confirmed', icon: Clock },
  { key: 'ASSIGNED', label: 'Assigned', desc: 'Delivery agent allocated', icon: Package },
  { key: 'PICKED_UP', label: 'Picked Up', desc: 'Collected from sender', icon: Package },
  { key: 'IN_TRANSIT', label: 'In Transit', desc: 'Moving to destination', icon: Truck },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', desc: 'Arriving today', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', desc: 'Package received safely', icon: CheckCircle2 },
];

export default function TrackingStepper({ currentStatus, failureReason, attemptCount = 1, rescheduledDate }) {
  const isFailed = currentStatus === 'FAILED';
  const isRescheduled = currentStatus === 'RESCHEDULED';
  const isCancelled = currentStatus === 'CANCELLED';

  const getStepIndex = (status) => {
    switch (status) {
      case 'CREATED': return 0;
      case 'ASSIGNED': return 1;
      case 'PICKED_UP': return 2;
      case 'IN_TRANSIT': return 3;
      case 'OUT_FOR_DELIVERY': return 4;
      case 'DELIVERED': return 5;
      case 'FAILED': return 4; // Failed during delivery
      case 'RESCHEDULED': return 4;
      default: return 0;
    }
  };

  const activeIndex = getStepIndex(currentStatus);

  return (
    <div className="w-full py-4">
      {/* Stepper Line & Nodes */}
      <div className="relative">
        {/* Background Track */}
        <div className="absolute top-5 left-6 right-6 h-1 bg-slate-700/60 rounded -translate-y-1/2 z-0" />
        
        {/* Completed Progress Track */}
        <div 
          className={`absolute top-5 left-6 h-1 rounded -translate-y-1/2 z-0 transition-all duration-700 ${
            isFailed ? 'bg-gradient-to-r from-brand-500 via-amber-500 to-rose-500' : 'bg-gradient-to-r from-brand-500 to-emerald-500'
          }`}
          style={{ width: `${Math.min(100, Math.max(0, (activeIndex / (STEPS.length - 1)) * 100))}%` }}
        />

        <div className="relative z-10 flex justify-between items-start">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < activeIndex || (idx === activeIndex && currentStatus === 'DELIVERED');
            const isCurrent = idx === activeIndex && currentStatus !== 'DELIVERED';
            const Icon = step.icon;

            let nodeStyles = "bg-slate-800 border-slate-600 text-slate-400";
            if (isCompleted) {
              nodeStyles = "bg-emerald-500 border-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20";
            } else if (isCurrent) {
              if (isFailed) {
                nodeStyles = "bg-rose-500 border-rose-400 text-white shadow-lg shadow-rose-500/30 animate-pulse";
              } else if (isRescheduled) {
                nodeStyles = "bg-orange-500 border-orange-400 text-white shadow-lg shadow-orange-500/30";
              } else {
                nodeStyles = "bg-brand-500 border-brand-300 text-white shadow-lg shadow-brand-500/30 ring-4 ring-brand-500/20";
              }
            }

            return (
              <div key={step.key} className="flex flex-col items-center text-center max-w-[100px]">
                <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${nodeStyles}`}>
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isCurrent && isFailed ? (
                    <AlertTriangle className="w-5 h-5" />
                  ) : isCurrent && isRescheduled ? (
                    <RotateCcw className="w-5 h-5" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                <div className="mt-2.5">
                  <p className={`text-xs font-semibold ${isCurrent ? 'text-white' : isCompleted ? 'text-emerald-400' : 'text-slate-400'}`}>
                    {step.label}
                  </p>
                  <p className="text-[10px] text-slate-400 hidden sm:block mt-0.5 leading-tight">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Failure or Reschedule Special Alert Banner */}
      {isFailed && (
        <div className="mt-6 p-4 rounded-xl bg-rose-950/40 border border-rose-500/40 flex items-start gap-3 text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-rose-300">Delivery Attempt #{attemptCount} Unsuccessful</p>
            <p className="mt-0.5 text-rose-200/90">
              Reason: <span className="font-medium text-white">{failureReason || "Customer unreachable / Door locked"}</span>.
            </p>
            <p className="mt-1 text-slate-300">
              You can reschedule this shipment for a convenient delivery date & time slot.
            </p>
          </div>
        </div>
      )}

      {isRescheduled && (
        <div className="mt-6 p-4 rounded-xl bg-orange-950/40 border border-orange-500/40 flex items-start gap-3 text-orange-200">
          <RotateCcw className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-orange-300">Delivery Rescheduled (Attempt #{attemptCount})</p>
            <p className="mt-0.5 text-orange-200/90">
              Scheduled Date: <span className="font-medium text-white">{rescheduledDate || "Upcoming slot"}</span>. Delivery partner is being dispatched.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
