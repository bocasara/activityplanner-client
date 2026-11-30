import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

export default function CreateGroup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const res = await apiFetch("/groups", {
      method: "POST",
      body: JSON.stringify({ name, description }),
    });

    if (!res.ok) {
      setError("Failed to create group.");
      return;
    }
    const created = await res.json();
    navigate(`/groups/${created.groupId}`);
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create group</h2>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Group name"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
      />
      <button type="submit">Create</button>
      <button type="button" onClick={() => navigate("/groups")}>
        Cancel
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </form>
  );
}
