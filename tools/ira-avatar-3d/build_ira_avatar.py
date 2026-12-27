# Blender 4.x headless builder for the first photo-guided IRA avatar blockout.
# References: /22.jpg (full body), /3.jpg, /4.jpg, /5.jpg, /6.jpg, /10.jpg, /18.jpg.
# This is a reviewable first mesh, NOT a claim of exact biometric reconstruction.
import bpy, math, json, os
from mathutils import Vector

OUT = os.path.abspath(os.environ.get("IRA_AVATAR_OUT", "assets/models/ira/ira-avatar-sculpt-candidate.glb"))
BLEND_OUT = os.path.abspath(os.environ.get("IRA_AVATAR_BLEND_OUT", os.path.splitext(OUT)[0] + ".blend"))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
os.makedirs(os.path.dirname(BLEND_OUT), exist_ok=True)

# Remove Blender startup cube, camera and light so only the avatar is exported.
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

# The following proportions are manually authored starting estimates informed by visual
# reference to 22.jpg. This script does NOT load, measure, or photogrammetrically process
# the photographs. Depth and hidden surfaces are estimated.
H = 1.68
SKIN = (0.72, 0.46, 0.37, 1)
SKIN_DARK = (0.40, 0.19, 0.16, 1)
HAIR = (0.22, 0.13, 0.12, 1)
HAIR_HI = (0.34, 0.22, 0.18, 1)
DRESS = (0.39, 0.105, 0.075, 1)
DRESS_HI = (0.55, 0.19, 0.13, 1)
SHOE = (0.12, 0.085, 0.075, 1)
GOLD = (0.62, 0.43, 0.18, 1)
EYE = (0.16, 0.10, 0.08, 1)

def mat(name, color, rough=.62, metallic=0):
    m=bpy.data.materials.new(name); m.diffuse_color=color; m.use_nodes=True
    p=m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value=color
    p.inputs["Roughness"].default_value=rough
    p.inputs["Metallic"].default_value=metallic
    return m

M={n:mat(n,c,r,me) for n,c,r,me in [
 ("Skin",SKIN,.55,0),("SkinShade",SKIN_DARK,.58,0),("Hair",HAIR,.78,0),
 ("HairHighlight",HAIR_HI,.72,0),("Dress",DRESS,.72,0),("DressHighlight",DRESS_HI,.7,0),
 ("Shoes",SHOE,.58,0),("Gold",GOLD,.28,.72),("Eyes",EYE,.28,0),("EyeWhite",(0.92,.84,.74,1),.3,0),
 ("Lips",(.48,.20,.18,1),.5,0)]}

def loft(name, rings, material, sides=32, phase=0):
    # ring tuple: z, radius_x, radius_y, center_y
    verts=[]; faces=[]
    for z,rx,ry,cy in rings:
        for i in range(sides):
            a=2*math.pi*i/sides+phase
            verts.append((rx*math.cos(a),cy+ry*math.sin(a),z))
    for j in range(len(rings)-1):
        for i in range(sides):
            a=j*sides+i; b=j*sides+(i+1)%sides
            c=(j+1)*sides+i; d=(j+1)*sides+(i+1)%sides
            faces.append((a,b,d,c))
    faces.append(tuple(range(sides-1,-1,-1)))
    faces.append(tuple((len(rings)-1)*sides+i for i in range(sides)))
    me=bpy.data.meshes.new(name+"Mesh"); me.from_pydata(verts,[],faces); me.materials.append(material)
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
    for p in me.polygons:p.use_smooth=True
    return ob

def ellipsoid(name, loc, scale, material, seg=32, rings=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, location=loc)
    ob=bpy.context.object; ob.name=name; ob.scale=scale; ob.data.materials.append(material)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for p in ob.data.polygons:p.use_smooth=True
    return ob

def tube(name, points, radius, material, bevel_res=5):
    cu=bpy.data.curves.new(name,"CURVE"); cu.dimensions="3D"; cu.resolution_u=16
    cu.bevel_depth=radius; cu.bevel_resolution=bevel_res
    sp=cu.splines.new("BEZIER"); sp.bezier_points.add(len(points)-1)
    for bp,co in zip(sp.bezier_points,points):
        bp.co=co; bp.handle_left_type="AUTO"; bp.handle_right_type="AUTO"
    ob=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(ob); ob.data.materials.append(material)
    return ob

# Body surface: one continuous torso/neck/pelvis loft, not a stack of decorative spheres.
body=loft("IRA_Body_Base",[
 (.83,.145,.105,0),(.91,.18,.12,0),(1.00,.145,.105,0),(1.09,.16,.115,0),
 (1.20,.205,.135,0),(1.29,.245,.125,0),(1.34,.105,.09,0),(1.40,.075,.075,0),
 (1.47,.085,.08,0)],M["Skin"],40)
# Head shape is a tapered facial volume, wider at cheekbones and narrower at chin.
head=loft("IRA_Head",[
 (1.425,.045,.055,-.005),(1.45,.075,.075,-.005),(1.49,.092,.083,-.002),
 (1.55,.105,.09,0),(1.61,.096,.084,.005),(1.665,.065,.065,.008),
 (1.685,.018,.025,.008)],M["Skin"],40)
# Legs, ankles and feet. The skirt conceals the upper thighs in the reference image.
parts=[]
for side in (-1,1):
    x=side
    leg=loft("IRA_Leg_"+("L" if side<0 else "R"),[
      (.12,.055,.065,0),(.22,.06,.07,0),(.38,.075,.082,0),(.58,.085,.09,0),
      (.76,.085,.09,0),(.88,.075,.085,0)],M["Skin"],32)
    for v in leg.data.vertices: v.co.x += side*.075
    parts.append(leg)
    parts.append(ellipsoid("IRA_Foot_"+str(side),(x*.075,-.075,.075),(.065,.16,.055),M["Skin"]))
    # Arms are tapered continuous lofts following the relaxed pose.
    # Slightly bent elbows are represented by a curved chain of sections.
    for label, z0,z1,offset in [("Upper",1.28,.99,.245),("Fore",.99,.70,.285)]:
        xx=x*(offset if label=="Upper" else .30)
        rings=[]
        for k in range(9):
            t=k/8; z=z0+(z1-z0)*t
            cx=x*(.245+.045*t) if label=="Upper" else x*(.29-.015*t)
            radius=(.072*(1-t)+.052*t) if label=="Upper" else (.052*(1-t)+.038*t)
            rings.append((z,radius,radius*.92,-.005))
        ob=loft("IRA_"+label+"Arm_"+str(side),rings,M["Skin"],20)
        ob.location.x=0
        # Shift the loft rings to the correct side.
        for v in ob.data.vertices:v.co.x += x*(.245 if label=="Upper" else .29)
        parts.append(ob)
    parts.append(ellipsoid("IRA_Hand_"+str(side),(x*.30,-.015,.665),(.052,.045,.09),M["Skin"],20,12))
    # Individual fingers, restrained geometry.
    for f in range(4):
        fx=x*(.268+f*.021)
        parts.append(tube("IRA_Finger_%s_%s"%(side,f),[(fx,-.025,.63),(fx,-.035,.59)],.009,M["Skin"],3))

# Dress bodice and gathered waist, with a separate flared skirt.
bodice=loft("IRA_Dress_Bodice",[
 (1.00,.148,.113,0),(1.045,.16,.12,0),(1.12,.18,.125,0),
 (1.20,.218,.14,0),(1.275,.235,.13,0),(1.315,.17,.10,0)],M["Dress"],48)
skirt=loft("IRA_Dress_Skirt",[
 (.17,.33,.205,0),(.25,.32,.20,0),(.43,.285,.18,0),(.64,.245,.16,0),
 (.82,.205,.14,0),(.94,.16,.12,0),(1.025,.15,.115,0)],M["Dress"],56)
# Neckline trim and gathered waist seam.
tube("IRA_Neckline_Trim",[(-.17,-.095,1.285),(-.12,-.125,1.30),(0,-.135,1.305),(.12,-.125,1.30),(.17,-.095,1.285)],.008,M["DressHighlight"])
tube("IRA_Waist_Seam",[(-.15,-.11,1.025),(-.08,-.132,1.025),(0,-.137,1.025),(.08,-.132,1.025),(.15,-.11,1.025)],.009,M["DressHighlight"])
# Puff sleeves follow the short gathered sleeves visible in 22.jpg.
for s in (-1,1):
    ellipsoid("IRA_PuffSleeve_"+str(s),(s*.255,0,1.265),(.105,.12,.105),M["DressHighlight"])
    tube("IRA_Sleeve_Cuff_"+str(s),[(s*.19,-.07,1.20),(s*.25,-.105,1.19),(s*.31,-.07,1.20)],.009,M["Dress"])

# Long light chestnut hair: cap, rear curtain, side locks and separate tapered strands.
haircap=loft("IRA_Hair_Cap",[
 (1.57,.108,.096,.012),(1.62,.112,.10,.01),(1.67,.092,.087,.012),
 (1.70,.052,.052,.012),(1.715,.012,.014,.012)],M["Hair"],40)
backhair=loft("IRA_Hair_Back",[
 (1.05,.14,.065,.075),(1.18,.145,.075,.07),(1.34,.14,.085,.06),
 (1.48,.13,.09,.04),(1.59,.105,.08,.02),(1.65,.07,.06,.01)],M["Hair"],36)
for s in (-1,1):
    tube("IRA_Hair_Lock_"+str(s),[(s*.085,-.005,1.65),(s*.12,-.018,1.52),(s*.14,-.005,1.35),(s*.16,.015,1.16)],.035,M["Hair"],6)
    tube("IRA_Hair_Highlight_"+str(s),[(s*.105,-.038,1.61),(s*.13,-.045,1.46),(s*.15,-.028,1.28)],.006,M["HairHighlight"],3)
# Facial features: understated, placed on front (-Y).
for s in (-1,1):
    ellipsoid("IRA_EyeWhite_"+str(s),(s*.041,-.083,1.565),(.022,.010,.012),M["EyeWhite"],20,12)
    ellipsoid("IRA_Iris_"+str(s),(s*.041,-.094,1.565),(.009,.005,.009),M["Eyes"],16,10)
    tube("IRA_Brow_"+str(s),[(s*.064,-.087,1.588),(s*.042,-.094,1.594),(s*.022,-.087,1.59)],.004,M["Hair"],3)
# Facial shaping: cheek volume, tapered nose bridge, nostrils, eyelids and defined lips.
for s in (-1,1):
    ellipsoid("IRA_Cheek_"+str(s),(s*.058,-.064,1.525),(.044,.026,.035),M["Skin"],28,18)
    ellipsoid("IRA_Eyelid_"+str(s),(s*.041,-.088,1.576),(.026,.012,.014),M["Skin"],24,14)
    tube("IRA_UpperLash_"+str(s),[(s*.066,-.096,1.572),(s*.047,-.101,1.579),(s*.025,-.096,1.574)],.0025,M["Hair"],3)
    ellipsoid("IRA_Nostril_"+str(s),(s*.009,-.124,1.523),(.004,.004,.003),M["SkinShade"],12,8)
# Nose bridge and soft tip, oriented toward the front (-Y).
ellipsoid("IRA_Nose_Bridge",(0,-.091,1.548),(.010,.020,.030),M["Skin"],24,16)
ellipsoid("IRA_Nose_Tip",(0,-.116,1.529),(.014,.014,.010),M["Skin"],20,12)
# Upper and lower lip volumes rather than a single wire-like mouth.
ellipsoid("IRA_Upper_Lip",(0,-.101,1.496),(.027,.009,.006),M["Lips"],24,12)
ellipsoid("IRA_Lower_Lip",(0,-.099,1.488),(.023,.008,.006),M["Lips"],24,12)
tube("IRA_Mouth_Line",[(-.024,-.108,1.492),(0,-.110,1.491),(.024,-.108,1.492)],.0025,M["SkinShade"],3)
# Subtle forehead fringe and individually visible chestnut strands frame the face.
for s in (-1,1):
    tube("IRA_Front_Hair_"+str(s),[(s*.012,-.072,1.69),(s*.045,-.091,1.665),(s*.075,-.094,1.625),(s*.09,-.078,1.58)],.018,M["Hair"],6)
    tube("IRA_Long_Hair_Strands_"+str(s),[(s*.105,-.005,1.60),(s*.13,-.018,1.46),(s*.15,-.005,1.29),(s*.17,.018,1.12)],.012,M["Hair"],5)
ellipsoid("IRA_Nose",(0,-.104,1.535),(.014,.025,.024),M["Skin"],20,12)
tube("IRA_Lips",[(-.025,-.091,1.495),(0,-.101,1.492),(.025,-.091,1.495)],.006,M["Lips"],3)
for s in (-1,1):
    ellipsoid("IRA_Ear_"+str(s),(s*.101,0,1.535),(.018,.035,.043),M["Skin"],16,10)
# Small nose hoop and necklace, visible in portrait references.
tube("IRA_Nose_Ring",[(.012,-.122,1.526),(.022,-.12,1.516),(.032,-.112,1.526)],.0035,M["Gold"],4)
tube("IRA_Necklace",[(-.11,-.075,1.36),(-.07,-.105,1.325),(0,-.115,1.31),(.07,-.105,1.325),(.11,-.075,1.36)],.0035,M["Gold"],4)
ellipsoid("IRA_Pendant",(0,-.118,1.305),(.012,.006,.016),M["Gold"],16,10)
# Dark patterned shoes, kept separate from bare feet.
for s in (-1,1):
    ellipsoid("IRA_Shoe_"+str(s),(s*.075,-.13,.045),(.073,.17,.045),M["Shoes"],24,12)


# Second-pass anatomical and clothing refinement.
# These are sculptural shape improvements, not a claim of biometric facial likeness.
# Jaw/chin transition and subtle facial planes soften the mask-like first pass.
ellipsoid("IRA_Chin",(0,-.061,1.465),(.052,.031,.028),M["Skin"],28,18)
ellipsoid("IRA_Jaw",(0,-.012,1.492),(.087,.071,.061),M["Skin"],32,20)
for s in (-1,1):
    # Defined pupils and small catchlights make the eyes readable at normal viewing size.
    ellipsoid("IRA_Pupil_"+str(s),(s*.041,-.100,1.565),(.0045,.003,.006),M["Hair"],16,10)
    ellipsoid("IRA_Eye_Glint_"+str(s),(s*.038,-.103,1.569),(.0025,.0015,.0025),M["EyeWhite"],12,8)
    # Soft jaw-side transition and individual hair ribbons.
    tube("IRA_Jaw_Contour_"+str(s),[(s*.088,-.035,1.535),(s*.092,-.045,1.505),(s*.067,-.060,1.477)],.004,M["SkinShade"],3)
    tube("IRA_Hair_Ribbon_"+str(s),[(s*.09,-.025,1.63),(s*.115,-.015,1.53),(s*.13,.005,1.40),(s*.15,.025,1.24)],.009,M["HairHighlight"],4)

# More natural hands: palm volume, separated tapered fingers and a visible thumb.
for s in (-1,1):
    ellipsoid("IRA_Palm_"+str(s),(s*.30,-.018,.655),(.047,.035,.067),M["Skin"],24,16)
    for f in range(4):
        fx=s*(.267+f*.022)
        ztip=.585+(0.008 if f in (1,2) else 0)
        tube("IRA_Finger_Taper_"+str(s)+"_"+str(f),
             [(fx,-.035,.625),(fx+s*.002,-.041,.605),(fx+s*.003,-.038,ztip)],.0075,M["Skin"],4)
        ellipsoid("IRA_Fingertip_"+str(s)+"_"+str(f),(fx+s*.003,-.038,ztip),(.007,.007,.009),M["Skin"],12,8)
    tube("IRA_Thumb_"+str(s),[(s*.265,-.018,.675),(s*.245,-.035,.655),(s*.239,-.04,.635)],.011,M["Skin"],4)

# Dress construction details: soft vertical folds, hem piping and gathered waist accents.
for s in (-1,1):
    for j in range(3):
        x=s*(.045+j*.055)
        tube("IRA_Skirt_Fold_"+str(s)+"_"+str(j),
             [(x*.55,-.139,.99),(x*.78,-.16,.78),(x,-.18,.52),(x*1.35,-.19,.22)],
             .0045,M["DressHighlight"],3)
tube("IRA_Skirt_Hem_Front",[(-.30,-.115,.19),(-.20,-.17,.175),(0,-.205,.17),(.20,-.17,.175),(.30,-.115,.19)],.007,M["DressHighlight"],4)
# Small sleeve gathering and cuff seams clarify the short puff-sleeve construction.
for s in (-1,1):
    tube("IRA_Puff_Gather_"+str(s),[(s*.19,-.09,1.255),(s*.25,-.12,1.245),(s*.31,-.085,1.255)],.004,M["Dress"],3)

# Finished footwear details: sole, instep strap and heel remain separate from the legs.
for s in (-1,1):
    ellipsoid("IRA_Shoe_Sole_"+str(s),(s*.075,-.13,.018),(.076,.175,.014),M["Gold"],24,10)
    tube("IRA_Shoe_Strap_"+str(s),[(s*.02,-.20,.067),(s*.075,-.205,.075),(s*.13,-.20,.067)],.008,M["Gold"],3)
    ellipsoid("IRA_Shoe_Heel_"+str(s),(s*.075,-.005,.028),(.045,.045,.025),M["Shoes"],16,10)

# Rig: major human joints; all geometry receives proximity-based weights to the nearest bones.
arm_data=bpy.data.armatures.new("IRA_Rig")
rig=bpy.data.objects.new("IRA_Rig",arm_data); bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig; rig.select_set(True); bpy.ops.object.mode_set(mode="EDIT")
bones=[
 ("root",(0,0,.05),(0,0,.88),None),
 ("spine",(0,0,.88),(0,0,1.20),"root"),
 ("chest",(0,0,1.20),(0,0,1.34),"spine"),
 ("neck",(0,0,1.34),(0,0,1.46),"chest"),
 ("head",(0,0,1.46),(0,0,1.68),"neck")]
for s,suf in [(-1,"L"),(1,"R")]:
    bones += [
      ("upper_arm."+suf,(s*.22,0,1.30),(s*.28,0,.99),"chest"),
      ("forearm."+suf,(s*.28,0,.99),(s*.30,0,.70),"upper_arm."+suf),
      ("hand."+suf,(s*.30,0,.70),(s*.30,0,.62),"forearm."+suf),
      ("thigh."+suf,(s*.075,0,.88),(s*.075,0,.48),"root"),
      ("shin."+suf,(s*.085,0,.48),(s*.075,0,.12),"thigh."+suf),
      ("foot."+suf,(s*.075,0,.12),(s*.075,-.14,.04),"shin."+suf)]
edit={}
for name,headp,tailp,parent in bones:
    b=arm_data.edit_bones.new(name); b.head=headp; b.tail=tailp; edit[name]=b
for name,headp,tailp,parent in bones:
    if parent: edit[name].parent=edit[parent]; edit[name].use_connect=False
bpy.ops.object.mode_set(mode="OBJECT"); rig.select_set(False)

segments=[(n,Vector(a),Vector(b)) for n,a,b,p in bones]
def segdist(p,a,b):
    ab=b-a; t=max(0,min(1,(p-a).dot(ab)/(ab.length_squared or 1)))
    return (p-(a+t*ab)).length
for ob in list(bpy.context.scene.objects):
    if ob.type!="MESH" or ob==rig: continue
    groups={n:ob.vertex_groups.new(name=n) for n,_,_ in segments}
    for v in ob.data.vertices:
        p=ob.matrix_world @ v.co
        near=sorted(((segdist(p,a,b),n) for n,a,b in segments))[:2]
        vals=[1.0/(d+.025)**3 for d,n in near]; total=sum(vals)
        for (d,n),w in zip(near,vals):
            if w/total>.035: groups[n].add([v.index],w/total,"REPLACE")
    mod=ob.modifiers.new("IRA_Skinning","ARMATURE"); mod.object=rig
    ob.parent=rig

# Add the actual full-body photo as a packed Blender reference plane for review.
# It is deliberately excluded from the exported GLB.
reference_path=os.path.abspath(os.environ.get("IRA_REFERENCE_IMAGE","references/22.jpg"))
reference_collection=bpy.data.collections.new("PHOTO_REFERENCE_22_ONLY")
scene=bpy.context.scene
scene.collection.children.link(reference_collection)
if os.path.isfile(reference_path):
    ref_image=bpy.data.images.load(reference_path,check_existing=True)
    ref_image.pack()
    rw,rh=ref_image.size
    plane_h=3.43
    plane_w=plane_h*rw/max(1,rh)
    mesh=bpy.data.meshes.new("Photo22ReferenceMesh")
    mesh.from_pydata([(-plane_w/2,.42,0),(plane_w/2,.42,0),(plane_w/2,.42,plane_h),(-plane_w/2,.42,plane_h)],[],[(0,1,2,3)])
    mesh.update()
    uv=mesh.uv_layers.new(name="UVMap")
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi=mesh.loops[li].vertex_index
            uv.data[li].uv=[(0,0),(1,0),(1,1),(0,1)][vi]
    photo=bpy.data.objects.new("REFERENCE_ONLY_22_jpg",mesh)
    reference_collection.objects.link(photo)
    photo_mat=bpy.data.materials.new("Photo22ReferenceEmission")
    photo_mat.use_nodes=True
    nodes=photo_mat.node_tree.nodes; links=photo_mat.node_tree.links
    nodes.clear()
    tex=nodes.new("ShaderNodeTexImage"); tex.image=ref_image
    emission=nodes.new("ShaderNodeEmission")
    output=nodes.new("ShaderNodeOutputMaterial")
    links.new(tex.outputs["Color"],emission.inputs["Color"])
    links.new(emission.outputs[0],output.inputs["Surface"])
    mesh.materials.append(photo_mat)
    photo["purpose"]="visual comparison reference only; never export into avatar GLB"
else:
    print("WARNING: reference photo not found:",reference_path)

# Keep the photo plane behind the model and create a straight-on review camera.
camera_data=bpy.data.cameras.new("IRA_ReferenceReviewCamera")
camera=bpy.data.objects.new("IRA_ReferenceReviewCamera",camera_data)
bpy.context.collection.objects.link(camera)
camera.location=(0,-6,1.715)
target=Vector((0,0,1.715))
camera.rotation_euler=(target-Vector(camera.location)).to_track_quat("-Z","Y").to_euler()
camera_data.type="ORTHO"; camera_data.ortho_scale=2.70
scene.camera=camera
key_data=bpy.data.lights.new("IRA_Review_Key","AREA"); key_data.energy=500; key_data.shape="DISK"; key_data.size=4
key=bpy.data.objects.new("IRA_Review_Key",key_data); bpy.context.collection.objects.link(key); key.location=(-3,-4,4)
fill_data=bpy.data.lights.new("IRA_Review_Fill","AREA"); fill_data.energy=250; fill_data.size=3
fill=bpy.data.objects.new("IRA_Review_Fill",fill_data); bpy.context.collection.objects.link(fill); fill.location=(3,-2,2.5)
scene.render.engine="BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items.keys() else "BLENDER_EEVEE"
scene.render.resolution_x=900; scene.render.resolution_y=1200; scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG"
scene.render.film_transparent=False
scene.render.filepath=os.path.abspath(os.environ.get("IRA_AVATAR_PREVIEW_OUT",os.path.splitext(OUT)[0]+"-photo-review.png"))
scene.view_settings.view_transform="Standard"

# Neutral pose, metadata and export.
rig["character"]="Ira Komarova avatar"
rig["stage"]="manual photo-referenced anatomical blockout; proportions require visual review"
rig["references"]="22.jpg; 3.jpg; 4.jpg; 5.jpg; 6.jpg; 10.jpg; 18.jpg"
rig["depth_note"]="Body depth is estimated from front/three-quarter photographs; not measured."
scene=bpy.context.scene
# Render the photo overlay for human review before accepting any geometry.
bpy.ops.render.render(write_still=True)
# Export only avatar objects; the photograph, camera and review lights stay in .blend.
bpy.ops.object.select_all(action="DESELECT")
avatar_objects=[o for o in scene.objects if o.type in {"MESH","CURVE","ARMATURE"} and o.name!="REFERENCE_ONLY_22_jpg"]
for ob in avatar_objects: ob.select_set(True)
bpy.context.view_layer.objects.active=rig
# Save the editable scene with the packed reference photo and review camera.
bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)
bpy.ops.export_scene.gltf(filepath=OUT,export_format="GLB",use_selection=True,export_apply=True)
with open(os.path.splitext(OUT)[0]+".json","w",encoding="utf-8") as f:
    json.dump({"name":"Ирочка","stage":"second-pass procedural sculpt candidate; not a finished likeness sculpt","height_m":H,
      "references":["22.jpg","3.jpg","4.jpg","5.jpg","6.jpg","10.jpg","18.jpg"],
      "measurement_method":"manual shape refinement using 22.jpg as a packed visual reference; no automatic photogrammetry or biometric reconstruction",
      "depth_note":"Body depth and hidden surfaces are estimated; no calibrated side/back views.",
      "not_final":True},f,ensure_ascii=False,indent=2)
print("IRA_AVATAR_EXPORTED",OUT)
