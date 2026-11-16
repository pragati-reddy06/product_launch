import CampaignCard from "../components/CampaignCard";
import { campaigns } from "../data/campaigns";

// Home page – hero section + grid of campaign cards.
// We only show "live" and "funded" campaigns on the home page
// (pending and failed ones are not shown to the public).

function Home() {
  // Filter: only show live and funded campaigns
  const visibleCampaigns = campaigns.filter(
    (c) => c.status === "live" || c.status === "funded"
  );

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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCampaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>

        {visibleCampaigns.length === 0 && (
          <p className="text-gray-500 text-center py-12">
            No campaigns yet. Be the first to launch one!
          </p>
        )}
      </section>
    </div>
  );
}

export default Home;
