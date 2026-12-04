import { useCards } from "../hooks/useCards";
import { cardStats } from "../lib/cardStats";

function ProgressPage() {
  const { data: cards, error, isLoading, mutate } = useCards();

  if (isLoading) {
    return (
      <section>
        <h2>Progress</h2>
        <p className="status">Loading your progress...</p>
      </section>
    );
  }

  if (error) {
    const reason = error instanceof TypeError ? "The backend cannot be reached." : error.message;
    return (
      <section>
        <h2>Progress</h2>
        <div className="status status-error list-error" role="alert">
          <p>Could not load your cards. {reason}</p>
          <button className="btn-secondary" onClick={() => mutate()}>
            Try again
          </button>
        </div>
      </section>
    );
  }

  const { total, learning, mastered, percent } = cardStats(cards ?? []);

  return (
    <section>
      <h2>Progress</h2>
      <div className="progress-card">
        <p className="progress-percent">{percent}%</p>
        <p className="progress-caption">of your cards are mastered</p>
        <div
          className="progress-bar"
          role="progressbar"
          aria-label="Mastered cards"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <dl className="progress-stats">
          <div className="progress-stat">
            <dt>Total</dt>
            <dd>{total}</dd>
          </div>
          <div className="progress-stat">
            <dt>Learning</dt>
            <dd>{learning}</dd>
          </div>
          <div className="progress-stat">
            <dt>Mastered</dt>
            <dd>{mastered}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default ProgressPage;
