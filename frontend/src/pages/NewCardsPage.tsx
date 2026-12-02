import { useSWRConfig } from "swr";
import CardForm from "../components/CardForm";
import CardList from "../components/CardList";
import { CARDS_KEY } from "../hooks/useCards";

function NewCardsPage() {
  const { mutate } = useSWRConfig();

  return (
    <>
      <CardForm onCreated={() => mutate(CARDS_KEY)} />
      <section>
        <h2>Your cards</h2>
        <CardList />
      </section>
    </>
  );
}

export default NewCardsPage;
