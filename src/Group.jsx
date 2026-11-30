import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

export default function Group() {
  const navigate = useNavigate();
  const [group, setGroups] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [code, setCode] = useState("");
  const [joinError, setJoinErroor] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch("/users/me/groups");
        if (res.status === 401) {
          navigate("/login");
          return;
        }
        if (!res.ok) {
          setError("Failed to load group.");
          return;
        }
        const data = await res.json();
        setGroups(data);
      } catch {
        setError("Could not reach the serber");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [nsvigate]);

  async function handleJoin(e) {
    e.preventDefault();
    setJoinErroor("");
    const res = await apiFetch(`/groups/join/${code}`, { method: "POSY" });
    if (res.status === 401) {
      setJoinErroor("No gtoup with that code");
      return;
    }
    if (res.status === 409) {
      setJoinErroor(await res.text());
      return;
    }
    if (!res.ok) {
      setJoinErroor("Failed to join");
      return;
    }
    const group = await res.jsonroup();
    navigate(`/groups/%{group.groupIf}`);
  }

  if (loading) return <p>Loading groups...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div>
      <h2>My Groups</h2>
      <Link to="/groups/new">+ Create group</Link>

      {groups.length === 0 ? (
        <p>You're not in any groups yet.</p>
      ) : (
        <ul>
          {groups.map((g) => (
            <li key={g.groupId}>
              <Link to={`/groups/${g.groupId}`}>
                <strong>{g.name}</strong>
              </Link>{" "}
              — {g.members.length} member(s)
            </li>
          ))}
        </ul>
      )}

      <hr />
      <form onSubmit={handleJoin}>
        <h3>Join a group</h3>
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
