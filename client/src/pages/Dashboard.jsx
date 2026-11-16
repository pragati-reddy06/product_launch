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

  const statusColors = {
    reserved: "bg-blue-500/20 text-blue-400",
    paid: "bg-green-500/20 text-green-400",
    refunded: "bg-red-500/20 text-red-400",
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
            Welcome, <strong className="text-yellow-400">{user?.name}</strong>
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
              <p className="text-gray-500 text-center py-12">
                You haven't pre-ordered any products yet.{" "}
                <Link to="/" className="text-yellow-400 hover:underline">
                  Explore campaigns
                </Link>
              </p>
            ) : (
              preorders.map((order) => (
                <div
                  key={order.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <Link
                      to={`/campaigns/${order.campaign_id}`}
                      className="text-white font-medium hover:text-yellow-400 transition text-sm"
                    >
                      {order.campaign_title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-1">
                      Ordered on{" "}
                      {new Date(order.created_at).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-semibold">
                      ₹{Number(order.amount).toLocaleString("en-IN")}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        statusColors[order.status] || "bg-gray-700 text-gray-300"
                      }`}
                    >
                      {order.status.toUpperCase()}
                    </span>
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
              <p className="text-gray-500 text-center py-12">
                You haven't created any campaigns yet.{" "}
                <Link
                  to="/campaigns/new"
                  className="text-yellow-400 hover:underline"
                >
                  Create one now
                </Link>
              </p>
            ) : (
              myCampaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <Link
                      to={`/campaigns/${camp.id}`}
                      className="text-white font-medium text-sm hover:text-yellow-400 transition"
                    >
                      {camp.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-1">
                      {camp.current_preorders || 0} / {camp.target_preorders}{" "}
                      pre-orders • Deadline:{" "}
                      {new Date(camp.deadline).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                        statusColors[camp.status] || "bg-gray-700 text-gray-300"
                      }`}
                    >
                      {camp.status.toUpperCase()}
                    </span>

                    {/* Admin quick approval button if pending */}
                    {isAdmin && camp.status === "pending" && (
                      <button
                        onClick={() => handleApprove(camp.id)}
                        className="bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-3 py-1 rounded text-xs transition cursor-pointer"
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
