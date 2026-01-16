export default function Toolbar({ color, setColor, brushSize, setBrushSize, handleClear, tool, setTool, handleSave }) {
  const buttonStyle = {
    padding: "6px 12px", borderRadius: "6px", border: "none",
    cursor: "pointer", boxShadow: "0 2px 4px rgba(0,0,0,0.3)"
  };

  return (
    <div style={{
      padding: "10px 20px", background: "#1f2937", display: "flex",
      gap: "15px", alignItems: "center", color: "white", boxShadow: "0 4px 6px rgba(0,0,0,0.2)"
    }}>
      <label>Color:</label>
      <input type="color" value={color} onChange={e => setColor(e.target.value)} />
      <label>Brush Size:</label>
      <input type="number" min="1" max="50" value={brushSize} onChange={e => setBrushSize(e.target.value)}
        style={{ width: "50px", borderRadius: "5px", padding: "2px" }} />

      <button onClick={() => setTool(tool === "brush" ? "eraser" : "brush")}
        style={{ ...buttonStyle, background: "#10b981", color: "white" }}>
        {tool === "brush" ? "Eraser" : "Brush"}
      </button>

      <button onClick={handleClear} style={{ ...buttonStyle, background: "#ef4444", color: "white" }}>Clear</button>
      <button onClick={handleSave} style={{ ...buttonStyle, background: "#2563eb", color: "white" }}>Save</button>
    </div>
  );
}
