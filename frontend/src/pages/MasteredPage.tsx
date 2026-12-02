import CardList from "../components/CardList";

function MasteredPage() {
  return (
    <section>
      <h2>Mastered</h2>
      <CardList filter="mastered" />
    </section>
  );
}

export default MasteredPage;
