import { Link } from "react-router-dom";
import ProgressBar from "./ProgressBar";

// CampaignCard – one card in the Home page grid.
// Props: campaign object from our fake data

function CampaignCard({ campaign }) {
  // Calculate days left until deadline
  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(campaign.deadline) - new Date()) / (1000 * 60 * 60 * 24)
    )
  );

  // Status badge colors
  const statusColors = {
    live: "bg-green-500/20 text-green-400",
    funded: "bg-yellow-500/20 text-yellow-400",
    failed: "bg-red-500/20 text-red-400",
    pending: "bg-gray-500/20 text-gray-400",
  };

  return (
    <Link
      to={`/campaigns/${campaign.id}`}
      className="block bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-yellow-400/50 transition group"
    >
      {/* Campaign image */}
      <div className="overflow-hidden">
        <img
          src={campaign.image_url}
          alt={campaign.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition duration-300"
        />
      </div>

      {/* Card body */}
      <div className="p-4">
        {/* Status badge + days left */}
        <div className="flex items-center justify-between mb-2">
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[campaign.status]}`}
          >
            {campaign.status.toUpperCase()}
          </span>
          {campaign.status === "live" && (
            <span className="text-xs text-gray-400">
              {daysLeft} days left
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-white font-semibold text-sm mb-2 line-clamp-2">
          {campaign.title}
        </h3>

        {/* Price comparison */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-yellow-400 font-bold text-sm">
            ₹{campaign.early_bird_price}
          </span>
          <span className="text-gray-500 line-through text-xs">
            ₹{campaign.launch_price}
          </span>
          <span className="text-green-400 text-xs">
            {Math.round(
              ((campaign.launch_price - campaign.early_bird_price) /
                campaign.launch_price) *
                100
            )}
            % off
          </span>
        </div>

        {/* Progress bar */}
        <ProgressBar
          current={campaign.current_preorders}
          target={campaign.target_preorders}
        />

        {/* Creator */}
        <p className="text-xs text-gray-500 mt-3">
          by {campaign.creator_name}
        </p>
      </div>
    </Link>
  );
}

export default CampaignCard;
