import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

export default function ActivityDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch(`/activities/${id}`);
        if (res.status === 404) {
          setError("Activity not found");
          return;
        }
        if (!res.ok) {
          setError("Failed to load activity");
          return;
        }
        const data = await res.json();
        setActivity(data);
      } catch {
        setError("Could not reach server");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <button className="back" onClick={() => navigate("/activities")}>
        ← Back
      </button>
      <div className="card">
        <div className="hero-top">
          <div className="grow">
            <h2>{activity.name}</h2>
            <p className="muted">{activity.description || "No description"}</p>
          </div>
          <span className="badge">${activity.price}</span>
        </div>

        <div className="meta">
          <div className="meta-item">
            <span className="meta-label">Price</span>
            <span className="meta-value">${activity.price}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Location</span>
            <span className="meta-value">
              {String(activity.location).replace(/_/g, " ")}
            </span>
          </div>
        </div>

        <h4 style={{ marginTop: 20 }}>Interests</h4>
        {activity.interests.map((i) => (
          <span key={i} className="chip">
            {i}
          </span>
        ))}
      </div>
    </div>
  );
}
