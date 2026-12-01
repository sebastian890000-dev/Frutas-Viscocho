"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

type ViewAction = "left" | "right" | "in" | "out" | "reset";

function createApple() {
    const apple = new THREE.Group();
    const skin = new THREE.SphereGeometry(1, 96, 64);
    const positions = skin.attributes.position;
    const colors = [];
    const color = new THREE.Color();

    // Broader shoulders, five subtle lobes and dimples at the stem and base.
    for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
        const radius = Math.hypot(x, z);
        const angle = Math.atan2(z, x);
        const width = (1 + 0.13 * y) * (1 + 0.035 * Math.cos(5 * angle) * radius);
        const height = 0.94 * y - Math.sign(y) * 0.19 * Math.exp(-radius * radius / 0.065);
        positions.setXYZ(i, x * width, height, z * width);
        const stripe = Math.sin(angle * 19 + y * 8) * Math.sin(angle * 7 - y * 4);
        color.setHSL(0.985 + stripe * 0.012 + y * 0.012, 0.78, 0.33 + stripe * 0.035 + y * 0.025);
        colors.push(color.r, color.g, color.b);
    }
    skin.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    skin.computeVertexNormals();
    apple.add(new THREE.Mesh(skin, new THREE.MeshPhysicalMaterial({
        vertexColors: true, roughness: 0.29, clearcoat: 0.65, clearcoatRoughness: 0.23,
    })));

    const stemPath = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.74, 0), new THREE.Vector3(0.015, 1.02, 0), new THREE.Vector3(0.14, 1.27, 0.015),
    ]);
    apple.add(new THREE.Mesh(new THREE.TubeGeometry(stemPath, 20, 0.045, 10, false), new THREE.MeshStandardMaterial({ color: 0x62402b, roughness: 0.9 })));

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.12, 0.31, 0.48, 0.37, 0.73, 0.23);
    leafShape.bezierCurveTo(0.49, -0.06, 0.17, -0.13, 0, 0);
    const leaf = new THREE.Mesh(new THREE.ShapeGeometry(leafShape, 24), new THREE.MeshStandardMaterial({ color: 0x397b24, side: THREE.DoubleSide, roughness: 0.55 }));
    leaf.position.set(0.06, 1.09, 0);
    leaf.rotation.set(-0.35, -0.25, 0.15);
    apple.add(leaf);
    const vein = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0.008), new THREE.Vector3(0.34, 0.1, 0.008), new THREE.Vector3(0.7, 0.23, 0.008)]);
    leaf.add(new THREE.Mesh(new THREE.TubeGeometry(vein, 16, 0.008, 6, false), new THREE.MeshStandardMaterial({ color: 0x88ac46 })));
    apple.rotation.z = -0.08;
    return apple;
}

export default function AppleScene() {
    const containerRef = useRef<HTMLDivElement>(null);
    const actionRef = useRef<((action: ViewAction) => void) | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        const container = containerRef.current!;
        let renderer: THREE.WebGLRenderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
            setError(true);
            return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.35;
        renderer.domElement.setAttribute("role", "img");
        renderer.domElement.setAttribute("aria-label", "Manzana roja en 3D con tallo y hoja verde. Usa los controles para explorar.");
        renderer.domElement.style.touchAction = "none";
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 30);
        camera.position.set(2.7, 1.7, 4.3);
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(0, 0.15, 0);
        controls.enableDamping = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        controls.enablePan = false;
        controls.minDistance = 3.1;
        controls.maxDistance = 7;
        controls.update();
        controls.saveState();

        scene.add(new THREE.HemisphereLight(0xffffff, 0x637d45, 3));
        const keyLight = new THREE.DirectionalLight(0xffeee2, 4.5);
        keyLight.position.set(-3, 5, 4);
        scene.add(keyLight);
        const rimLight = new THREE.DirectionalLight(0xffffff, 3);
        rimLight.position.set(3, 2, -3);
        scene.add(rimLight);
        scene.add(createApple());

        const shadowCanvas = document.createElement("canvas");
        shadowCanvas.width = shadowCanvas.height = 128;
        const context = shadowCanvas.getContext("2d");
        let shadowTexture: THREE.CanvasTexture | undefined;
        if (context) {
            const gradient = context.createRadialGradient(64, 64, 4, 64, 64, 64);
            gradient.addColorStop(0, "rgba(35, 55, 25, 0.28)");
            gradient.addColorStop(1, "rgba(35, 55, 25, 0)");
            context.fillStyle = gradient;
            context.fillRect(0, 0, 128, 128);
            shadowTexture = new THREE.CanvasTexture(shadowCanvas);
            const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.3), new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }));
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.y = -1.04;
            scene.add(shadow);
        }

        const resize = new ResizeObserver(() => {
            const { width, height } = container.getBoundingClientRect();
            if (!width || !height) return;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        });
        resize.observe(container);
        renderer.setAnimationLoop(() => {
            controls.update();
            renderer.render(scene, camera);
        });
        actionRef.current = (action) => {
            if (action === "reset") {
                controls.reset();
            } else {
                const offset = camera.position.clone().sub(controls.target);
                if (action === "left" || action === "right") {
                    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), action === "left" ? -Math.PI / 8 : Math.PI / 8);
                } else {
                    offset.setLength(THREE.MathUtils.clamp(offset.length() * (action === "in" ? 0.8 : 1.25), controls.minDistance, controls.maxDistance));
                }
                camera.position.copy(controls.target).add(offset);
                controls.update();
            }
        };
        const onContextLost = (event: Event) => { event.preventDefault(); setError(true); renderer.setAnimationLoop(null); };
        renderer.domElement.addEventListener("webglcontextlost", onContextLost);

        return () => {
            actionRef.current = null;
            resize.disconnect();
            renderer.setAnimationLoop(null);
            controls.dispose();
            scene.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    object.geometry.dispose();
                    const materials = Array.isArray(object.material) ? object.material : [object.material];
                    materials.forEach((material) => material.dispose());
                }
            });
            shadowTexture?.dispose();
            renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
            renderer.dispose();
            renderer.domElement.remove();
        };
    }, []);

    return (
        <>
            <div className="relative">
                <div ref={containerRef} className="h-[300px] w-full cursor-grab overflow-hidden active:cursor-grabbing sm:h-[360px]" />
                {error && <div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#f0f5ed] p-6 text-center"><span className="text-6xl" aria-hidden="true">🍎</span><p>No se pudo mostrar el modelo 3D. Prueba un navegador con WebGL activado. Puedes consultar las propiedades aquí mismo.</p></div>}
            </div>
            <div className="flex flex-wrap justify-center gap-2" aria-label="Controles del modelo 3D">
                {([["left", "Girar izquierda"], ["right", "Girar derecha"], ["in", "Acercar"], ["out", "Alejar"], ["reset", "Restablecer"]] as const).map(([action, label]) => (
                    <button key={action} type="button" disabled={error} onClick={() => actionRef.current?.(action)} className="rounded-lg border border-green-900/20 bg-white/80 px-3 py-2 text-sm font-medium hover:bg-white focus-visible:outline-2 focus-visible:outline-green-700 disabled:cursor-not-allowed disabled:opacity-40">{label}</button>
                ))}
            </div>
        </>
    );
}
