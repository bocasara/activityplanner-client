import { useState } from "react";
import { apiFetch } from "./api";

const LOCATIONS = ["Anywhere", "Cluj_Napoca", "Targu_Mures", "Oradea"];

export default function GroupPreferences({ groupId, group, onSaved }) {
  const [budget, setBudget] = useState(group.budget ?? "");
  const [location, setLocation] = useState(group.location ?? "Anywhere");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const budgetNum = Number(budget);
    if (budget === "" || Number.isNaN(budgetNum) || budgetNum < 0) {
      setError("Enter a budget of 0 or more.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch(`/groups/${groupId}/preferences`, {
        method: "PUT",
        body: JSON.stringify({ budget: budgetNum, location }),
      });

      if (res.status === 403) {
        setError("Only admins can change preferences");
        return;
      }

      if (!res.ok) {
        setError("Failed to save preferences.");
        return;
      }

      onSaved?.();
    } catch {
      setError("Failed to reach server.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
      <h4>Group preferences</h4>

      <div>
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
      </div>

      <div style={{ marginTop: 8 }}>
        <label>
          Location:{" "}
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          >
            {LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button type="submit" disabled={saving} style={{ marginTop: 8 }}>
        {saving ? "Saving..." : "Save preferences"}
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}
