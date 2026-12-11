import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "./api";

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch("/activities");
        if (!res.ok) {
          setError("Failed to load activities");
          return;
        }
        const data = await res.json();
        setActivities(data);
      } catch {
        setError("Could not reach server");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleDelete(id) {
    if (!confirm("Delete this activity?")) return;
    setError("");
    const res = await apiFetch(`/activities/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setError("Failed to delete activity");
      return;
    }
    setActivities((prev) => prev.filter((a) => a.id !== id));
  }

  if (loading) return <p>Loading activities...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <div className="page-header">
        <h2>Activities</h2>
        <Link to="/activities/new" className="btn">
          + Add activity
        </Link>
      </div>

      {activities.length === 0 ? (
        <p className="empty">No activities yet — add your first one!</p>
      ) : (
        <ul className="cards">
          {activities.map((a) => (
            <li key={a.id} className="li-row">
              <div className="grow">
                <Link to={`/activities/${a.id}`} className="item-title">
                  {a.name}
                </Link>
                <p className="item-sub">{a.description || "No description"}</p>
                {a.location && (
                  <span className="chip plain">
                    {String(a.location).replace(/_/g, " ")}
                  </span>
                )}
                {a.interests?.map((i) => (
                  <span key={i} className="chip">
                    {i}
                  </span>
                ))}
              </div>
              <span className="badge">${a.price}</span>
              <div className="row-actions">
                <Link to={`/activities/${a.id}/edit`} className="btn ghost">
                  Edit
                </Link>
                <button className="danger" onClick={() => handleDelete(a.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
