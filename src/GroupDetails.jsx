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
      <button onClick={() => navigate("/groups")}>← Back</button>
      <p>
        <em>Your role: {me?.role ?? "—"}</em>
      </p>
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
          {members.map((m) => (
            <li key={m.userId}>
              {m.username} - {m.role}
              {isMe(m) && " (you)"}
              {isAdmin && !isMe(m) && (
                <button
                  onClick={() => handleKick(m.userId)}
                  style={{ marginLeft: 8 }}
                >
                  Kick
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {isAdmin && (
        <form onSubmit={handleAddMember} style={{ marginTop: 10 }}>
          <h4>Add member</h4>
          <input
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Username"
          />
          <button type="submit">Add</button>
        </form>
      )}
      {isAdmin && (
        <GroupPreferences groupId={id} group={group} onSaved={loadGroup} />
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        {me && <button onClick={handleLeave}>Leave group</button>}
        {isAdmin && (
          <button onClick={() => navigate(`/groups/${id}/edit`)}>
            Edit group
          </button>
        )}
        {isAdmin && (
          <button style={{ color: "red" }} onClick={handleDelete}>
            Delete group
          </button>
        )}

        {me && <GroupRecommendations groupId={id} group={group} />}
      </div>
    </div>
  );
}
