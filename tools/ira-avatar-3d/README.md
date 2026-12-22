# IRA avatar 3D workbench

The source photographs already in `main` are the references:
- `/22.jpg`: full-body silhouette, terracotta dress, sleeves, waist, skirt length and shoes.
- `/3.jpg`, `/4.jpg`, `/5.jpg`, `/6.jpg`, `/10.jpg`, `/18.jpg`: face, hair and visible facial details.

## Build
Run with Blender 4.x:
```powershell
blender -b -noaudio --python tools/ira-avatar-3d/build_ira_avatar.py
```
Output: `assets/models/ira/ira-avatar.glb` plus a JSON provenance file.

## Important status
The script creates a first articulated anatomical blockout with a lofted torso, tapered limbs, a separate dress, hair volumes, facial features, shoes and a humanoid armature. It is not a finished digital double. The source set has a full-body perspective view and face portraits, but no calibrated side/back orthographic views; body depth is therefore estimated. Facial likeness, garment folds, hand geometry, skinning and proportions still require visual review against the originals before this asset is promoted to the live avatar.

Do not replace the live portrait or label this blockout as a final likeness until the generated GLB has been inspected and approved.


The CI export job also vendors `@google/model-viewer` locally for the optional in-page GLB preview; no runtime CDN is required.

## GPU and runtime boundary

The GitHub Actions Blender job is a reproducible CPU build. It does not configure CUDA, OptiX, HIP, or a workstation GPU. GPU discovery in the Windows desktop is a separate diagnostic and does not imply that llama.cpp is offloading model layers.

The exported GLB currently carries a humanoid rig but no verified facial blend shapes or phoneme-driven lip-sync clips. The UI can animate the avatar's listening/speaking state; this is not yet skeletal speech animation. Keep the original portrait available until proportions and likeness are reviewed.

**Important measurement note:** the current builder uses manually authored starting proportions. It references the photographs by filename but does not open, measure, or reconstruct them automatically. The output is a reviewable blockout, not a photogrammetric or biometric copy. Do not describe the dimensions as measured from the photos.
