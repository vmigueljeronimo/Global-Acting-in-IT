// src/pages/AddData.tsx
const AddData = () => (
  <div style={{ maxWidth: "400px", margin: "60px auto", border: "1px solid #eee", padding: "32px", borderRadius: "8px", boxShadow: "0 4px 12px #eaeaea" }}>
    <h2>Add New Data</h2>
    <form style={{ display: "flex", flexDirection: "column" }}>
      <label>Type</label>
      <select style={{ marginBottom: "10px" }}>
        <option>Water</option>
        <option>Trees</option>
        <option>Other</option>
      </select>
      <label>Description</label>
      <input type="text" placeholder="Short description" style={{ marginBottom: "10px" }} />
      <label>Date</label>
      <input type="date" style={{ marginBottom: "10px" }} />
      <button type="submit" style={{ padding: "10px" }}>Submit</button>
    </form>
  </div>
);
export default AddData;