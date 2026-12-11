import Login from "./Login";
import Register from "./Register";
import Activities from "./Activities";
import AddActivity from "./AddActivity";
import EditActivity from "./EditActivity";
import ActivityDetail from "./ActivityDetail";
import ProtectedRoute from "./ProtectedRoute";
import { Profile } from "./Profile";
import {
  Link,
  NavLink,
  Route,
  Routes,
  Navigate,
  useNavigate,
} from "react-router-dom";
import Group from "./Group";
import CreateGroup from "./CreateGroup";
import GroupDetails from "./GroupDetails";
import EditGroup from "./EditGroup";

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    navigate("/login");
  }

  return (
    <div>
      <header className="appbar">
        <div className="appbar-inner">
          <Link to="/activities" className="brand">
            Activity Planner
          </Link>
          <nav>
            {token ? (
              <>
                <NavLink to="/activities">Activities</NavLink>
                <NavLink to="/groups">Groups</NavLink>
                <NavLink to="/profile">Profile</NavLink>
                <button className="link-btn" onClick={logout}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login">Login</NavLink>
                <NavLink to="/register">Register</NavLink>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/activities"
          element={
            <ProtectedRoute>
              <Activities />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activities/new"
          element={
            <ProtectedRoute>
              <AddActivity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activities/:id"
          element={
            <ProtectedRoute>
              <ActivityDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activities/:id/edit"
          element={
            <ProtectedRoute>
              <EditActivity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/groups"
          element={
            <ProtectedRoute>
              <Group />
            </ProtectedRoute>
          }
        />

        <Route
          path="/groups/new"
          element={
            <ProtectedRoute>
              <CreateGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/groups/:id"
          element={
            <ProtectedRoute>
              <GroupDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/groups/:id/edit"
          element={
            <ProtectedRoute>
              <EditGroup />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/activities" replace />} />
        </Routes>
      </main>
    </div>
  );
}
export default App;
