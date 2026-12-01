import AddFruitForm from "./components/AddFruitForm";
import FruitsTable from "./components/FruitsTable";
import { getFruit } from "./services/fruitservice";

// Siempre leer los datos actuales (para ver tus frutas nuevas)
export const dynamic = "force-dynamic";

export default async function Home() {
  const fruits = await getFruit();

  return (
    <main className="min-h-screen bg-white p-8 text-black">
      <h1 className="text-2xl font-bold">Frutas</h1>
      <AddFruitForm />
      <FruitsTable fruits={fruits} />
    </main>
  );
}
