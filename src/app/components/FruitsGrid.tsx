"use client";

import { useEffect, useState } from "react";
import { Fruits } from "../types/fruits";
import FruitCard from "./FruitCard";
import { getFruitImages } from "../services/imageservice";

interface Props {
    fruits: Fruits[];
}

export default function FruitsGrid({ fruits }: Props) {
    const [search, setSearch] = useState("");
    const [images, setImages] = useState<Record<string, string>>({});

    // Cuando la página carga, pedimos las imágenes a Wikipedia
    useEffect(() => {
        getFruitImages(fruits.filter((f) => !f.image).map((f) => f.name)).then(setImages);
    }, [fruits]);

    const filtered = fruits.filter(
        (f) =>
            f.name.toLowerCase().includes(search.toLowerCase()) ||
            f.family.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <>
            <input
                type="text"
                placeholder="Buscar por nombre o familia..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="mt-6 w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-black outline-none focus:border-blue-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            />

            <p className="mt-2 text-sm text-gray-500">
                Mostrando {filtered.length} de {fruits.length} frutas
            </p>

            {filtered.length === 0 ? (
                <p className="mt-10 text-center text-gray-500">No se encontraron frutas 😢</p>
            ) : (
                <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {filtered.map((fruit) => (
                        <FruitCard key={fruit.id} fruit={{ ...fruit, image: fruit.image ?? images[fruit.name] ?? null }} />
                    ))}
                </div>
            )}
        </>
    );
}
