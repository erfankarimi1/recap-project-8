import { useState, type FormEvent, type PointerEvent } from "react";
import { deleteCard, updateCard } from "../api/cards";
import type { Card } from "../types/types";

type Props = { card: Card; onChanged: () => void };

function CardItem({ card, onChanged }: Props) {
  const [editing, setEditing] = useState(false);
  const [question, setQuestion] = useState(card.question);
  const [answer, setAnswer] = useState(card.answer);
  const [topic, setTopic] = useState(card.topic);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [flipped, setFlipped] = useState(false);

  // Pointer position over the card becomes two CSS variables: a 3D tilt and a moving light spot.
  function tilt(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    const style = event.currentTarget.style;
    style.setProperty("--tilt-x", `${((0.5 - y) * 10).toFixed(2)}deg`);
    style.setProperty("--tilt-y", `${((x - 0.5) * 12).toFixed(2)}deg`);
    style.setProperty("--spot-x", `${(x * 100).toFixed(1)}%`);
    style.setProperty("--spot-y", `${(y * 100).toFixed(1)}%`);
  }

  function resetTilt(event: PointerEvent<HTMLElement>) {
    const style = event.currentTarget.style;
    ["--tilt-x", "--tilt-y", "--spot-x", "--spot-y"].forEach((name) => style.removeProperty(name));
  }

  // Runs one PUT with all four fields and refreshes the list on success.
  async function save(changes: Omit<Card, "id">) {
    setError(null);
    setSaving(true);
    try {
      await updateCard(card.id, changes);
      onChanged();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setError(null);
    setSaving(true);
    try {
      await deleteCard(card.id);
      onChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setConfirmingDelete(false);
    } finally {
      setSaving(false);
    }
  }

  function toggleKnown() {
    save({ question: card.question, answer: card.answer, topic: card.topic, known: !card.known });
  }

  async function handleSave(event: FormEvent) {
    event.preventDefault();
    const saved = await save({ question, answer, topic, known: card.known });
    if (saved) setEditing(false);
  }

  function startEditing() {
    setQuestion(card.question);
    setAnswer(card.answer);
    setTopic(card.topic);
    setError(null);
    setEditing(true);
  }

  function cancel() {
    setError(null);
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="card-item">
        <form className="card-edit" onSubmit={handleSave}>
          <label>
            Question
            <input value={question} onChange={(e) => setQuestion(e.target.value)} />
          </label>
          <label>
            Answer
            <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} />
          </label>
          <label>
            Topic
            <input value={topic} onChange={(e) => setTopic(e.target.value)} />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <div className="card-actions">
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </button>
            <button className="btn-secondary" type="button" onClick={cancel}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={card.known ? "card-item card-known" : "card-item"}>
      <button
        type="button"
        className={flipped ? "flip is-flipped" : "flip"}
        aria-expanded={flipped}
        aria-label={flipped ? "Show question" : "Show answer"}
        onClick={() => setFlipped(!flipped)}
        onPointerMove={tilt}
        onPointerLeave={resetTilt}
      >
        <span className="flip-inner">
          <span className="flip-face flip-front" aria-hidden={flipped}>
            <span className="flip-label">Question</span>
            <span className="card-question">{card.question}</span>
            <span className="flip-hint">Tap to reveal the answer</span>
          </span>
          <span className="flip-face flip-back" aria-hidden={!flipped}>
            <span className="flip-label">Answer</span>
            <span className="card-answer">{card.answer}</span>
            <span className="flip-hint">Tap to flip back</span>
          </span>
        </span>
      </button>
      <div className="card-footer">
        <div className="card-meta">
          <label className="known-toggle">
            <input type="checkbox" checked={card.known} onChange={toggleKnown} disabled={saving} />
            Known
          </label>
          {card.topic && <span className="card-topic">{card.topic}</span>}
        </div>
        {confirmingDelete ? (
          <div className="delete-confirm">
            <span>Delete this card?</span>
            <button className="btn-danger" onClick={handleDelete} disabled={saving}>
              Yes, delete
            </button>
            <button className="btn-link" onClick={() => setConfirmingDelete(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="card-links">
            <button className="btn-link" onClick={startEditing}>
              Edit
            </button>
            <button className="btn-link btn-link-danger" onClick={() => setConfirmingDelete(true)}>
              Delete
            </button>
          </div>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}

export default CardItem;
