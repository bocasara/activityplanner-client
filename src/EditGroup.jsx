import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "./api";

export default function EditGroup() {
  const { id } = useParams(); // group id from the URL (/groups/:id/edit)
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true); // true until the group is fetched
  const [saving, setSaving] = useState(false); // disables the button mid-save
  const [error, setError] = useState("");

  // Load the current group once so the form starts pre-filled with its values.
  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch(`/groups/${id}`);
        if (res.status === 404) {
          setError("Group not found.");
          return;
        }
        if (!res.ok) {
          setError("Failed to load group.");
          return;
        }
        const g = await res.json();
        setName(g.name);
        setDescription(g.description ?? ""); // description may be null
      } catch {
        setError("Failed to reach server.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Mirror the backend's UpdateGroupDto rule: Name is required, min 3 chars.
    const trimmed = name.trim();
    if (trimmed.length < 3) {
      setError("Name must be at least 3 characters.");
      return;
    }

    setSaving(true);
    try {
      // PUT /groups/{id}  with { name, description }.
      const res = await apiFetch(`/groups/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name: trimmed, description }),
      });

      if (res.status === 403) {
        setError("Only admins can edit this group.");
        return;
      }
      if (!res.ok) {
        setError("Failed to save changes.");
        return;
      }

      // Success: go back to the group's detail page.
      navigate(`/groups/${id}`);
    } catch {
      setError("Failed to reach server.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <button onClick={() => navigate(`/groups/${id}`)}>← Back</button>
      <h2>Edit group</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Name:{" "}
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        </div>

        <div style={{ marginTop: 8 }}>
          <label>
            Description:{" "}
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
        </div>

        <button type="submit" disabled={saving} style={{ marginTop: 8 }}>
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
