"use client";

import { useRouter } from "next/navigation";
import { Fruits } from "../types/fruits";

interface Props {
    fruits: Fruits[];
}

export default function FruitsTable({ fruits }: Props) {
    const router = useRouter();

    async function remove(fruit: Fruits) {
        if (!confirm(`¿Borrar "${fruit.name}"?`)) return;
        await fetch(`/api/frutas?id=${fruit.id}`, { method: "DELETE" });
        router.refresh();
    }

    const th = "border border-gray-300 px-3 py-2 text-left";
    const td = "border border-gray-300 px-3 py-2";

    return (
        <table className="mt-6 w-full border-collapse bg-white text-black">
            <thead>
                <tr className="bg-blue-500">
                    <th className={th}>Nombre</th>
                    <th className={th}>Familia</th>
                    <th className={th}>Orden</th>
                    <th className={th}>Género</th>
                    <th className={th}>Calorías</th>
                    <th className={th}>Azúcar (g)</th>
                    <th className={th}>Carbos (g)</th>
                    <th className={th}>Proteína (g)</th>
                    <th className={th}>Grasa (g)</th>
                    <th className={th}></th>
                </tr>
            </thead>
            <tbody>
                {fruits.map((fruit) => (
                    <tr key={fruit.id}>
                        <td className={td}>{fruit.name}</td>
                        <td className={td}>{fruit.family}</td>
                        <td className={td}>{fruit.order}</td>
                        <td className={td}>{fruit.genus}</td>
                        <td className={td}>{fruit.nutritions.calories}</td>
                        <td className={td}>{fruit.nutritions.sugar}</td>
                        <td className={td}>{fruit.nutritions.carbohydrates}</td>
                        <td className={td}>{fruit.nutritions.protein}</td>
                        <td className={td}>{fruit.nutritions.fat}</td>
                        <td className={td}>
                            {fruit.propia && (
                                <button onClick={() => remove(fruit)} className="text-red-600 hover:underline">
                                    Borrar
                                </button>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
