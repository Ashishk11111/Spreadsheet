# React + Vite

A lightweight Excel-like spreadsheet built using React supporting formula evaluation,tracks dependency, circular depencency detection, undo/redo and dynamic grid resizing.

Features:

Editable spreadsheet grid (rows × columns)
Support for numeric values and formulas (=A1 +  B1)
Automatic recalculation of dependent cells
Invalid expression handling (#ERROR)
Circular dependency detection (#CIRCULAR)
Shows computed value normally
Shows formula when cell is selected
Undo / Redo
Dynamic Grid Size

Each Cell is represented as :

{
  raw: "=A1 + 3",
  value: 5,
  dependenceis: [A1]
}


Structure :
    components:
        spreadsheet.jsx
    utils :
        dependency.js
        formula.js
    
