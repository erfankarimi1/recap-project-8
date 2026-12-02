import { useState, type FormEvent } from "react";
import { createCard } from "../api/cards";

type Props = { onCreated: () => void };

function CardForm({ onCreated }: Props) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [topic, setTopic] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createCard({ question, answer, topic });
      setQuestion("");
      setAnswer("");
      setTopic("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card-form" onSubmit={handleSubmit}>
      <h2>Add a card</h2>
      <label>
        Question
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What does CORS stand for?" />
      </label>
      <label>
        Answer
        <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Cross-Origin Resource Sharing" rows={3} />
      </label>
      <label>
        <span>Topic <span className="optional">(optional)</span></span>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="web" />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Adding..." : "Add card"}
      </button>
    </form>
  );
}

export default CardForm;
