import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "./api";

export default function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch(`/groups/${id}`);
        if (res.status === 404) {
          setError("Group not found");
          return;
        }
        if (!res.ok) {
          setError("Failed to load group");
          return;
        }
        const data = await res.json();
        setGroup(data);
      } catch {
        setError("Failed to reach server.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  const members = (group.members ?? []).map(
    (m) => m?.username ?? m?.name ?? m?.email ?? String(m)
  );

  return (
    <div>
      <button onClick={() => navigate("/groups")}>← Back</button>
      <h2>{group.name}</h2>
      <p>{group.description || "—"}</p>
      <p>
        <strong>Budget:</strong>{" "}
        {group.budget != null ? `$${group.budget}` : "—"}
      </p>
      <p>
        <strong>Location:</strong> {group.location || "—"}
      </p>
      <p>
        <strong>Invitation code:</strong> {group.invitationCode || "—"}
      </p>
      <p>
        <strong>Members ({members.length}):</strong>
      </p>
      {members.length === 0 ? (
        <p>No members yet.</p>
      ) : (
        <ul>
          {members.map((name, i) => (
            <li key={i}>{name}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
