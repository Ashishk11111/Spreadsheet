export function detectCircular(start, cells) {
  const visited = new Set();
  const stack = new Set();

  function dfs(cellId) {
    if (stack.has(cellId)) return true;
    if (visited.has(cellId)) return false;
    visited.add(cellId);
    stack.add(cellId);

    for (let dep of cells[cellId].deps || []) {
      if (dfs(dep)) return true;
    }
    stack.delete(cellId);
    return false;
  }
  return dfs(start);
}
