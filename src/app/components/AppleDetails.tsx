"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import type { Fruits } from "../types/fruits";

const AppleScene = dynamic(() => import("./AppleScene"), {
    ssr: false,
    loading: () => <div className="flex min-h-80 items-center justify-center" role="status">Cargando manzana 3D…</div>,
});

export default function AppleDetails({ fruit, onClose }: { fruit: Fruits; onClose: () => void }) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    const n = fruit.nutritions;

    useEffect(() => {
        const dialog = dialogRef.current!;
        const previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = "hidden";
        return () => {
            dialog.close();
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    return createPortal(
        <dialog
            ref={dialogRef}
            aria-labelledby={titleId}
            onCancel={(event) => { event.preventDefault(); onClose(); }}
            onClick={(event) => {
                if (event.target !== event.currentTarget) return;
                const rect = event.currentTarget.getBoundingClientRect();
                if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
            }}
            className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl border border-gray-200 bg-white p-0 text-zinc-900 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
        >
            <header className="flex items-center justify-between gap-4 border-b border-gray-200 px-6 py-5 dark:border-zinc-700">
                <div>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">Explorador de frutas · 3D</p>
                    <h2 id={titleId} className="mt-1 text-2xl font-bold">Manzana <span className="text-base font-normal text-gray-500 dark:text-zinc-400">/ {fruit.name}</span></h2>
                </div>
                <button type="button" autoFocus onClick={onClose} className="rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-green-600 dark:border-zinc-600 dark:hover:bg-zinc-800">Cerrar</button>
            </header>
            <div className="grid md:grid-cols-[1.15fr_1fr]">
                <section aria-label="Modelo interactivo de la manzana" className="min-w-0 bg-[#f0f5ed] p-4 text-zinc-800 sm:p-6">
                    <AppleScene />
                    <p className="mt-4 text-center text-sm text-zinc-600">Arrastra para girar. Usa la rueda o dos dedos para acercar.</p>
                    <p className="mt-2 text-center text-xs text-zinc-500">Representación ilustrativa creada con Three.js.</p>
                </section>
                <section aria-label="Propiedades de la manzana" className="p-6">
                    <h3 className="text-lg font-semibold">Propiedades</h3>
                    <dl className="mt-4 space-y-3 text-sm">
                        {[['Familia', fruit.family], ['Género', fruit.genus], ['Orden', fruit.order]].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4"><dt className="text-gray-500 dark:text-zinc-400">{label}</dt><dd className="font-medium">{value || "No disponible"}</dd></div>
                        ))}
                    </dl>
                    <h3 className="mt-8 text-lg font-semibold">Información nutricional</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-zinc-400">{fruit.propia ? "Valores registrados para esta fruta." : "Valores por cada 100 g · Fruityvice"}</p>
                    <dl className="mt-4 grid grid-cols-2 gap-3">
                        {[
                            ["Calorías", n.calories, "kcal"],
                            ["Carbohidratos", n.carbohydrates, "g"],
                            ["Azúcar", n.sugar, "g"],
                            ["Proteína", n.protein, "g"],
                            ["Grasa", n.fat, "g"],
                        ].map(([label, value, unit]) => (
                            <div key={label} className="rounded-xl bg-gray-50 p-3 dark:bg-zinc-800">
                                <dt className="text-sm text-gray-600 dark:text-zinc-400">{label}</dt>
                                <dd className="mt-1 text-xl font-semibold">{value} <span className="text-sm font-normal">{unit}</span></dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </div>
        </dialog>,
        document.body,
    );
}
