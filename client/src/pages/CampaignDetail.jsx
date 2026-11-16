import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ProgressBar from "../components/ProgressBar";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [preordering, setPreordering] = useState(false);
  const [preorderSuccess, setPreorderSuccess] = useState("");

  const fetchCampaign = async () => {
    try {
      const data = await api.getCampaignById(id);
      setCampaign(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaign();
  }, [id]);

  const handlePreorder = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setPreordering(true);
    setError("");
    setPreorderSuccess("");

    try {
      const res = await api.preorderCampaign(id);
      setPreorderSuccess(res.message || "Pre-order reserved successfully!");
      // Reload campaign to update numbers
      await fetchCampaign();
    } catch (err) {
      setError(err.message);
    } finally {
      setPreordering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-yellow-400">
        Loading campaign details...
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl text-white mb-4">
            {error || "Campaign Not Found"}
          </h1>
          <Link to="/" className="text-yellow-400 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date(campaign.deadline) - new Date()) / (1000 * 60 * 60 * 24)
    )
  );

  const discount = Math.round(
    ((campaign.launch_price - campaign.early_bird_price) /
      campaign.launch_price) *
      100
  );

  const statusColors = {
    live: "bg-green-500/20 text-green-400",
    funded: "bg-yellow-500/20 text-yellow-400",
    failed: "bg-red-500/20 text-red-400",
    pending: "bg-gray-500/20 text-gray-400",
  };

  const isCreator = user?.id === campaign.creator_id;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          to="/"
          className="text-gray-400 hover:text-yellow-400 text-sm mb-6 inline-block"
        >
          ← Back to Campaigns
        </Link>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {preorderSuccess && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm p-4 rounded-xl mb-6 flex items-center justify-between">
            <span>🎉 {preorderSuccess}</span>
            <Link to="/dashboard" className="underline font-semibold">
              View in Dashboard
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <img
              src={campaign.image_url}
              alt={campaign.title}
              className="w-full rounded-xl object-cover max-h-96"
            />
          </div>

          <div>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                statusColors[campaign.status] || "bg-gray-700 text-gray-300"
              }`}
            >
              {campaign.status.toUpperCase()}
            </span>

            <h1 className="text-2xl font-bold text-white mt-3 mb-4">
              {campaign.title}
            </h1>

            <p className="text-gray-400 text-sm mb-6 leading-relaxed whitespace-pre-line">
              {campaign.description}
            </p>

            <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-2xl font-bold text-yellow-400">
                  ₹{Number(campaign.early_bird_price).toLocaleString("en-IN")}
                </span>
                <span className="text-gray-500 line-through">
                  ₹{Number(campaign.launch_price).toLocaleString("en-IN")}
                </span>
                <span className="text-green-400 text-sm font-medium">
                  {discount}% off
                </span>
              </div>
              <p className="text-xs text-gray-500">Early-bird price</p>
            </div>

            <div className="mb-6">
              <ProgressBar
                current={campaign.current_preorders || 0}
                target={campaign.target_preorders}
              />
            </div>

            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <p className="text-xl font-bold text-white">
                  {campaign.current_preorders || 0}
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

            {campaign.status === "live" ? (
              isCreator ? (
                <div className="w-full bg-gray-800 text-gray-400 py-3 rounded-lg text-center text-sm">
                  You created this campaign
                </div>
              ) : (
                <button
                  onClick={handlePreorder}
                  disabled={preordering}
                  className="w-full bg-yellow-400 text-gray-900 font-semibold py-3 rounded-lg hover:bg-yellow-300 transition text-lg cursor-pointer disabled:opacity-50"
                >
                  {preordering
                    ? "Processing..."
                    : `Pre-order for ₹${Number(
                        campaign.early_bird_price
                      ).toLocaleString("en-IN")}`}
                </button>
              )
            ) : campaign.status === "funded" ? (
              <div className="w-full bg-yellow-500/20 text-yellow-400 font-semibold py-3 rounded-lg text-center text-lg">
                🎉 Campaign Funded!
              </div>
            ) : campaign.status === "failed" ? (
              <div className="w-full bg-red-500/20 text-red-400 font-semibold py-3 rounded-lg text-center text-lg">
                Campaign did not reach its target
              </div>
            ) : (
              <div className="w-full bg-gray-800 text-gray-300 font-semibold py-3 rounded-lg text-center text-lg">
                Pending Admin Approval
              </div>
            )}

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
