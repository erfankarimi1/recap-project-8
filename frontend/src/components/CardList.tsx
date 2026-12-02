import useSWR from "swr";
import { fetchCards } from "../api/cards";
import type { Card } from "../types/types";

export const CARDS_KEY = "/api/cards";

function CardList() {
  const { data: cards } = useSWR<Card[]>(CARDS_KEY, fetchCards);

  // Loading, error and empty states come in ticket #4.
  return (
    <ul className="card-list">
      {cards?.map((card) => (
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
