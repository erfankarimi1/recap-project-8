import useSWR from "swr";
import { fetchCards } from "../api/cards";
import type { Card } from "../types/types";

export const CARDS_KEY = "/api/cards";

function CardList() {
  const { data: cards, error, isLoading, mutate } = useSWR<Card[]>(CARDS_KEY, fetchCards);

  if (isLoading) {
    return <p className="status">Loading your cards...</p>;
  }

  if (error) {
    // A stopped backend makes fetch fail with "Failed to fetch": show a friendlier text then.
    const reason = error instanceof TypeError ? "The backend cannot be reached." : error.message;
    return (
      <div className="status status-error list-error" role="alert">
        <p>Could not load your cards. {reason}</p>
        <button className="btn-secondary" onClick={() => mutate()}>
          Try again
        </button>
      </div>
    );
  }

  if (!cards || cards.length === 0) {
    return (
      <div className="empty-state">
        <p className="empty-title">No cards yet</p>
        <p>Add your first one with the form above.</p>
      </div>
    );
  }

  return (
    <ul className="card-list">
      {cards.map((card) => (
        <li className="card-item" key={card.id}>
          <p className="card-question">{card.question}</p>
          <p className="card-answer">{card.answer}</p>
          {card.topic && <span className="card-topic">{card.topic}</span>}
        </li>
      ))}
    </ul>
  );
}

export default CardList;
