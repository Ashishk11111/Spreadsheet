import { useState, useEffect } from "react";
import { getDependencies, evaluateFormula } from "../utils/formula";
import { detectCircular } from "../utils/dependency";
//Helpers

function generateCols(n) {
  return Array.from({ length: n }, (_, i) =>
    String.fromCharCode(65 + i)
  );
}

function initCells(rows, cols) {
  const cells = {};
  const COLS = generateCols(cols);

  for (let r = 1; r <= rows; r++) {
    for (let c of COLS) {
      cells[`${c}${r}`] = { raw: "", value: "", deps: [] };
    }
  }
  return cells;
}

//Component



export default function Spreadsheet() {
  const [rows, setRows] = useState(10);
  const [cols, setCols] = useState(10);

  const COLS = generateCols(cols);
  const ROWS = Array.from({ length: rows }, (_, i) => i + 1);

  const [cells, setCells] = useState(() => initCells(rows, cols));
  const [activeCell, setActiveCell] = useState(null);

  // Undo / Redo

  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);

  //Resize


  useEffect(() => {
    setCells(initCells(rows, cols));
    setHistory([]);
    setFuture([]);
  }, [rows, cols]);

  //Dependency

  function getDependents(cellId, cells) {
    return Object.keys(cells).filter(
      id => cells[id].deps.includes(cellId)
    );
  }

  function recalcDependents(cellId, cells, visited = new Set()) {
    for (let depId of getDependents(cellId, cells)) {
      if (visited.has(depId)) continue;
      visited.add(depId);

      const cell = cells[depId];
      if (!cell || !cell.raw.startsWith("=")) continue;

      if (detectCircular(depId, cells)) {
        cell.value = "#CIRCULAR";
      } else {
        const newValue = evaluateFormula(cell.raw, cells);
        if (cell.value !== newValue) {
          cell.value = newValue;
        }
      }
      recalcDependents(depId, cells, visited);
    }
  }


  //Evaluation

  function evaluateCell(cellId) {
    if (!cells[cellId]) return;

    //Save history FIRST (deep copy)
    setHistory(h => [...h, JSON.parse(JSON.stringify(cells))]);
    setFuture([]);

    setCells(prev => {
      const updated = { ...prev };
      const cell = updated[cellId];

      // Plain input
      if (!cell.raw.startsWith("=")) {
        cell.value = cell.raw;
        cell.deps = [];
        recalcDependents(cellId, updated);
        return updated;
      }

      // Formula
      cell.deps = getDependencies(cell.raw);

      if (detectCircular(cellId, updated)) {
        cell.value = "#CIRCULAR";
        recalcDependents(cellId, updated);
        return updated;
      }

      cell.value = evaluateFormula(cell.raw, updated);
      recalcDependents(cellId, updated);

      return updated;
    });
  }


  function undo() {

    if (!history.length) return;

    const prev = history[history.length - 1];
    setHistory(h => h.slice(0, -1));
    setFuture(f => [JSON.parse(JSON.stringify(cells)), ...f]);
    setCells(prev);
  }

  function redo() {
    if (!future.length) return;
    const next = future[0];
    setFuture(f => f.slice(1));
    setHistory(h => [...h, JSON.parse(JSON.stringify(cells))]);
    setCells(next);

  }

  //UI



  return (
    <div>
      {/* Controls */}
      <div style={{ marginBottom: "10px" }}>
        <button onClick={undo} disabled={!history.length}>Undo</button>
        <button onClick={redo} disabled={!future.length}>Redo</button>

        <span style={{ marginLeft: "20px" }}>
          Rows:
          <input
            type="number"
            min="1"
            value={rows}
            onChange={e => setRows(+e.target.value)}
            style={{ width: "60px", marginLeft: "5px" }}
          />
        </span>

        <span style={{ marginLeft: "10px" }}>
          Columns:
          <input
            type="number"
            min="1"
            max="26"
            value={cols}
            onChange={e => setCols(+e.target.value)}
            style={{ width: "60px", marginLeft: "5px" }}
          />
        </span>
      </div>
      {/* Spreadsheet */}
      <table border="1" cellPadding="5">
        <thead>
          <tr>
            <th></th>
            {COLS.map(c => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {ROWS.map(r => (
            <tr key={r}>
              <th>{r}</th>
              {COLS.map(c => {
                const id = c + r;
                const cell = cells[id] || { raw: "", value: "" };
                return (
                  <td key={id}>
                    <input
                      style={{
                        width: "80px",
                        color:
                          cell.value === "#ERROR" ||
                          cell.value === "#CIRCULAR"
                            ? "red"
                            : "white"
                      }}
                      value={
                        activeCell === id
                          ? cell.raw
                          : cell.value
                      }
                      onFocus={() => setActiveCell(id)}
                      onChange={e =>
                        setCells(prev => ({
                          ...prev,
                          [id]: {
                            ...(prev[id] || { deps: [] }),
                            raw: e.target.value
                          }
                        }))
                      }
                      onBlur={() => {
                        evaluateCell(id);
                        setActiveCell(null);
                      }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
