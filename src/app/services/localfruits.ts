// Guarda y lee TUS frutas en el archivo data/mis-frutas.json (solo corre en el servidor)
import { promises as fs } from "fs";
import path from "path";
import { Fruits, NewFruit } from "../types/fruits";

const FILE = path.join(process.cwd(), "data", "mis-frutas.json");

export async function readMyFruits(): Promise<Fruits[]> {
    try {
        const text = await fs.readFile(FILE, "utf-8");
        return JSON.parse(text);
    } catch {
        return []; // si el archivo no existe todavía
    }
}

async function saveMyFruits(fruits: Fruits[]) {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(fruits, null, 2), "utf-8");
}

export async function addMyFruit(data: NewFruit): Promise<Fruits> {
    const fruits = await readMyFruits();
    const fruit: Fruits = { ...data, id: Date.now(), propia: true };
    fruits.push(fruit);
    await saveMyFruits(fruits);
    return fruit;
}

export async function deleteMyFruit(id: number): Promise<void> {
    const fruits = await readMyFruits();
    await saveMyFruits(fruits.filter((f) => f.id !== id));
}
