import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, PerspectiveCamera, ContactShadows } from "@react-three/drei";
import HumanModel from "./HumanModel";

export default function DigitalTwin3D({ twin }) {
    const morphTargets = {
        bodyFat: twin?.body_fat ?? 0.15,
        muscleMass: twin?.muscle_mass ?? 0.7,
        weight: twin?.weight_change ?? 0.2,
        chest: twin?.chest_size ?? 0.3,
        waist: twin?.waist_size ?? 0.25,
        limbs: twin?.limb_size ?? 0.4
    };

    return (
        <Canvas
            shadows
            dpr={[1, 2]}
            gl={{ antialias: true, physicallyCorrectLights: true }}
        >
            <color attach="background" args={["#E6C7E6"]} />
            <PerspectiveCamera makeDefault position={[0, 1.5, 3.6]} fov={45} />

            <ambientLight intensity={0.25} />
            <directionalLight
                position={[4.5, 4.5, 3.5]}
                intensity={1.1}
                castShadow
                shadow-mapSize-width={2048}
                shadow-mapSize-height={2048}
                shadow-bias={-0.0003}
            />
            <directionalLight position={[-4, 2.5, -3]} intensity={0.55} />
            <spotLight
                position={[0, 4.5, -3]}
                intensity={0.6}
                angle={0.35}
                penumbra={0.6}
            />

            <Suspense fallback={null}>
                <HumanModel morphTargets={morphTargets} />
            </Suspense>

            <ContactShadows
                opacity={0.35}
                scale={3.5}
                blur={2.5}
                far={2.5}
                resolution={1024}
                position={[0, 0.02, 0]}
            />

            <OrbitControls
                enableZoom
                enablePan={false}
                target={[0, 0.95, 0]}
                minDistance={2.2}
                maxDistance={5.2}
                minPolarAngle={0}
                maxPolarAngle={Math.PI / 1.7}
            />
            <Environment preset="studio" />
        </Canvas>
    );
}
