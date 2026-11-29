function TenureSelector({ plans = [], selectedMonths, onSelect }) {
  const sorted = [...plans].sort((a, b) => a.months - b.months);
  const baseRent = sorted[0]?.monthlyRent || 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-sm font-semibold text-brand-espresso">Choose Rental Tenure</span>
        <span className="text-xs text-brand-muted">Longer tenure = lower rent</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5" role="radiogroup" aria-label="Rental tenure">
        {sorted.map((plan) => {
          const isSelected = plan.months === selectedMonths;
          const savings =
            baseRent > plan.monthlyRent
              ? Math.round(((baseRent - plan.monthlyRent) / baseRent) * 100)
              : 0;

          return (
            <button
              key={plan.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(plan)}
              className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-lg border text-center transition min-h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-caramel ${
                isSelected
                  ? 'bg-brand-cocoa text-white border-brand-cocoa shadow-sm'
                  : 'bg-white text-brand-espresso border-brand-border hover:border-brand-caramel'
              }`}
            >
              <span className="text-sm font-bold tabular-nums">{plan.months} mo</span>
              {savings > 0 && (
                <span
                  className={`text-[10px] font-semibold mt-0.5 ${
                    isSelected ? 'text-brand-cream' : 'text-green-700'
                  }`}
                >
                  Save {savings}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default TenureSelector;
