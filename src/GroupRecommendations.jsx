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
    <div style={{ marginTop: 24 }}>
      <h3>Recommendations</h3>

      <form onSubmit={handleGet}>
        <label>
          Budget:{" "}
          <input
            type="number"
            min="0"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 50"
          />
        </label>

        <label style={{ marginLeft: 12 }}>
          Location:{" "}
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>

        <button type="submit" disabled={loading} style={{ marginLeft: 12 }}>
          {loading ? "Finding..." : "Get recommendations"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {results !== null && results.length === 0 && (
        <p>No activities match this budget and location.</p>
      )}

      {results !== null && results.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {results.map((a) => (
            <li
              key={a.activityId}
              style={{
                border: "1px solid #ccc",
                borderRadius: 8,
                padding: 12,
                marginBottom: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <strong>{a.name}</strong>
                <span>{a.scorePercent}% match</span>
              </div>

              <p style={{ margin: "4px 0" }}>{a.description || "—"}</p>

              <p style={{ margin: "4px 0" }}>
                ${a.price} · {String(a.location).replace(/_/g, " ")}
              </p>

              <p style={{ margin: "4px 0" }}>
                Matches {a.matchedMembers} of {a.totalMembers} members
              </p>

              {a.sharedInterests?.length > 0 && (
                <p style={{ margin: "4px 0" }}>
                  Shared interests: {a.sharedInterests.join(", ")}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
