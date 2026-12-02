import { useCards } from "../hooks/useCards";
import CardItem from "./CardItem";

export type CardFilter = "all" | "learning" | "mastered";

type Props = { filter?: CardFilter };

const emptyMessages: Record<CardFilter, { title: string; text: string }> = {
  all: { title: "No cards yet", text: "Add your first one with the form above." },
  learning: { title: "Nothing to learn right now", text: "Cards you have not marked as known will show up here." },
  mastered: { title: "No mastered cards yet", text: "Tick Known on a card to move it here." },
};

function CardList({ filter = "all" }: Props) {
  const { data, error, isLoading, mutate } = useCards();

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

  // Learning = not known, mastered = known. Filtering happens on the cards already loaded.
  const cards = (data ?? []).filter((card) => {
    if (filter === "learning") return !card.known;
    if (filter === "mastered") return card.known;
    return true;
  });

  if (cards.length === 0) {
    const empty = emptyMessages[filter];
    return (
      <div className="empty-state">
        <p className="empty-title">{empty.title}</p>
        <p>{empty.text}</p>
      </div>
    );
  }

  return (
    <ul className="card-list">
      {cards.map((card) => (
        <CardItem key={card.id} card={card} onChanged={() => mutate()} />
      ))}
    </ul>
  );
}

export default CardList;
