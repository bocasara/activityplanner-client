import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

export default function Group() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch("/users/me/groups");
        if (res.status === 401) {
          navigate("/login");
          return;
        }
        if (!res.ok) {
          setError("Failed to load groups.");
          return;
        }
        const data = await res.json();
        setGroups(data);
      } catch {
        setError("Could not reach the server");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  async function handleJoin(e) {
    e.preventDefault();
    setJoinError("");
    const res = await apiFetch(`/groups/join/${code}`, { method: "POST" });
    if (res.status === 404) {
      setJoinError("No group with that code");
      return;
    }
    if (res.status === 409) {
      setJoinError(await res.text());
      return;
    }
    if (!res.ok) {
      setJoinError("Failed to join");
      return;
    }
    const group = await res.json();
    navigate(`/groups/${group.groupId}`);
  }

  if (loading) return <p>Loading groups...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <div className="page-header">
        <h2>My Groups</h2>
        <Link to="/groups/new" className="btn">
          + Create group
        </Link>
      </div>

      {groups.length === 0 ? (
        <p className="empty">
          You're not in any groups yet. Create one or join with a code below.
        </p>
      ) : (
        <ul className="cards">
          {groups.map((g) => (
            <li key={g.groupId} className="li-row">
              <div className="avatar">{g.name?.[0]?.toUpperCase() ?? "?"}</div>
              <div className="grow">
                <Link to={`/groups/${g.groupId}`} className="item-title">
                  {g.name}
                </Link>
                <span className="muted">
                  {g.members.length} member{g.members.length === 1 ? "" : "s"}
                </span>
              </div>
              <Link to={`/groups/${g.groupId}`} className="btn ghost">
                Open →
              </Link>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleJoin}>
        <h4>Join a group</h4>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Invitation code"
        />
        <button type="submit">Join</button>
        {joinError && <p style={{ color: "red" }}>{joinError}</p>}
      </form>
    </div>
  );
}
