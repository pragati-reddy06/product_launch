import { useParams, Link } from "react-router-dom";
import ProgressBar from "../components/ProgressBar";
import { campaigns } from "../data/campaigns";

// Campaign Detail page – shows full info about one campaign.
// useParams() grabs the :id from the URL (e.g. /campaigns/3 → id = "3").

function CampaignDetail() {
  const { id } = useParams();

  // Find the campaign by id (note: useParams gives us a string, so we convert)
  const campaign = campaigns.find((c) => c.id === Number(id));

  // If campaign not found, show a message
  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">Campaign Not Found</h1>
          <Link to="/" className="text-yellow-400 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Calculate days left
  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(campaign.deadline) - new Date()) / (1000 * 60 * 60 * 24)
    )
  );

  // Discount percentage
  const discount = Math.round(
    ((campaign.launch_price - campaign.early_bird_price) /
      campaign.launch_price) *
      100
  );

  // Status badge colors
  const statusColors = {
    live: "bg-green-500/20 text-green-400",
    funded: "bg-yellow-500/20 text-yellow-400",
    failed: "bg-red-500/20 text-red-400",
    pending: "bg-gray-500/20 text-gray-400",
  };

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Back link */}
        <Link
          to="/"
          className="text-gray-400 hover:text-yellow-400 text-sm mb-6 inline-block"
        >
          ← Back to Campaigns
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Image */}
          <div>
            <img
              src={campaign.image_url}
              alt={campaign.title}
              className="w-full rounded-xl object-cover"
            />
          </div>

          {/* Right: Details */}
          <div>
            {/* Status badge */}
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[campaign.status]}`}
            >
              {campaign.status.toUpperCase()}
            </span>

            <h1 className="text-2xl font-bold text-white mt-3 mb-4">
              {campaign.title}
            </h1>

            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              {campaign.description}
            </p>

            {/* Price card */}
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-2xl font-bold text-yellow-400">
                  ₹{campaign.early_bird_price}
                </span>
                <span className="text-gray-500 line-through">
                  ₹{campaign.launch_price}
                </span>
                <span className="text-green-400 text-sm font-medium">
                  {discount}% off
                </span>
              </div>
              <p className="text-xs text-gray-500">Early-bird price</p>
            </div>

            {/* Progress */}
            <div className="mb-6">
              <ProgressBar
                current={campaign.current_preorders}
                target={campaign.target_preorders}
              />
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <p className="text-xl font-bold text-white">
                  {campaign.current_preorders}
                </p>
                <p className="text-xs text-gray-500">Pre-orders</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-white">
                  {campaign.target_preorders}
                </p>
                <p className="text-xs text-gray-500">Target</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-white">
                  {campaign.status === "live" ? daysLeft : "—"}
                </p>
                <p className="text-xs text-gray-500">Days Left</p>
              </div>
            </div>

            {/* Pre-order button */}
            {campaign.status === "live" ? (
              <button
                onClick={() =>
                  alert(
                    "Pre-ordering will work after we build the backend (Module 6)!"
                  )
                }
                className="w-full bg-yellow-400 text-gray-900 font-semibold py-3 rounded-lg hover:bg-yellow-300 transition text-lg"
              >
                Pre-order for ₹{campaign.early_bird_price}
              </button>
            ) : campaign.status === "funded" ? (
              <div className="w-full bg-yellow-500/20 text-yellow-400 font-semibold py-3 rounded-lg text-center text-lg">
                🎉 Campaign Funded!
              </div>
            ) : campaign.status === "failed" ? (
              <div className="w-full bg-red-500/20 text-red-400 font-semibold py-3 rounded-lg text-center text-lg">
                Campaign did not reach its target
              </div>
            ) : null}

            {/* Creator info */}
            <p className="text-sm text-gray-500 mt-4">
              Created by{" "}
              <span className="text-gray-300">{campaign.creator_name}</span> on{" "}
              {new Date(campaign.created_at).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CampaignDetail;
