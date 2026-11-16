import { useState } from "react";

function PaymentModal({ campaign, isOpen, onClose, onConfirm, isProcessing }) {
  const [paymentMethod, setPaymentMethod] = useState("upi");

  if (!isOpen || !campaign) return null;

  const price = Number(campaign.early_bird_price);
  const platformFee = 0; // 0 for backers
  const total = price + platformFee;

  const handlePay = (e) => {
    e.preventDefault();
    onConfirm({ paymentMethod, amount: total });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>🛒</span> Confirm Pre-order
          </h2>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="text-gray-400 hover:text-white transition cursor-pointer text-xl leading-none"
          >
            &times;
          </button>
        </div>

        {/* Sandbox Notice Banner */}
        <div className="bg-yellow-400/10 border border-yellow-400/30 rounded-lg p-2.5 mb-4 text-xs text-yellow-300 flex items-center gap-2">
          <span>⚡</span>
          <span>
            <strong>Simulated Payment:</strong> No real money will be charged.
            Funds are marked as <em>reserved</em> until campaign funding goal is
            met.
          </span>
        </div>

        {/* Product summary card */}
        <div className="flex items-center gap-3 bg-gray-800/60 p-3 rounded-xl mb-4 border border-gray-700/50">
          <img
            src={campaign.image_url}
            alt={campaign.title}
            className="w-14 h-14 object-cover rounded-lg"
          />
          <div className="overflow-hidden">
            <h4 className="text-sm font-semibold truncate text-white">
              {campaign.title}
            </h4>
            <p className="text-xs text-yellow-400 font-medium">
              Early-Bird Price: ₹{price.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Payment method selection */}
        <div className="mb-4">
          <label className="block text-xs font-medium text-gray-400 mb-2">
            Select Mock Payment Method:
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "upi", label: "UPI", icon: "📱" },
              { id: "card", label: "Card", icon: "💳" },
              { id: "netbanking", label: "NetBanking", icon: "🏦" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMethod(m.id)}
                className={`py-2 px-3 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition cursor-pointer ${
                  paymentMethod === m.id
                    ? "border-yellow-400 bg-yellow-400/10 text-yellow-400"
                    : "border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-600"
                }`}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-1.5 text-xs text-gray-400 border-t border-b border-gray-800 py-3 mb-5">
          <div className="flex justify-between">
            <span>Pre-order amount</span>
            <span className="text-gray-200">₹{price.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between">
            <span>Platform convenience fee</span>
            <span className="text-green-400">FREE</span>
          </div>
          <div className="flex justify-between font-bold text-sm text-white pt-1">
            <span>Total to Reserve</span>
            <span className="text-yellow-400">
              ₹{total.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="flex-1 py-2.5 rounded-lg border border-gray-700 text-gray-300 text-sm hover:bg-gray-800 transition cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePay}
            disabled={isProcessing}
            className="flex-2 bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-bold py-2.5 rounded-lg text-sm transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <>
                <span className="animate-spin text-lg">⏳</span>
                <span>Authorizing...</span>
              </>
            ) : (
              `Pay ₹${total.toLocaleString("en-IN")} (Mock)`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PaymentModal;
