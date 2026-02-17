# Medical Anatomy Model Setup

This project expects a production-grade muscle-only male anatomy model in GLB/GLTF with morph targets.

## Remote model hosting

The anatomy GLB is loaded from Cloudflare R2 (no local asset expected):

`https://pub-8ed607ed1ca248b59492983f2c55e853.r2.dev/anatomy_male_muscle.glb`

## Model requirements (export checklist)

- Neutral A-pose or relaxed anatomical stance
- Muscle-only surface, no skin, no hair, no clothes
- Poly budget: 80k–150k faces
- Physically based materials and UVs
- Clean topology and correct muscle insertions
- Morph targets (blend shapes) named to match the map in `HumanModel.jsx`

## Recommended morph target names

The loader maps morphs by name. Use any of these names in the model:

- `BodyFat`, `body_fat`, `SubcutaneousFat`, `Fat`
- `MuscleMass`, `muscle_mass`, `Hypertrophy`, `Atrophy`
- `Weight`, `weight_change`, `WeightGain`, `WeightLoss`
- `Chest`, `ChestSize`, `PectoralSize`
- `Waist`, `WaistSize`
- `LimbSize`, `ArmsLegs`, `ExtremitySize`

## Export settings (DCC tool)

- Apply transforms and freeze scale
- Use meters (1.8m adult male height)
- Embed or external textures (GLB recommended for web)
- Morph target ranges 0–1, no negative values
- Triangulate and preserve normals

## Optional texture setup

If you want to drive materials manually, host texture maps on a CDN and wire them in `HumanModel.jsx` (see the `materialOverrides` block).

## Browser performance tips

- Use 4k or 2k textures only for close-up cameras
- Bake high-frequency muscle detail into normal maps
- Keep draw calls low by merging meshes when possible
