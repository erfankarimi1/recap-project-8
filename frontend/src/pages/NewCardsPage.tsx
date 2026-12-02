import { useSWRConfig } from "swr";
import CardForm from "../components/CardForm";
import CardList, { CARDS_KEY } from "../components/CardList";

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
