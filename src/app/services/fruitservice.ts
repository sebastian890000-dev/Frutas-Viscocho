import { Fruits, Nutritions } from "../types/fruits";
import { readMyFruits } from "./localfruits";

const API_URL = "https://www.fruityvice.com/api/fruit";

// Forma de los datos que devuelve la API de Fruityvice
interface FruitApi {
    id: number;
    name: string;
    family: string;
    order: string;
    genus: string;
    nutritions: Nutritions;
}

export async function getFruit(): Promise<Fruits[]> {
    const response = await fetch(`${API_URL}/all`, {
        next: { revalidate: 3600 }, // guarda en caché 1 hora
    });
    if (!response.ok) {
        throw new Error("Error al consultar la API de frutas");
    }
    const data: FruitApi[] = await response.json();

    const apiFruits: Fruits[] = data.map((fruit) => ({
        id: fruit.id,
        name: fruit.name,
        family: fruit.family,
        order: fruit.order,
        genus: fruit.genus,
        nutritions: fruit.nutritions,
        image: null, // la imagen se carga después en el navegador
    }));

    // Juntamos las de la API con las que cargaste tú
    const myFruits = await readMyFruits();

    return [...myFruits, ...apiFruits.sort((a, b) => a.name.localeCompare(b.name))];
}
