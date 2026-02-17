import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Direct Cloudflare R2 URL - works without backend proxy
const MODEL_URL = "https://pub-886fb68a80164880b4440f810c5aaab4.r2.dev/ecorche_-_anatomy_study.glb";

const DEFAULT_MORPH_MAP = {
    bodyFat: ["BodyFat", "body_fat", "SubcutaneousFat", "Fat"],
    muscleMass: ["MuscleMass", "muscle_mass", "Hypertrophy", "Atrophy"],
    weight: ["Weight", "weight_change", "WeightGain", "WeightLoss"],
    chest: ["Chest", "ChestSize", "PectoralSize"],
    waist: ["Waist", "WaistSize"],
    limbs: ["LimbSize", "ArmsLegs", "ExtremitySize"]
};

const clamp01 = (value) => Math.max(0, Math.min(1, value ?? 0));

function applyMorphTargets(scene, morphTargets, morphMap) {
    if (!scene || !morphTargets) return;

    scene.traverse((child) => {
        if (!child.isMesh || !child.morphTargetDictionary || !child.morphTargetInfluences) {
            return;
        }

        const dictionary = child.morphTargetDictionary;
        const influences = child.morphTargetInfluences;

        Object.entries(morphTargets).forEach(([key, value]) => {
            const possibleNames = morphMap[key] || [];
            possibleNames.forEach((name) => {
                const index = dictionary[name];
                if (index !== undefined) {
                    influences[index] = clamp01(value);
                }
            });
        });
    });
}

function enhanceMuscleMaterials(scene, materialOverrides) {
    if (!scene) return;

    scene.traverse((child) => {
        if (!child.isMesh || !child.material) return;

        const material = child.material;
        if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
            material.color = new THREE.Color(materialOverrides.baseColor);
            material.roughness = materialOverrides.roughness;
            material.metalness = materialOverrides.metalness;
            material.envMapIntensity = materialOverrides.envMapIntensity;
            material.normalScale = new THREE.Vector2(
                materialOverrides.normalScale,
                materialOverrides.normalScale
            );

            if (material.isMeshPhysicalMaterial) {
                material.clearcoat = materialOverrides.clearcoat;
                material.clearcoatRoughness = materialOverrides.clearcoatRoughness;
                material.sheen = materialOverrides.sheen;
                material.sheenRoughness = materialOverrides.sheenRoughness;
                material.sheenColor = new THREE.Color(materialOverrides.sheenColor);
            }
        }
    });
}

export default function HumanModel({
    modelUrl = MODEL_URL,
    targetHeight = 1.8,
    morphTargets = {},
    morphMap = DEFAULT_MORPH_MAP,
    materialOverrides = {
        baseColor: "#8f3d34",
        roughness: 0.55,
        metalness: 0.05,
        envMapIntensity: 0.75,
        normalScale: 1.0,
        clearcoat: 0.08,
        clearcoatRoughness: 0.5,
        sheen: 0.35,
        sheenRoughness: 0.65,
        sheenColor: "#8a2f2a"
    }
}) {
    const groupRef = useRef();
    const gltf = useGLTF(modelUrl);
    const scene = useMemo(() => (gltf?.scene ? gltf.scene.clone(true) : null), [gltf]);

    useLayoutEffect(() => {
        if (!groupRef.current || !scene) return;

        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        const height = size.y || 1;
        const scale = targetHeight / height;

        const center = new THREE.Vector3();
        box.getCenter(center);

        groupRef.current.scale.setScalar(scale);
        groupRef.current.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    }, [scene, targetHeight]);

    useEffect(() => {
        if (!scene) return;

        scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
    }, [scene]);

    useEffect(() => {
        applyMorphTargets(scene, morphTargets, morphMap);
    }, [scene, morphTargets, morphMap]);

    useEffect(() => {
        enhanceMuscleMaterials(scene, materialOverrides);
    }, [scene, materialOverrides]);

    return (
        <group ref={groupRef}>
            {scene && <primitive object={scene} />}
        </group>
    );
}

useGLTF.preload(MODEL_URL);
