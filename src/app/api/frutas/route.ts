import { NextResponse } from "next/server";
import { addMyFruit, deleteMyFruit, readMyFruits } from "../../services/localfruits";
import { NewFruit } from "../../types/fruits";

// GET /api/frutas -> lista tus frutas
export async function GET() {
    return NextResponse.json(await readMyFruits());
}

// POST /api/frutas -> agrega una fruta
export async function POST(request: Request) {
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const family = String(body.family ?? "").trim();
    if (!name || !family) {
        return NextResponse.json({ error: "El nombre y la familia son obligatorios" }, { status: 400 });
    }

    const num = (v: unknown) => Number(v) || 0;
    const fruit: NewFruit = {
        name,
        family,
        order: String(body.order ?? "").trim(),
        genus: String(body.genus ?? "").trim(),
        image: String(body.image ?? "").trim() || null,
        nutritions: {
            calories: num(body.nutritions?.calories),
            fat: num(body.nutritions?.fat),
            sugar: num(body.nutritions?.sugar),
            carbohydrates: num(body.nutritions?.carbohydrates),
            protein: num(body.nutritions?.protein),
        },
    };

    return NextResponse.json(await addMyFruit(fruit), { status: 201 });
}

// DELETE /api/frutas?id=123 -> borra una de tus frutas
export async function DELETE(request: Request) {
    const id = Number(new URL(request.url).searchParams.get("id"));
    if (!id) {
        return NextResponse.json({ error: "Falta el id" }, { status: 400 });
    }
    await deleteMyFruit(id);
    return NextResponse.json({ ok: true });
}
