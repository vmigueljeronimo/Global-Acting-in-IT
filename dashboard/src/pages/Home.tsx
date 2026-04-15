const Home = () => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 30 }}>
    <div style={{
      background: "#16c55c", width: 60, height: 60, borderRadius: "50%", display: "flex",
      alignItems: "center", justifyContent: "center", marginBottom: 20
    }}>
      {/* Sternchen-Icon */}
      <svg width={34} height={34} fill="#fff" viewBox="0 0 24 24"><path d="m12 3 2.89 6.26L22 10.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 15.14l-5-4.87 7.11-1.01z"/></svg>
    </div>
    <h1 style={{ fontWeight: 700, color: "#222" }}>Welcome to the Arboretum Monitor</h1>
    <div style={{ color: "#667", marginTop: 6 }}>Environmental monitoring dashboard</div>
  </div>
);
export default Home;