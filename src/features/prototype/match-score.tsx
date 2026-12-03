/** Panel & Piksel `.score` (design.md §6.25): the value is text, no colour bands; the band stays as data. */
export function MatchScore({ score }: { score: number }) {
  const band = score >= 80 ? "green" : score >= 60 ? "yellow" : score >= 40 ? "orange" : "red";
  return (
    <span className="score" data-score-band={band}>
      <span className="score-label">Match Score:</span>{" "}
      <span className="score-value">{score}%</span>
    </span>
  );
}
