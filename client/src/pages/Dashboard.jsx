import { useState } from "react";
import { Link } from "react-router-dom";
import { myPreorders, myCampaigns } from "../data/campaigns";

// Dashboard page – shows "My Pre-orders" and "My Campaigns".
// Uses tabs to switch between the two sections.
// In Module 5, this page will be protected (login required).

function Dashboard() {
  const [activeTab, setActiveTab] = useState("preorders");

  // Status badge colors (reused from CampaignCard)
  const statusColors = {
    reserved: "bg-blue-500/20 text-blue-400",
    paid: "bg-green-500/20 text-green-400",
    refunded: "bg-red-500/20 text-red-400",
    live: "bg-green-500/20 text-green-400",
    funded: "bg-yellow-500/20 text-yellow-400",
    failed: "bg-red-500/20 text-red-400",
    pending: "bg-gray-500/20 text-gray-400",
  };

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b border-gray-800">
          <button
            onClick={() => setActiveTab("preorders")}
            className={`pb-3 text-sm font-medium transition ${
              activeTab === "preorders"
                ? "text-yellow-400 border-b-2 border-yellow-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            My Pre-orders
          </button>
          <button
            onClick={() => setActiveTab("campaigns")}
            className={`pb-3 text-sm font-medium transition ${
              activeTab === "campaigns"
                ? "text-yellow-400 border-b-2 border-yellow-400"
                : "text-gray-400 hover:text-gray-300"
            }`}
          >
            My Campaigns
          </button>
        </div>

        {/* Pre-orders tab */}
        {activeTab === "preorders" && (
          <div className="space-y-4">
            {myPreorders.length === 0 ? (
              <p className="text-gray-500 text-center py-12">
                You haven't pre-ordered anything yet.{" "}
                <Link to="/" className="text-yellow-400 hover:underline">
                  Browse campaigns
                </Link>
              </p>
            ) : (
              myPreorders.map((order) => (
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
                      ₹{order.amount}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[order.status]}`}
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
                  Create one
                </Link>
              </p>
            ) : (
              myCampaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="text-white font-medium text-sm">
                      {campaign.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {campaign.current_preorders} / {campaign.target_preorders}{" "}
                      pre-orders • Deadline:{" "}
                      {new Date(campaign.deadline).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[campaign.status]}`}
                  >
                    {campaign.status.toUpperCase()}
                  </span>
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
