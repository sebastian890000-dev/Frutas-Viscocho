// Pide a Wikipedia las imágenes de varios títulos en UNA sola consulta (máx. 50)
async function getImagesFromWikipedia(titles: string[]): Promise<Record<string, string>> {
    const result: Record<string, string> = {};
    if (titles.length === 0) return result;

    const params = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        prop: "pageimages",
        piprop: "thumbnail",
        pithumbsize: "400",
        redirects: "1",
        titles: titles.join("|"),
        origin: "*", // permite llamar a Wikipedia desde el navegador
    });

    try {
        const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
        if (!res.ok) return result;
        const data = await res.json();

        // Wikipedia puede cambiar el título (mayúsculas o redirecciones), seguimos el rastro
        const rename: Record<string, string> = {};
        for (const n of data.query?.normalized ?? []) rename[n.from] = n.to;
        for (const r of data.query?.redirects ?? []) rename[r.from] = r.to;

        const images: Record<string, string> = {};
        for (const page of data.query?.pages ?? []) {
            if (page.thumbnail?.source) images[page.title] = page.thumbnail.source;
        }

        for (const title of titles) {
            let t = title;
            for (let i = 0; i < 3 && rename[t]; i++) t = rename[t];
            if (images[t]) result[title] = images[t];
        }
    } catch {
        // si falla, simplemente no hay imágenes
    }
    return result;
}

// Primero busca "Nombre (fruit)" y si no hay, busca "Nombre"
export async function getImages(names: string[]): Promise<Record<string, string>> {
    const images: Record<string, string> = {};

    const withFruit = await getImagesFromWikipedia(names.map((n) => `${n} (fruit)`));
    for (const n of names) {
        if (withFruit[`${n} (fruit)`]) images[n] = withFruit[`${n} (fruit)`];
    }

    const missing = names.filter((n) => !images[n]);
    const plain = await getImagesFromWikipedia(missing);
    for (const n of missing) {
        if (plain[n]) images[n] = plain[n];
    }

    return images;
}

// Busca imágenes para cualquier cantidad de frutas (de 50 en 50)
export async function getFruitImages(names: string[]): Promise<Record<string, string>> {
    const images: Record<string, string> = {};
    for (let i = 0; i < names.length; i += 50) {
        Object.assign(images, await getImages(names.slice(i, i + 50)));
    }
    return images;
}
