"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const empty = {
    name: "",
    family: "",
    order: "",
    genus: "",
    calories: "",
    fat: "",
    sugar: "",
    carbohydrates: "",
    protein: "",
};

export default function AddFruitForm() {
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(empty);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    const change = (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setMessage("");

        const res = await fetch("/api/frutas", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: form.name,
                family: form.family,
                order: form.order,
                genus: form.genus,
                nutritions: {
                    calories: form.calories,
                    fat: form.fat,
                    sugar: form.sugar,
                    carbohydrates: form.carbohydrates,
                    protein: form.protein,
                },
            }),
        });

        setSaving(false);
        if (res.ok) {
            setMessage(`"${form.name}" agregada`);
            setForm(empty);
            router.refresh(); // vuelve a cargar la lista
        } else {
            const data = await res.json();
            setMessage(data.error ?? "No se pudo guardar");
        }
    }

    const input = "w-full border border-gray-300 bg-white px-2 py-1 text-black";

    const field = (name: keyof typeof empty, label: string, type = "text", required = false) => (
        <label className="flex flex-col gap-1 text-sm text-black">
            {label}
            <input
                name={name}
                type={type}
                step="any"
                min={type === "number" ? 0 : undefined}
                required={required}
                value={form[name]}
                onChange={change}
                className={input}
            />
        </label>
    );

    return (
        <div className="mt-6">
            <button
                onClick={() => setOpen(!open)}
                className="border border-gray-400 bg-white px-4 py-2 text-black hover:bg-gray-100"
            >
                {open ? "Cerrar" : "Agregar fruta"}
            </button>

            {open && (
                <form
                    onSubmit={submit}
                    className="mt-4 flex flex-col gap-4 border border-gray-300 bg-white p-4"
                >
                    <h2 className="text-lg font-bold text-black">Nueva fruta</h2>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {field("name", "Nombre *", "text", true)}
                        {field("family", "Familia *", "text", true)}
                        {field("order", "Orden")}
                        {field("genus", "Género")}
                    </div>

                    <p className="text-sm font-bold text-black">
                        Nutrición (por cada 100 g)
                    </p>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        {field("calories", "Calorías", "number")}
                        {field("sugar", "Azúcar (g)", "number")}
                        {field("carbohydrates", "Carbos (g)", "number")}
                        {field("protein", "Proteína (g)", "number")}
                        {field("fat", "Grasa (g)", "number")}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={saving}
                            className="border border-gray-400 bg-white px-4 py-2 text-black hover:bg-gray-100 disabled:opacity-50"
                        >
                            {saving ? "Guardando..." : "Guardar"}
                        </button>
                        {message && <span className="text-sm">{message}</span>}
                    </div>
                </form>
            )}
        </div>
    );
}
