import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "./api";

const INTERESTS = [
  "Sports",
  "Movies",
  "Food",
  "Games",
  "Outdoors",
  "Music",
  "Art",
  "Shopping",
  "Entertainment",
  "Gossip",
  "Relaxing",
  "Mindbending",
  "Collaborative",
  "Puzzle",
];

export function Profile() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [interests, setInterests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch("/users/me");
        if (res.status === 401) {
          navigate("/login");
          return;
        }
        if (!res.ok) {
          setError("Failed to load profile");
          return;
        }
        const u = await res.json();
        setUsername(u.username);
        setEmail(u.email);
        setInterests(u.interests ?? []);
      } catch {
        setError("Could not reach server");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [navigate]);

  function toggleInterest(interest) {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest],
    );
  }

  //save edits => PUT /users/me
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const res = await apiFetch("/users/me", {
      method: "PUT",
      body: JSON.stringify({ username, email, interests }),
    });

    if (res.status === 409) {
      setError(await res.text());
      return;
    }
    if (!res.ok) {
      setError("Failed to update profile");
      return;
    }
    setMessage("Profile saved.");
  }

  async function handleDelete() {
    if (!confirm("Delete your account? This cannot be undone.")) return;
    setError("");

    const res = await apiFetch("/users/me", {
      method: "DELETE",
    });

    if (res.status === 409) {
      setError(await res.text());
      return;
    }
    if (!res.ok) {
      setError("Failed to delete account");
      return;
    }

    localStorage.removeItem("token");
    navigate("/login");
  }

  if (loading) return <p>Loading...</p>;

  return (
    <div>
      <h2>My Profile</h2>

      <form onSubmit={handleSubmit}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
        />
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <div>
          <p>Interests</p>
          {INTERESTS.map((interest) => (
            <label key={interest} style={{ marginRight: 10 }}>
              <input
                type="checkbox"
                checked={interests.includes(interest)}
                onChange={() => toggleInterest(interest)}
              />
              {interest}
            </label>
          ))}
        </div>

        <button type="submit">Save Change</button>
      </form>

      <hr />
      <button onClick={handleDelete} style={{ color: "red" }}>
        Delete account
      </button>
      {message && <p style={{ color: "green" }}>{message}</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}
