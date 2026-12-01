"use client";

import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Fruits } from "../types/fruits";

const AppleDetails = dynamic(() => import("./AppleDetails"), { ssr: false });

interface Props {
    fruit: Fruits;
}

export default function FruitCard({ fruit }: Props) {
    const n = fruit.nutritions;
    const router = useRouter();
    const [showDetails, setShowDetails] = useState(false);
    const isApple = /^(apple|manzana)$/i.test(fruit.name.trim());

    async function remove() {
        if (!confirm(`¿Borrar "${fruit.name}"?`)) return;
        await fetch(`/api/frutas?id=${fruit.id}`, { method: "DELETE" });
        router.refresh();
    }

    return (
        <div className="relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            {isApple && (
                <button
                    type="button"
                    onClick={() => setShowDetails(true)}
                    aria-label={`Ver ${fruit.name} en 3D y sus propiedades`}
                    aria-haspopup="dialog"
                    className="absolute inset-0 z-10 cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-green-600"
                />
            )}
            <div className="relative flex h-40 items-center justify-center bg-gray-100 dark:bg-zinc-800">
                {fruit.propia && (
                    <span className="absolute left-2 top-2 rounded-full bg-green-600 px-2 py-0.5 text-xs font-medium text-white">
                        Mía
                    </span>
                )}
                {fruit.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={fruit.image}
                        alt={fruit.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <span className="text-5xl">🍎</span>
                )}
            </div>

            <div className="flex flex-col gap-2 p-4">
                <h2 className="text-lg font-semibold text-black dark:text-zinc-50">{fruit.name}</h2>
                <p className="text-sm text-gray-500">
                    Familia: <b>{fruit.family}</b>
                    {fruit.order && <> · Orden: <b>{fruit.order}</b></>}
                    {fruit.genus && <> · Género: <b>{fruit.genus}</b></>}
                </p>

                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-gray-700 dark:text-zinc-300">
                    <span>🔥 {n.calories} kcal</span>
                    <span>🍬 {n.sugar} g azúcar</span>
                    <span>🍞 {n.carbohydrates} g carbos</span>
                    <span>💪 {n.protein} g proteína</span>
                    <span>🧈 {n.fat} g grasa</span>
                </div>

                {isApple && (
                    <span className="mt-3 self-start rounded-full bg-green-100 px-3 py-1.5 text-sm font-semibold text-green-800 dark:bg-green-950 dark:text-green-300">
                        Ver en 3D · Explorar manzana
                    </span>
                )}

                {fruit.propia && (
                    <button
                        onClick={remove}
                        className="relative z-20 mt-2 self-start text-sm text-red-600 hover:underline"
                    >
                        🗑 Borrar
                    </button>
                )}
            </div>
            {showDetails && <AppleDetails fruit={fruit} onClose={() => setShowDetails(false)} />}
        </div>
    );
}
