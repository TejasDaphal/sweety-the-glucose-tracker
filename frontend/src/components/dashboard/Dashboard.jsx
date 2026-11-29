
import { useAuth } from "../../context/AuthContext";

function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1>Sweety – The Glucose Tracker</h1>
          <p>Welcome, {user?.name || "User"}!</p>
        </div>

        <button
          onClick={logout}
          style={{
            padding: "10px 20px",
            backgroundColor: "#dc2626",
            color: "white",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </header>

      <section>
        <h2>Your Dashboard</h2>
        <p>Track and manage your daily blood glucose readings.</p>
      </section>

      <section style={{ marginTop: "25px" }}>
        <h2>Glucose Summary</h2>
        <p>Your glucose statistics will appear here.</p>
      </section>

      <section style={{ marginTop: "25px" }}>
        <h2>Recent Readings</h2>
        <p>Your glucose reading history will appear here.</p>
      </section>
    </div>
  );
}

export default Dashboard;
