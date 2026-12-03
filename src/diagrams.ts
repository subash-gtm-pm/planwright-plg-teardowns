export function clayLoop(): string {
  return `
  <svg viewBox="0 0 760 210" role="img" aria-labelledby="clayTitle clayDesc">
    <title id="clayTitle">Clay monetization loop</title>
    <desc id="clayDesc">A record splits into an action that expires and a data credit that can roll, then either a top-up, a higher rung, or an enterprise quote.</desc>
    ${box(16, 70, 120, 64, "Record", "1 enriched row")}
    ${box(170, 24, 150, 64, "Action", "Expires each cycle")}
    ${box(170, 122, 150, 64, "Data credit", "Wallet, 2× cap")}
    ${box(360, 24, 160, 64, "Next action rung", "No action top-up")}
    ${box(360, 122, 160, 64, "30% top-up", "Or next credit rung")}
    ${box(560, 70, 180, 64, "Enterprise", "Custom past the sliders")}
    ${arrow(136, 96, 170, 56)}
    ${arrow(136, 108, 170, 150)}
    ${arrow(320, 56, 360, 56)}
    ${arrow(320, 154, 360, 154)}
    ${arrow(520, 56, 560, 90)}
    ${arrow(520, 154, 560, 112)}
  </svg>`;
}

export function cursorLoop(): string {
  return `
  <svg viewBox="0 0 760 210" role="img" aria-labelledby="cursorTitle cursorDesc">
    <title id="cursorTitle">Cursor and Grok Build monetization loop</title>
    <desc id="cursorDesc">A seat buys a weekly first-party pool. Third-party models and overage draw a shared prepaid balance. Pooling across seats is an enterprise gate.</desc>
    ${box(16, 70, 150, 64, "Seat", "Paid tiers")}
    ${box(180, 24, 170, 64, "Weekly pool", "First-party only")}
    ${box(180, 122, 170, 64, "Prepaid credit", "Third-party + overage")}
    ${box(390, 70, 150, 64, "Not shared", "Pools stay per seat")}
    ${box(570, 70, 170, 64, "Enterprise", "Pooled usage")}
    ${arrow(166, 90, 180, 56)}
    ${arrow(166, 112, 180, 150)}
    ${arrow(350, 56, 390, 90)}
    ${arrow(350, 150, 390, 112)}
    ${arrow(540, 102, 570, 102)}
  </svg>`;
}

export function n8nLoop(): string {
  return `
  <svg viewBox="0 0 760 210" role="img" aria-labelledby="n8nTitle n8nDesc">
    <title id="n8nTitle">n8n monetization loop</title>
    <desc id="n8nDesc">Building is free of seat and step charges. A finished workflow run burns one execution. Assistant credits are a separate meter. The cloud ceiling hands off to sales.</desc>
    ${box(16, 70, 140, 64, "Build free", "Users and steps")}
    ${box(190, 70, 150, 64, "Execution", "Resets on the 1st")}
    ${box(375, 24, 160, 64, "Next cloud rung", "10k, then 50k")}
    ${box(375, 122, 160, 64, "Assistant credits", "Not used by runs")}
    ${box(570, 70, 170, 64, "Enterprise", "Above 500k or SLA")}
    ${arrow(156, 102, 190, 102)}
    ${arrow(340, 90, 375, 56)}
    ${arrow(340, 114, 375, 150)}
    ${arrow(535, 56, 570, 90)}
  </svg>`;
}

function box(x: number, y: number, w: number, h: number, title: string, sub: string): string {
  return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f7f1e6" stroke="#1c1612"/>
      <text x="${x + 12}" y="${y + 26}" fill="#1c1612" font-family="Palatino, Georgia, serif" font-size="16">${title}</text>
      <text x="${x + 12}" y="${y + 46}" fill="#5c534b" font-family="Segoe UI, Helvetica, sans-serif" font-size="12">${sub}</text>
    </g>`;
}

function arrow(x1: number, y1: number, x2: number, y2: number): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#8f3d1b" stroke-width="1.6" marker-end="url(#arrow)"/>`;
}

export function arrowDefs(): string {
  return `<svg width="0" height="0" aria-hidden="true"><defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" fill="#8f3d1b"/>
    </marker>
  </defs></svg>`;
}
