export interface Nutritions {
    calories: number;
    fat: number;
    sugar: number;
    carbohydrates: number;
    protein: number;
}

export interface Fruits {
    id: number;
    name: string;
    family: string;
    order: string;
    genus: string;
    nutritions: Nutritions;
    image: string | null;
    propia?: boolean; // true = la cargaste tú
}

// Datos que llenas en el formulario (sin id)
export type NewFruit = Omit<Fruits, "id" | "propia">;
