import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "./api";
import GroupPreferences from "./GroupPreferences";
import GroupRecommendations from "./GroupRecommendations";

export default function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newUsername, setNewUsername] = useState("");

  const myId = Number(localStorage.getItem("userId"));

  const loadGroup = useCallback(async () => {
    try {
      const res = await apiFetch(`/groups/${id}`);
      if (res.status === 404) {
        alert("Group not found.");
        navigate("/groups");
        return;
      }
      if (!res.ok) {
        alert("Failed to load group.");
        navigate("/groups");
        return;
      }
      setGroup(await res.json());
    } catch {
      alert("Failed to reach server.");
      navigate("/groups");
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadGroup();
  }, [loadGroup]);

  async function handleDelete() {
    if (!confirm("Delete this group? This cannot be undone.")) return;
    try {
      const res = await apiFetch(`/groups/${id}`, { method: "DELETE" });
      if (res.status === 403) {
        alert("Only admins can delete this group.");
        return;
      }
      if (!res.ok) {
        alert("Failed to delete group.");
        return;
      }
      navigate("/groups");
    } catch {
      alert("Failed to reach server.");
    }
  }

  async function handleLeave() {
    if (!confirm("Leave this group?")) return;
    try {
      const res = await apiFetch(`/groups/${id}/members/me`, {
        method: "DELETE",
      });
      if (res.status === 409) {
        // e.g. you are the last admin
        alert(await res.text());
        return;
      }
      if (!res.ok) {
        alert("Failed to leave group.");
        return;
      }
      navigate("/groups");
    } catch {
      alert("Failed to reach server.");
    }
  }

  async function handleAddMember(e) {
    e.preventDefault();
    const username = newUsername.trim();
    if (!username) {
      alert("Enter a username.");
      return;
    }
    try {
      const res = await apiFetch(`/groups/${id}/members`, {
        method: "POST",
        body: JSON.stringify({ username }),
      });
      if (res.status === 404) {
        alert("User not found.");
        return;
      }
      if (res.status === 409) {
        // already a member
        alert(await res.text());
        return;
      }
      if (!res.ok) {
        alert("Failed to add member.");
        return;
      }
      setNewUsername("");
      await loadGroup();
    } catch {
      alert("Failed to reach server.");
    }
  }

  async function handleKick(userId) {
    if (!confirm("Remove this member?")) return;
    try {
      const res = await apiFetch(`/groups/${id}/members/${userId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        alert("Failed to remove member.");
        return;
      }
      await loadGroup();
    } catch {
      alert("Failed to reach server.");
    }
  }

  if (loading || !group) return <p>Loading...</p>;

  const members = group.members ?? [];
  const isMe = (m) => Number(m.userId) === myId;
  const me = members.find(isMe);
  const isAdmin = me?.role === "Admin";

  return (
    <div>
      <button className="back" onClick={() => navigate("/groups")}>
        ← Back
      </button>

      <div className="card">
        <div className="hero-top">
          <div className="avatar lg">
            {group.name?.[0]?.toUpperCase() ?? "?"}
          </div>
          <div className="grow">
            <h2>{group.name}</h2>
            <p className="muted">{group.description || "No description"}</p>
          </div>
          {me && (
            <span className={`badge ${isAdmin ? "admin" : ""}`}>{me.role}</span>
          )}
        </div>

        <div className="meta">
          <div className="meta-item">
            <span className="meta-label">Budget</span>
            <span className="meta-value">
              {group.budget != null ? `$${group.budget}` : "Not set"}
            </span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Location</span>
            <span className="meta-value">
              {group.location
                ? String(group.location).replace(/_/g, " ")
                : "Not set"}
            </span>
          </div>
          {group.invitationCode && (
            <div className="meta-item">
              <span className="meta-label">Invitation code</span>
              <span className="meta-value code">{group.invitationCode}</span>
            </div>
          )}
        </div>

        <div className="actions">
          {isAdmin && (
            <button onClick={() => navigate(`/groups/${id}/edit`)}>
              Edit group
            </button>
          )}
          {me && <button onClick={handleLeave}>Leave group</button>}
          {isAdmin && (
            <button className="danger" onClick={handleDelete}>
              Delete group
            </button>
          )}
        </div>
      </div>

      <h3>Members ({members.length})</h3>
      {members.length === 0 ? (
        <p className="empty">No members yet.</p>
      ) : (
        <ul className="cards">
          {members.map((m) => (
            <li key={m.userId} className="li-row">
              <div className="avatar round">
                {m.username?.[0]?.toUpperCase() ?? "?"}
              </div>
              <div className="grow">
                <span className="item-title">
                  {m.username}
                  {isMe(m) && <span className="muted"> (you)</span>}
                </span>
              </div>
              <span className={`badge ${m.role === "Admin" ? "admin" : ""}`}>
                {m.role}
              </span>
              {isAdmin && !isMe(m) && (
                <button className="danger" onClick={() => handleKick(m.userId)}>
                  Kick
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {isAdmin && (
        <form onSubmit={handleAddMember}>
          <h4>Add member</h4>
          <input
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Username"
          />
          <button type="submit">Add member</button>
        </form>
      )}
      {isAdmin && (
        <GroupPreferences groupId={id} group={group} onSaved={loadGroup} />
      )}

      {me && <GroupRecommendations groupId={id} group={group} />}
    </div>
  );
}
