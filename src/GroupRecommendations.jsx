import { useState } from "react";
import { apiFetch } from "./api";

const LOCATIONS = ["Anywhere", "Cluj_Napoca", "Targu_Mures", "Oradea"];

export default function GroupRecommendations({ groupId, group }) {
  const [budget, setBudget] = useState(group.budget ?? "");
  const [location, setLocation] = useState(group.location ?? "Anywhere");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGet(e) {
    e.preventDefault();
    setError("");

    const budgetNum = Number(budget);
    if (budget === "" || Number.isNaN(budgetNum) || budgetNum < 0) {
      setError("Enter a budget of 0 or more.");
      return;
    }

    setLoading(true);
    try {
      const query = new URLSearchParams({ budget: budgetNum, location });
      const res = await apiFetch(`/groups/${groupId}/recommendations?${query}`);

      if (res.status === 400) {
        setError(await res.text());
        return;
      }
      if (!res.ok) {
        setError("Failed to get recommendations.");
        return;
      }

      setResults(await res.json());
    } catch {
      setError("Failed to reach server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h3>Recommendations</h3>

      <form onSubmit={handleGet} className="filters">
        <label>
          Budget
          <input
            type="number"
            min="0"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 50"
          />
        </label>

        <label>
          Location
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Finding..." : "Get recommendations"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {results !== null && results.length === 0 && (
        <p className="empty">No activities match this budget and location.</p>
      )}

      {results !== null && results.length > 0 && (
        <ul className="cards">
          {results.map((a) => (
            <li key={a.activityId} className="rec-card">
              <div className="rec-top">
                <span className="item-title">{a.name}</span>
                <span className="badge">{a.scorePercent}% match</span>
              </div>

              {/* Visual match score: bar width = score percent. */}
              <div className="score-bar">
                <div style={{ width: `${a.scorePercent}%` }} />
              </div>

              <p className="item-sub">{a.description || "No description"}</p>

              <div className="rec-meta">
                <span>
                  ${a.price} · {String(a.location).replace(/_/g, " ")}
                </span>
                <span>
                  Matches {a.matchedMembers} of {a.totalMembers} members
                </span>
              </div>

              {a.sharedInterests?.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  {a.sharedInterests.map((i) => (
                    <span key={i} className="chip">
                      {i}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
