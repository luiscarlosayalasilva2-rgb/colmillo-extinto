# Escena de prueba: pampa al atardecer con capas en profundidad (efecto 2.5D).
# Se ejecuta sin abrir la ventana de Blender:
#   blender.exe -b -P escena-prueba.py -- <carpeta-del-proyecto> <carpeta-de-salida> [fotograma]
# Si se da un fotograma, solo saca esa imagen (para revisar); si no, saca todos.

import bpy, math, random, sys, os

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
PROYECTO = args[0] if len(args) > 0 else os.getcwd()
SALIDA = args[1] if len(args) > 1 else os.path.join(PROYECTO, "herramientas", "blender", "salida")
UN_FOTOGRAMA = int(args[2]) if len(args) > 2 and "-" not in args[2] else None
RANGO = tuple(int(v) for v in args[2].split("-")) if len(args) > 2 and "-" in args[2] else None
os.makedirs(SALIDA, exist_ok=True)

DURACION = 150  # 5 segundos a 30 cuadros por segundo
random.seed(7)

# ---------- escena vacía ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.frame_start, esc.frame_end = 1, DURACION
esc.render.fps = 30
esc.render.resolution_x, esc.render.resolution_y = 1920, 1080
# Motor Cycles con el procesador: la tarjeta Intel HD de esta computadora no
# arranca el motor Eevee (se cierra con EXCEPTION_ACCESS_VIOLATION).
# Como todo es color plano (sin luces), Cycles va rápido con pocas muestras.
esc.render.engine = "CYCLES"
esc.cycles.device = "CPU"
esc.cycles.samples = 10
esc.cycles.use_denoising = False
esc.cycles.use_adaptive_sampling = False
esc.cycles.max_bounces = 0
esc.cycles.transparent_max_bounces = 64
esc.render.use_persistent_data = True
esc.view_settings.view_transform = "Standard"  # colores tal cual, sin "película"
mundo = bpy.data.worlds.new("Mundo")
mundo.color = (0, 0, 0)
esc.world = mundo


def hex_a_rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    # de sRGB a lineal (Blender trabaja en lineal)
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


def ajustar_metodo(mat):
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "DITHERED"
    elif hasattr(mat, "blend_method"):
        mat.blend_method = "HASHED"


def material_plano(nombre, color, alfa=1.0):
    """Color plano sin luces ni sombras, como un dibujo vectorial."""
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n = mat.node_tree.nodes
    l = mat.node_tree.links
    n.clear()
    sal = n.new("ShaderNodeOutputMaterial")
    emi = n.new("ShaderNodeEmission")
    emi.inputs["Color"].default_value = hex_a_rgb(color)
    if alfa < 1.0:
        tra = n.new("ShaderNodeBsdfTransparent")
        mez = n.new("ShaderNodeMixShader")
        mez.inputs[0].default_value = alfa
        l.new(tra.outputs[0], mez.inputs[1])
        l.new(emi.outputs[0], mez.inputs[2])
        l.new(mez.outputs[0], sal.inputs["Surface"])
    else:
        l.new(emi.outputs[0], sal.inputs["Surface"])
    ajustar_metodo(mat)
    return mat


def crear_malla(nombre, verts, caras, mat):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(verts, [], caras)
    ob = bpy.data.objects.new(nombre, me)
    esc.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def silueta(nombre, y, ancho, altura_base, ondas, color, puntos=400, fondo=-60):
    """Una franja de terreno: borde de arriba ondulado, recortada como papel."""
    fases = [(a, f, random.uniform(0, 6.28)) for a, f in ondas]
    verts, caras = [], []
    for i in range(puntos + 1):
        x = -ancho / 2 + ancho * i / puntos
        z = altura_base + sum(a * math.sin(x * f + p) for a, f, p in fases)
        verts += [(x, y, fondo), (x, y, z)]
        if i:
            b = 2 * (i - 1)
            caras.append((b, b + 2, b + 3, b + 1))
    return crear_malla(nombre, verts, caras, material_plano(nombre, color))


def pasto(nombre, y, ancho, altura_base, color, densidad=6):
    """Línea de pasto en primer plano: muchas hojas puntiagudas."""
    verts, caras = [], []
    x = -ancho / 2
    while x < ancho / 2:
        w = random.uniform(0.12, 0.35)
        h = random.uniform(0.15, 0.7)
        inclin = random.uniform(-0.25, 0.25)
        k = len(verts)
        verts += [(x, y, altura_base - 3), (x + w, y, altura_base - 3), (x + w / 2 + inclin, y, altura_base + h)]
        caras.append((k, k + 1, k + 2))
        x += w / densidad * 3
    # base sólida debajo del pasto
    k = len(verts)
    verts += [(-ancho / 2, y, -60), (ancho / 2, y, -60), (ancho / 2, y, altura_base - 2.9), (-ancho / 2, y, altura_base - 2.9)]
    caras.append((k, k + 1, k + 2, k + 3))
    return crear_malla(nombre, verts, caras, material_plano(nombre, color))


def dibujo(nombre, ruta, y, x, z_pies, ancho, tinte=None, tinte_fuerza=0.0, espejo=False):
    """Pone un dibujo PNG (con fondo transparente) como un recorte de cartón."""
    img = bpy.data.images.load(ruta)
    w, h = img.size
    alto = ancho * h / w
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
    n.clear()
    sal = n.new("ShaderNodeOutputMaterial")
    tex = n.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "CLIP"
    color_final = tex.outputs["Color"]
    if tinte:  # neblina de la distancia: mezcla el dibujo con el color del aire
        mix = n.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["Factor"].default_value = tinte_fuerza
        l.new(tex.outputs["Color"], mix.inputs[6])
        mix.inputs[7].default_value = hex_a_rgb(tinte)
        color_final = mix.outputs[2]
    emi = n.new("ShaderNodeEmission")
    l.new(color_final, emi.inputs["Color"])
    tra = n.new("ShaderNodeBsdfTransparent")
    mez = n.new("ShaderNodeMixShader")
    l.new(tex.outputs["Alpha"], mez.inputs[0])
    l.new(tra.outputs[0], mez.inputs[1])
    l.new(emi.outputs[0], mez.inputs[2])
    l.new(mez.outputs[0], sal.inputs["Surface"])
    ajustar_metodo(mat)
    s = -1 if espejo else 1
    verts = [(-ancho / 2, 0, 0), (ancho / 2, 0, 0), (ancho / 2, 0, alto), (-ancho / 2, 0, alto)]
    ob = crear_malla(nombre, verts, [(0, 1, 2, 3)], mat)
    uv = ob.data.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = (c[0] if s == 1 else 1 - c[0], c[1])
    ob.location = (x, y, z_pies)
    return ob


# ---------- cielo con degradado ----------
cielo_mat = bpy.data.materials.new("Cielo")
cielo_mat.use_nodes = True
n, l = cielo_mat.node_tree.nodes, cielo_mat.node_tree.links
n.clear()
sal = n.new("ShaderNodeOutputMaterial")
coord = n.new("ShaderNodeTexCoord")
sep = n.new("ShaderNodeSeparateXYZ")
rampa = n.new("ShaderNodeValToRGB")
emi = n.new("ShaderNodeEmission")
l.new(coord.outputs["Generated"], sep.inputs[0])
l.new(sep.outputs["Z"], rampa.inputs[0])
l.new(rampa.outputs[0], emi.inputs["Color"])
l.new(emi.outputs[0], sal.inputs["Surface"])
el = rampa.color_ramp.elements
# (en pantalla solo se ve la franja de 0.29 a 0.62 de este degradado)
el[0].position, el[0].color = 0.43, hex_a_rgb("#F6B868")   # horizonte dorado
el[1].position, el[1].color = 0.62, hex_a_rgb("#2A1C3C")   # arriba violeta oscuro
e = el.new(0.475); e.color = hex_a_rgb("#E07A4F")          # naranja
e = el.new(0.54); e.color = hex_a_rgb("#7A3E52")           # rosa oscuro
crear_malla("Cielo", [(-700, 400, -300), (700, 400, -300), (700, 400, 400), (-700, 400, 400)], [(0, 1, 2, 3)], cielo_mat)

# sol con halo
def circulo(nombre, cx, y, cz, radio, color, alfa=1.0, lados=64):
    verts = [(cx, y, cz)] + [(cx + radio * math.cos(2 * math.pi * i / lados), y, cz + radio * math.sin(2 * math.pi * i / lados)) for i in range(lados)]
    caras = [(0, i + 1, (i + 1) % lados + 1) for i in range(lados)]
    return crear_malla(nombre, verts, caras, material_plano(nombre, color, alfa))

circulo("Sol", 40, 395, 34, 14, "#FFE6B0")
for i, (r, a) in enumerate([(24, 0.25), (38, 0.14), (58, 0.08)]):
    circulo(f"Halo{i}", 40, 396 + i, 34, r, "#FFD38A", a)

# ---------- capas de terreno, de lejos a cerca ----------
# lejos = más claro y del color del cielo; cerca = más oscuro (luz de contraluz)
silueta("Cordillera", 250, 1200, 10, [(14, 0.018), (6, 0.05), (2, 0.15)], "#C98A78")
silueta("Lomas lejanas", 140, 700, 2, [(4, 0.03), (2, 0.08), (0.6, 0.3)], "#A9655A")
silueta("Lomas medias", 70, 380, -1.5, [(2.2, 0.05), (1, 0.13), (0.3, 0.5)], "#82484A")
silueta("Suelo del mamut", 48, 260, -3.2, [(0.5, 0.06), (0.25, 0.3)], "#653A3C")
silueta("Suelo cercano", 22, 140, -3.4, [(0.35, 0.08), (0.15, 0.4)], "#4A2A2E")
pasto("Pasto delantero", 9, 80, -2.0, "#24151A", densidad=9)

# ---------- animales ----------
dib = os.path.join(PROYECTO, "dibujos", "oficiales")
dibujo("Mamut", os.path.join(dib, "mamut-adulto.png"), 50, -14, -3.6, 15, tinte="#B46F64", tinte_fuerza=0.45)
dibujo("Smilodon", os.path.join(dib, "smilodon-caminando.png"), 18, 2.5, -3.0, 9.5, tinte="#6A3A3A", tinte_fuerza=0.12)

# sombras suaves bajo las patas, para que no parezcan flotar
def sombra(nombre, cx, y, cz, ancho, alto, alfa):
    k = 48
    verts = [(cx, y, cz)] + [(cx + ancho / 2 * math.cos(2 * math.pi * j / k), y, cz + alto / 2 * math.sin(2 * math.pi * j / k)) for j in range(k)]
    caras = [(0, j + 1, (j + 1) % k + 1) for j in range(k)]
    return crear_malla(nombre, verts, caras, material_plano(nombre, "#1A0D10", alfa))

sombra("Sombra smilodon", 2.3, 18.05, -2.95, 8.6, 0.45, 0.45)
sombra("Sombra mamut", -14.3, 50.05, -3.55, 12.5, 0.7, 0.35)

# ---------- polvo flotando ----------
polvo_mat = material_plano("Polvo", "#FFD9A0", 0.55)
for i in range(90):
    y = random.uniform(5, 40)
    r = random.uniform(0.025, 0.07) * (y / 12)
    x0 = random.uniform(-25, 25) * (y / 20 + 0.5)
    z0 = random.uniform(-3, 9)
    k = 10
    verts = [(0, 0, 0)] + [(r * math.cos(2 * math.pi * j / k), 0, r * math.sin(2 * math.pi * j / k)) for j in range(k)]
    caras = [(0, j + 1, (j + 1) % k + 1) for j in range(k)]
    me = bpy.data.meshes.new(f"Polvo{i}")
    me.from_pydata(verts, [], caras)
    ob = bpy.data.objects.new(f"Polvo{i}", me)
    esc.collection.objects.link(ob)
    ob.data.materials.append(polvo_mat)
    ob.location = (x0, y, z0)
    ob.keyframe_insert("location", frame=1)
    ob.location = (x0 + random.uniform(0.8, 2.0), y, z0 + random.uniform(-0.3, 0.6))
    ob.keyframe_insert("location", frame=DURACION)

# ---------- cámara: se desliza de lado y avanza un poco ----------
cam_data = bpy.data.cameras.new("Camara")
cam_data.lens = 35
cam_data.clip_start = 0.1
cam_data.clip_end = 2000
cam = bpy.data.objects.new("Camara", cam_data)
esc.collection.objects.link(cam)
esc.camera = cam
cam.rotation_euler = (math.radians(92), 0, 0)
cam.location = (-4.5, -6, 1.2)
cam.keyframe_insert("location", frame=1)
cam.location = (4.5, -3, 1.2)
cam.keyframe_insert("location", frame=DURACION)
# movimiento suave: arranca y frena despacio
acc = cam.animation_data.action
curvas = getattr(acc, "fcurves", None)
if curvas is None:  # Blender 5: las curvas están dentro de "capas"
    curvas = [c for capa in acc.layers for tira in capa.strips for bolsa in tira.channelbags for c in bolsa.fcurves]
for fc in curvas:
    for kp in fc.keyframe_points:
        kp.interpolation = "BEZIER"
        kp.easing = "AUTO"

# ---------- viñeta: bordes oscuros pegados a la cámara ----------
vin = bpy.data.materials.new("Vineta")
vin.use_nodes = True
n, l = vin.node_tree.nodes, vin.node_tree.links
n.clear()
sal = n.new("ShaderNodeOutputMaterial")
coord = n.new("ShaderNodeTexCoord")
resta = n.new("ShaderNodeVectorMath"); resta.operation = "SUBTRACT"
resta.inputs[1].default_value = (0.5, 0.5, 0)
escala = n.new("ShaderNodeVectorMath"); escala.operation = "MULTIPLY"
escala.inputs[1].default_value = (1.778, 1, 0)
largo = n.new("ShaderNodeVectorMath"); largo.operation = "LENGTH"
rango = n.new("ShaderNodeMapRange")
rango.inputs["From Min"].default_value = 0.55
rango.inputs["From Max"].default_value = 1.1
rango.inputs["To Max"].default_value = 0.75
emi = n.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = hex_a_rgb("#0E0709")
tra = n.new("ShaderNodeBsdfTransparent")
mez = n.new("ShaderNodeMixShader")
l.new(coord.outputs["UV"], resta.inputs[0])
l.new(resta.outputs[0], escala.inputs[0])
l.new(escala.outputs[0], largo.inputs[0])
l.new(largo.outputs["Value"], rango.inputs["Value"])
l.new(rango.outputs["Result"], mez.inputs[0])
l.new(tra.outputs[0], mez.inputs[1])
l.new(emi.outputs[0], mez.inputs[2])
l.new(mez.outputs[0], sal.inputs["Surface"])
ajustar_metodo(vin)
a, b = 0.62, 0.35
vob = crear_malla("Vineta", [(-a, -b, -1), (a, -b, -1), (a, b, -1), (-a, b, -1)], [(0, 1, 2, 3)], vin)
uv = vob.data.uv_layers.new()
for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[i].uv = c
vob.parent = cam

# ---------- guardar el archivo .blend y sacar las imágenes ----------
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SALIDA, "escena-prueba.blend"))
esc.render.image_settings.file_format = "PNG"
if UN_FOTOGRAMA:
    esc.frame_set(UN_FOTOGRAMA)
    esc.render.filepath = os.path.join(SALIDA, f"vista-{UN_FOTOGRAMA:03d}.png")
    bpy.ops.render.render(write_still=True)
else:
    if RANGO:
        esc.frame_start, esc.frame_end = RANGO
    esc.render.filepath = os.path.join(SALIDA, "cuadros", "c")
    bpy.ops.render.render(animation=True)
print("LISTO")
