import { useEffect, useState } from "react";
import CampaignCard from "../components/CampaignCard";
import { api } from "../services/api";

function Home() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCampaigns() {
      try {
        const data = await api.getCampaigns();
        setCampaigns(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadCampaigns();
  }, []);

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Hero section */}
      <section className="text-center py-16 px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Back the Next Big{" "}
          <span className="text-yellow-400">Indian Product</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Pre-order innovative products at early-bird prices. If the campaign
          hits its target, you get it at a discount. If not, you get a full
          refund. Zero risk.
        </p>
      </section>

      {/* Campaign grid */}
      <section className="max-w-6xl mx-auto px-4 pb-16">
        <h2 className="text-xl font-semibold text-white mb-6">
          🔥 Live Campaigns
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-4 rounded-xl text-center mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12 text-yellow-400">
            Loading campaigns from server...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </div>
        )}

        {!loading && campaigns.length === 0 && !error && (
          <p className="text-gray-500 text-center py-12">
            No active campaigns right now. Be the first to create one!
          </p>
        )}
      </section>
    </div>
  );
}

export default Home;
