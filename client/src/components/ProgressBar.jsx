// ProgressBar shows how many pre-orders a campaign has vs its target.
// Props:
//   current  – number of pre-orders so far
//   target   – goal number of pre-orders

function ProgressBar({ current, target }) {
  // Calculate percentage, cap at 100% so the bar doesn't overflow
  const percent = Math.min(Math.round((current / target) * 100), 100);

  return (
    <div className="w-full">
      {/* The track (grey background) */}
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        {/* The fill (yellow) — width is set dynamically via inline style */}
        <div
          className="bg-yellow-400 h-2.5 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        ></div>
      </div>

      {/* Numbers below the bar */}
      <div className="flex justify-between mt-1 text-xs text-gray-400">
        <span>{current} pre-orders</span>
        <span>{percent}% of {target}</span>
      </div>
    </div>
  );
}

export default ProgressBar;
