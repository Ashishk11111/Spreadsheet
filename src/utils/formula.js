export function getDependencies(formula) {
  return formula.match(/[A-J](10|[1-9])/g) || [];
}

export function evaluateFormula(formula, cells) {
  try {
    let expr = formula.slice(1).trim();
    // Invalid operator
    if (/[+\-*/]$/.test(expr)) return "#ERROR";

    const deps = getDependencies(formula);

    for (let dep of deps) {
      const val = cells[dep]?.value;

      if (val === "#ERROR" || val === "#CIRCULAR") return val;
      if (val === "" || val === undefined) return "#ERROR";

      expr = expr.replaceAll(dep, val);
    }
    const result = Function(`return (${expr})`)();
    return Number.isFinite(result) ? result : "#ERROR";
  } catch {
    return "#ERROR";
  }
}
