import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";

function CreateCampaign() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    image_url: "",
    launch_price: "",
    early_bird_price: "",
    target_preorders: "",
    deadline: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await api.createCampaign(form);
      setSuccess(true);
      setTimeout(() => {
        navigate("/dashboard");
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400 transition";

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">
          Launch Your Product Idea
        </h1>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/30 text-green-400 text-sm p-4 rounded-xl mb-6">
            🎉 Campaign submitted successfully! It is now pending admin approval. Redirecting to your dashboard...
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5"
        >
          {/* Title */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Product Title
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="SmartBottle – Temperature Tracking Water Bottle"
              className={inputClass}
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={4}
              placeholder="Explain your product idea, materials, target audience, and why people will love it..."
              className={inputClass + " resize-none"}
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm text-gray-400 mb-1">
              Image URL
            </label>
            <input
              type="url"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              required
              placeholder="https://images.unsplash.com/photo-..."
              className={inputClass}
            />
            <p className="text-xs text-gray-500 mt-1">
              Paste a public image link (Unsplash, Picsum, etc.)
            </p>
          </div>

          {/* Price row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Launch Price (₹)
              </label>
              <input
                type="number"
                name="launch_price"
                value={form.launch_price}
                onChange={handleChange}
                required
                min="1"
                placeholder="1999"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Early-Bird Price (₹)
              </label>
              <input
                type="number"
                name="early_bird_price"
                value={form.early_bird_price}
                onChange={handleChange}
                required
                min="1"
                placeholder="1299"
                className={inputClass}
              />
            </div>
          </div>

          {/* Target + Deadline row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Target Pre-orders
              </label>
              <input
                type="number"
                name="target_preorders"
                value={form.target_preorders}
                onChange={handleChange}
                required
                min="1"
                placeholder="50"
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">
                Deadline
              </label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-yellow-400 text-gray-900 font-semibold py-2.5 rounded-lg hover:bg-yellow-300 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? "Submitting Campaign..." : "Submit Campaign"}
          </button>

          <p className="text-xs text-gray-500 text-center">
            Your campaign will start as "Pending" and go live once an Admin approves it.
          </p>
        </form>
      </div>
    </div>
  );
}

export default CreateCampaign;
