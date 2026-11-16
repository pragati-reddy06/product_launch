import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState("preorders");
  const [preorders, setPreorders] = useState([]);
  const [myCampaigns, setMyCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const loadData = async () => {
    try {
      const [ordersData, campaignsData] = await Promise.all([
        api.getMyPreorders(),
        api.getMyCampaigns(),
      ]);
      setPreorders(ordersData);
      setMyCampaigns(campaignsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (campaignId) => {
    try {
      await api.approveCampaign(campaignId);
      setActionMessage("Campaign approved and is now LIVE! 🚀");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case "reserved":
        return (
          <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
            ⏳ RESERVED (Funds Held)
          </span>
        );
      case "paid":
        return (
          <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-green-500/20 text-green-300 border border-green-500/30">
            ✓ PAID (Funded)
          </span>
        );
      case "refunded":
        return (
          <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
            ↩ REFUNDED (Full Return)
          </span>
        );
      default:
        return (
          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-700 text-gray-300">
            {status}
          </span>
        );
    }
  };

  const campaignStatusColors = {
    live: "bg-green-500/20 text-green-400",
    funded: "bg-yellow-500/20 text-yellow-400",
    failed: "bg-red-500/20 text-red-400",
    pending: "bg-amber-500/20 text-amber-400",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-yellow-400">
        Loading your dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <span className="text-sm text-gray-400">
            Logged in as <strong className="text-yellow-400">{user?.name}</strong>{" "}
            {isAdmin && (
              <span className="ml-1 text-xs bg-yellow-400/20 text-yellow-400 px-2 py-0.5 rounded border border-yellow-400/30">
                Admin
              </span>
            )}
          </span>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {actionMessage && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm p-4 rounded-xl mb-6">
            {actionMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-800">
          <button
            onClick={() => setActiveTab("preorders")}
            className={`pb-3 text-sm font-medium transition cursor-pointer ${
              activeTab === "preorders"
                ? "text-yellow-400 border-b-2 border-yellow-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            My Pre-orders ({preorders.length})
          </button>
          <button
            onClick={() => setActiveTab("campaigns")}
            className={`pb-3 text-sm font-medium transition cursor-pointer ${
              activeTab === "campaigns"
                ? "text-yellow-400 border-b-2 border-yellow-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            My Campaigns ({myCampaigns.length})
          </button>
        </div>

        {/* Pre-orders tab */}
        {activeTab === "preorders" && (
          <div className="space-y-4">
            {preorders.length === 0 ? (
              <div className="text-center py-12 bg-gray-900 border border-gray-800 rounded-xl p-8">
                <p className="text-gray-400 mb-3">You haven't backed any product ideas yet.</p>
                <Link
                  to="/"
                  className="bg-yellow-400 text-gray-950 font-bold px-4 py-2 rounded-lg text-sm hover:bg-yellow-300 transition inline-block"
                >
                  Explore Live Campaigns
                </Link>
              </div>
            ) : (
              preorders.map((order) => (
                <div
                  key={order.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    {order.campaign_image && (
                      <img
                        src={order.campaign_image}
                        alt={order.campaign_title}
                        className="w-16 h-16 object-cover rounded-lg border border-gray-800"
                      />
                    )}
                    <div>
                      <Link
                        to={`/campaigns/${order.campaign_id}`}
                        className="text-white font-semibold hover:text-yellow-400 transition text-sm sm:text-base block mb-1"
                      >
                        {order.campaign_title}
                      </Link>
                      <p className="text-xs text-gray-400">
                        Pre-ordered on{" "}
                        {new Date(order.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Campaign status:{" "}
                        <span className="capitalize text-gray-400 font-medium">
                          {order.campaign_status}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 border-gray-800 pt-3 sm:pt-0 gap-2">
                    <p className="text-yellow-400 font-bold text-base">
                      ₹{Number(order.amount).toLocaleString("en-IN")}
                    </p>
                    <div>{getOrderStatusBadge(order.status)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Campaigns tab */}
        {activeTab === "campaigns" && (
          <div className="space-y-4">
            {myCampaigns.length === 0 ? (
              <div className="text-center py-12 bg-gray-900 border border-gray-800 rounded-xl p-8">
                <p className="text-gray-400 mb-3">You haven't created any campaigns yet.</p>
                <Link
                  to="/campaigns/new"
                  className="bg-yellow-400 text-gray-950 font-bold px-4 py-2 rounded-lg text-sm hover:bg-yellow-300 transition inline-block"
                >
                  Create a Campaign
                </Link>
              </div>
            ) : (
              myCampaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <Link
                      to={`/campaigns/${camp.id}`}
                      className="text-white font-semibold text-sm sm:text-base hover:text-yellow-400 transition block mb-1"
                    >
                      {camp.title}
                    </Link>
                    <p className="text-xs text-gray-400">
                      <strong>{camp.current_preorders || 0}</strong> of{" "}
                      <strong>{camp.target_preorders}</strong> pre-orders •
                      Deadline:{" "}
                      {new Date(camp.deadline).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        campaignStatusColors[camp.status] ||
                        "bg-gray-700 text-gray-300"
                      }`}
                    >
                      {camp.status.toUpperCase()}
                    </span>

                    {isAdmin && camp.status === "pending" && (
                      <button
                        onClick={() => handleApprove(camp.id)}
                        className="bg-green-500 hover:bg-green-400 text-gray-950 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer shadow"
                      >
                        Approve (Admin)
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
