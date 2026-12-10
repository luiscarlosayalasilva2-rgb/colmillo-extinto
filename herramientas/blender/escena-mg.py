# Escena de MOTION GRAPHICS en Blender: animal vectorial con esqueleto (sin imágenes), estepa fría con bruma.
# (basada en escena-animales.py)
# Escena de prueba con TÍTERES VIVOS en Blender: el dientes de sable camina por la pampa con cabeza, cola
# y patas que se mueven por separado (piezas rígidas, nada se deforma), sin contorno negro (como el canal de
# referencia), y un mamut que camina al fondo. La pampa tiene capas a distinta distancia (efecto 2.5D).
#
# Se ejecuta sin abrir la ventana de Blender:
#   blender -b -P escena-animales.py -- <carpeta-del-proyecto> <carpeta-de-salida> [opciones]
# Opciones (en cualquier orden):
#   gpu        usa la tarjeta de video (Colab); sin esto usa el procesador
#   f=45       solo saca ese cuadro (para revisar); f=1,45,90 varios
#   media      mitad de resolución (pruebas rápidas)
#   seg=6      duración en segundos (por defecto 6)

import bpy, json, math, random, sys, os

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
PROYECTO = args[0] if len(args) > 0 else os.getcwd()
SALIDA = args[1] if len(args) > 1 else os.path.join(PROYECTO, "herramientas", "blender", "salida-animales")
OPC = args[2:]
GPU = "gpu" in OPC
MEDIA = "media" in OPC
CUADROS = next(([int(v) for v in o[2:].split(",")] for o in OPC if o.startswith("f=")), None)
SEG = next((float(o[4:]) for o in OPC if o.startswith("seg=")), 6.0)
os.makedirs(SALIDA, exist_ok=True)

FPS = 30
DURACION = int(SEG * FPS)
random.seed(7)

# ---------- escena vacía ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.frame_start, esc.frame_end = 1, DURACION
esc.render.fps = FPS
esc.render.resolution_x, esc.render.resolution_y = 1920, 1080
esc.render.resolution_percentage = 50 if MEDIA else 100
# Cycles: en esta computadora con el procesador (la Intel HD no arranca Eevee); en Colab con la GPU.
esc.render.engine = "CYCLES"
esc.cycles.samples = 32 if GPU else 8
esc.cycles.use_denoising = False
esc.cycles.use_adaptive_sampling = False
esc.cycles.max_bounces = 0
esc.cycles.transparent_max_bounces = 64
esc.render.use_persistent_data = False  # la malla del animal cambia en cada cuadro
esc.view_settings.view_transform = "Standard"
if GPU:
    pref = bpy.context.preferences.addons["cycles"].preferences
    for tipo in ("OPTIX", "CUDA"):
        try:
            pref.compute_device_type = tipo
            pref.get_devices()
            if any(d.type == tipo for d in pref.devices):
                break
        except TypeError:
            continue
    for d in pref.devices:
        d.use = d.type != "CPU"
    esc.cycles.device = "GPU"
    print("GPU:", pref.compute_device_type, [d.name for d in pref.devices if d.use])
else:
    esc.cycles.device = "CPU"
mundo = bpy.data.worlds.new("Mundo")
mundo.color = (0, 0, 0)
esc.world = mundo


def hex_a_rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


def ajustar_metodo(mat):
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "DITHERED"
    elif hasattr(mat, "blend_method"):
        mat.blend_method = "HASHED"


def material_plano(nombre, color, alfa=1.0):
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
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


def material_imagen(nombre, ruta, tinte=None, tinte_fuerza=0.0, satur=1.0, sombra=None):
    """Material de un dibujo PNG con transparencia, en color plano (sin luces).
    satur: menos de 1 apaga los colores. tinte: color del ambiente que tiñe el dibujo.
    sombra: (z_pies, z_arriba, fuerza, color) oscurece el dibujo hacia las patas, como si la luz viniera de arriba."""
    img = bpy.data.images.load(ruta, check_existing=True)
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
    n.clear()
    sal = n.new("ShaderNodeOutputMaterial")
    tex = n.new("ShaderNodeTexImage")
    tex.image = img
    tex.extension = "CLIP"
    color = tex.outputs["Color"]
    if satur != 1.0:
        hs = n.new("ShaderNodeHueSaturation")
        hs.inputs["Saturation"].default_value = satur
        l.new(color, hs.inputs["Color"])
        color = hs.outputs["Color"]
    if sombra:
        z0, z1, fuerza, col = sombra
        geo = n.new("ShaderNodeNewGeometry")
        sep = n.new("ShaderNodeSeparateXYZ")
        rng = n.new("ShaderNodeMapRange")
        rng.inputs["From Min"].default_value = z0
        rng.inputs["From Max"].default_value = z1
        rng.inputs["To Min"].default_value = fuerza
        rng.inputs["To Max"].default_value = 0.0
        l.new(geo.outputs["Position"], sep.inputs[0])
        l.new(sep.outputs["Z"], rng.inputs["Value"])
        mo = n.new("ShaderNodeMix")
        mo.data_type = "RGBA"
        l.new(rng.outputs["Result"], mo.inputs["Factor"])
        l.new(color, mo.inputs[6])
        mo.inputs[7].default_value = hex_a_rgb(col)
        color = mo.outputs[2]
    if tinte:  # neblina de la distancia / luz del ambiente
        mix = n.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs["Factor"].default_value = tinte_fuerza
        l.new(color, mix.inputs[6])
        mix.inputs[7].default_value = hex_a_rgb(tinte)
        color = mix.outputs[2]
    emi = n.new("ShaderNodeEmission")
    l.new(color, emi.inputs["Color"])
    tra = n.new("ShaderNodeBsdfTransparent")
    mez = n.new("ShaderNodeMixShader")
    l.new(tex.outputs["Alpha"], mez.inputs[0])
    l.new(tra.outputs[0], mez.inputs[1])
    l.new(emi.outputs[0], mez.inputs[2])
    l.new(mez.outputs[0], sal.inputs["Surface"])
    ajustar_metodo(mat)
    return mat, img.size


def crear_malla(nombre, verts, caras, mat, padre=None):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(verts, [], caras)
    ob = bpy.data.objects.new(nombre, me)
    esc.collection.objects.link(ob)
    ob.data.materials.append(mat)
    if padre:
        ob.parent = padre
    return ob


def vacio(nombre, padre=None, loc=(0, 0, 0)):
    ob = bpy.data.objects.new(nombre, None)
    esc.collection.objects.link(ob)
    ob.parent = padre
    ob.location = loc
    ob.rotation_mode = "XYZ"
    return ob


def silueta(nombre, y, ancho, altura_base, ondas, color, puntos=400, fondo=-60):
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
    k = len(verts)
    verts += [(-ancho / 2, y, -60), (ancho / 2, y, -60), (ancho / 2, y, altura_base - 2.9), (-ancho / 2, y, altura_base - 2.9)]
    caras.append((k, k + 1, k + 2, k + 3))
    return crear_malla(nombre, verts, caras, material_plano(nombre, color))


def elipse(nombre, cx, y, cz, ancho, alto, color, alfa, padre=None):
    k = 48
    verts = [(cx, y, cz)] + [(cx + ancho / 2 * math.cos(2 * math.pi * j / k), y, cz + alto / 2 * math.sin(2 * math.pi * j / k)) for j in range(k)]
    caras = [(0, j + 1, (j + 1) % k + 1) for j in range(k)]
    return crear_malla(nombre, verts, caras, material_plano(nombre, color, alfa), padre)


def llaves(ob, f, loc=True, rot=True):
    if loc:
        ob.keyframe_insert("location", frame=f)
    if rot:
        ob.keyframe_insert("rotation_euler", frame=f)


# =====================================================================================
# TÍTERE DE PIEZAS
# Cada pieza es un plano con su PNG; gira alrededor de su articulación (pivote).
# Capas (más cerca de la cámara = y más chica): patas lejanas, cola, cuerpo, cabeza, patas cercanas.
# =====================================================================================
DESFASE = {"trasera-cerca": 0.0, "delantera-cerca": 0.25, "trasera-lejos": 0.5, "delantera-lejos": 0.75}


def angulo_pata(c, pie, piv, fase, desfase):
    """Mismo cálculo que el títere de Revideo: el pie apoyado no patina; en el aire vuelve y se levanta."""
    L = math.hypot(pie[0] - piv[0], pie[1] - piv[1])
    A = math.asin(min(0.9, c["zancada"] / 2 / L))
    u = (fase + desfase) % 1
    if u < c["apoyo"]:
        s = u / c["apoyo"]
        return -math.asin(math.sin(A) * (1 - 2 * s)), 0.0
    s = (u - c["apoyo"]) / (1 - c["apoyo"])
    e = 0.5 - 0.5 * math.cos(math.pi * s)
    return -math.asin(math.sin(A) * (-1 + 2 * e)), c["levanta"] * math.sin(math.pi * s)


BORDE_PX = 4  # grosor de la línea oscura (en píxeles del dibujo); las imágenes *-borde.png las hace herramientas/bordes.py


def titere(nombre, carpeta, info, cfg, ancho, x0, y, z_pies, tinte=None, tinte_fuerza=0.0, satur=1.0,
           sombra=0.0, borde=True):
    """Arma el títere. info = piezas.json; cfg = zancada, apoyo, levanta, bob, ciclo, pies, atras, suelo."""
    W, H = info["ancho"], info["alto"]
    k = ancho / W                       # unidades de Blender por píxel del dibujo
    suelo = cfg.get("suelo", H - 15)

    def P(u, v):                        # píxel del dibujo -> posición local (origen: centro, a la altura de los pies)
        return ((u - W / 2) * k, (suelo - v) * k)

    raiz = vacio(nombre, loc=(x0, y, z_pies))
    cuerpo = vacio(nombre + "-cuerpo", raiz)
    # "borde" va detrás de todo: la línea oscura solo asoma por el contorno de afuera
    capas = {"borde": 0.07, "lejos": 0.04, "cola": 0.02, "cuerpo": 0.0, "cabeza": -0.02, "cerca": -0.04}
    oscuro = (z_pies, z_pies + suelo * k * 0.75, sombra, "#10181D") if sombra else None

    def plano(id_, padre, piv_px, capa, es_borde=False):
        if es_borde:
            mat, _ = material_imagen(f"{nombre}-{id_}-borde", os.path.join(carpeta, id_ + "-borde.png"))
            m = BORDE_PX
        else:
            mat, _ = material_imagen(f"{nombre}-{id_}", os.path.join(carpeta, id_ + ".png"), tinte, tinte_fuerza, satur, oscuro)
            m = 0
        if id_ == "cuerpo":
            x0p, y0p, x1p, y1p = 0, 0, W, H
        else:
            x0p, y0p, x1p, y1p = next(p["caja"] for p in info["piezas"] if p["id"] == id_)
        x0p, y0p, x1p, y1p = x0p - m, y0p - m, x1p + m, y1p + m
        px, pz = P(*piv_px)
        esq = [P(x0p, y1p), P(x1p, y1p), P(x1p, y0p), P(x0p, y0p)]
        verts = [(ex - px, capas["borde" if es_borde else capa], ez - pz) for ex, ez in esq]
        ob = crear_malla(f"{nombre}-{id_}-{'borde' if es_borde else 'plano'}", verts, [(0, 1, 2, 3)], mat, padre)
        uv = ob.data.uv_layers.new()
        for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            uv.data[i].uv = c
        return ob

    tiene_borde = borde and os.path.exists(os.path.join(carpeta, "cuerpo-borde.png"))
    piezas = {}
    centro_cuerpo = (W / 2, suelo)
    plano("cuerpo", cuerpo, centro_cuerpo, "cuerpo")
    if tiene_borde:
        plano("cuerpo", cuerpo, centro_cuerpo, "cuerpo", True)
    for p in info["piezas"]:
        piv = p["pivote"]
        art = vacio(f"{nombre}-{p['id']}", cuerpo, (P(*piv)[0], 0, P(*piv)[1]))
        capa = "cabeza" if p["id"] == "cabeza" else "cola" if p["id"] == "cola" else \
            ("lejos" if p["id"] in cfg["atras"] else "cerca")
        plano(p["id"], art, piv, capa)
        if tiene_borde:
            plano(p["id"], art, piv, capa, True)
        piezas[p["id"]] = (art, piv)

    # sombra suave bajo el animal
    elipse(nombre + "-sombra", 0, 0.06, 0.02, ancho * 0.62, ancho * 0.05, "#1A0D10", 0.35, raiz)

    avance = cfg["zancada"] / cfg["apoyo"] * k        # lo que avanza el animal por cada paso completo
    for f in range(1, DURACION + 1):
        t = f / FPS
        fase = t / cfg["ciclo"]
        raiz.location.x = x0 + avance * fase
        llaves(raiz, f, rot=False)
        # el cuerpo sube y baja con los pasos y se inclina apenas
        cuerpo.location.z = cfg["bob"] * k * math.sin(2 * math.pi * 2 * fase)
        cuerpo.rotation_euler.y = math.radians(0.5) * math.sin(2 * math.pi * fase + 0.8)
        llaves(cuerpo, f)
        for id_, (art, piv) in piezas.items():
            if id_ in DESFASE:
                rot, alza = angulo_pata(cfg, cfg["pies"].get(id_) or next(p["pie"] for p in info["piezas"] if p["id"] == id_),
                                        piv, fase, DESFASE[id_])
                art.rotation_euler.y = rot
                art.location.z = P(*piv)[1] + alza * k
            elif id_ == "cabeza":
                # la cabeza acompaña los pasos y además mira un poco arriba y abajo, despacio
                art.rotation_euler.y = math.radians(1.6) * math.sin(2 * math.pi * 2 * fase + 2.2) \
                    + math.radians(3.0) * math.sin(2 * math.pi * t * 0.22)
            elif id_ == "cola":
                # la cola se balancea con un poco de retraso respecto a los pasos
                art.rotation_euler.y = math.radians(9) * math.sin(2 * math.pi * fase + 1.3) \
                    + math.radians(4) * math.sin(2 * math.pi * t * 0.6)
            llaves(art, f)
    return raiz, avance * DURACION / FPS / cfg["ciclo"]


# =====================================================================================
# ESTILO DEL CANAL DE REFERENCIA: colores fríos y apagados, neblina entre capas, rayos de luz suaves,
# animales teñidos del ambiente y con una línea oscura fina. (Estepa de la Edad de Hielo con bruma.)
# =====================================================================================
NIEBLA = "#8FA3A6"        # color del aire a lo lejos
AMBIENTE = "#4E6670"      # color que tiñe a los animales

# ---------- cielo con degradado (pálido abajo, gris azulado arriba) ----------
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
el[0].position, el[0].color = 0.43, hex_a_rgb("#B9C6C3")   # horizonte con bruma clara
el[1].position, el[1].color = 0.62, hex_a_rgb("#1E2B34")   # arriba, gris azulado oscuro
e = el.new(0.49); e.color = hex_a_rgb("#8EA2A6")
e = el.new(0.55); e.color = hex_a_rgb("#4A606B")
crear_malla("Cielo", [(-700, 400, -300), (700, 400, -300), (700, 400, 400), (-700, 400, 400)], [(0, 1, 2, 3)], cielo_mat)


def circulo(nombre, cx, y, cz, radio, color, alfa=1.0, lados=64):
    verts = [(cx, y, cz)] + [(cx + radio * math.cos(2 * math.pi * i / lados), y, cz + radio * math.sin(2 * math.pi * i / lados)) for i in range(lados)]
    caras = [(0, i + 1, (i + 1) % lados + 1) for i in range(lados)]
    return crear_malla(nombre, verts, caras, material_plano(nombre, color, alfa))


# sol escondido detrás de las nubes: solo un brillo difuso
# (sin disco de sol: la luz viene de la bruma clara del horizonte)


def rayo(nombre, x, y, ancho, inclin, alfa):
    """Rayo de luz suave: una franja inclinada que se desvanece hacia abajo."""
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
    n.clear()
    sal = n.new("ShaderNodeOutputMaterial")
    coord = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    rng = n.new("ShaderNodeMapRange")
    rng.inputs["To Min"].default_value = 0.0
    rng.inputs["To Max"].default_value = alfa
    emi = n.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = hex_a_rgb("#E6EBE2")
    tra = n.new("ShaderNodeBsdfTransparent")
    mez = n.new("ShaderNodeMixShader")
    l.new(coord.outputs["UV"], sep.inputs[0])
    l.new(sep.outputs["Y"], rng.inputs["Value"])
    pi = n.new("ShaderNodeMath"); pi.operation = "MULTIPLY"; pi.inputs[1].default_value = math.pi
    sen = n.new("ShaderNodeMath"); sen.operation = "SINE"
    pot = n.new("ShaderNodeMath"); pot.operation = "POWER"; pot.inputs[1].default_value = 2.0
    mul = n.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    l.new(sep.outputs["X"], pi.inputs[0]); l.new(pi.outputs[0], sen.inputs[0]); l.new(sen.outputs[0], pot.inputs[0])
    l.new(pot.outputs[0], mul.inputs[0]); l.new(rng.outputs["Result"], mul.inputs[1])
    l.new(mul.outputs[0], mez.inputs[0])
    l.new(tra.outputs[0], mez.inputs[1])
    l.new(emi.outputs[0], mez.inputs[2])
    l.new(mez.outputs[0], sal.inputs["Surface"])
    ajustar_metodo(mat)
    z0, z1 = -4, 140
    ob = crear_malla(nombre, [(x, y, z0), (x + ancho, y, z0), (x + ancho + inclin, y, z1), (x + inclin, y, z1)], [(0, 1, 2, 3)], mat)
    uv = ob.data.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    return ob


def niebla(nombre, y, alto, alfa):
    """Franja de bruma pegada al suelo, entre una capa de terreno y la siguiente."""
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    n, l = mat.node_tree.nodes, mat.node_tree.links
    n.clear()
    sal = n.new("ShaderNodeOutputMaterial")
    coord = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    rng = n.new("ShaderNodeMapRange")
    rng.inputs["To Min"].default_value = alfa
    rng.inputs["To Max"].default_value = 0.0
    emi = n.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = hex_a_rgb(NIEBLA)
    tra = n.new("ShaderNodeBsdfTransparent")
    mez = n.new("ShaderNodeMixShader")
    l.new(coord.outputs["UV"], sep.inputs[0])
    l.new(sep.outputs["Y"], rng.inputs["Value"])
    l.new(rng.outputs["Result"], mez.inputs[0])
    l.new(tra.outputs[0], mez.inputs[1])
    l.new(emi.outputs[0], mez.inputs[2])
    l.new(mez.outputs[0], sal.inputs["Surface"])
    ajustar_metodo(mat)
    ancho = y * 6
    ob = crear_malla(nombre, [(-ancho, y, -8), (ancho, y, -8), (ancho, y, alto), (-ancho, y, alto)], [(0, 1, 2, 3)], mat)
    uv = ob.data.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    return ob


# ---------- capas de terreno, de lejos (más claras, se pierden en la bruma) a cerca (más oscuras) ----------
silueta("Cordillera", 250, 1200, 10, [(14, 0.018), (6, 0.05), (2, 0.15)], "#8D9FA1")
niebla("Bruma 1", 200, 30, 0.55)
silueta("Lomas lejanas", 140, 700, 2, [(4, 0.03), (2, 0.08), (0.6, 0.3)], "#6E8589")
niebla("Bruma 2", 110, 12, 0.5)
silueta("Lomas medias", 70, 380, -1.5, [(2.2, 0.05), (1, 0.13), (0.3, 0.5)], "#556C72")
niebla("Bruma 3", 60, 6, 0.45)
silueta("Suelo del mamut", 48, 260, -3.2, [(0.5, 0.06), (0.25, 0.3)], "#43585F")
niebla("Bruma 4", 35, 2.5, 0.35)
silueta("Suelo cercano", 22, 140, -3.4, [(0.35, 0.08), (0.15, 0.4)], "#33454C")
pasto("Pasto delantero", 9, 80, -3.3, "#172228", densidad=9)
for i, (x, w, a) in enumerate([(-70, 10, 0.10), (-45, 6, 0.07), (-28, 14, 0.09), (-5, 8, 0.06), (15, 12, 0.08), (42, 7, 0.05)]):
    rayo(f"Rayo{i}", x, 150 - i * 6, w, 12, a)

# ---------- el animal en motion graphics (formas vectoriales + esqueleto) ----------
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from titere_vector import TitereVector  # noqa: E402

datos_s = json.load(open(os.path.join(PROYECTO, "dibujos", "vectores", "smilodon-entero.json"), encoding="utf-8"))
datos_s["suelo"] = 592
HUESOS = {
    "lomo-cadera": ([200, 240], [480, 200]), "lomo-medio": ([480, 200], [740, 215]), "lomo-hombro": ([740, 215], [860, 190]),
    "cuello": ([860, 190], [930, 160]), "cabeza": ([930, 160], [1085, 190]),
    "cola-1": ([120, 240], [70, 240]), "cola-2": ([70, 240], [20, 248]),
    "cerca-trasera-muslo": ([180, 300], [150, 425]), "cerca-trasera-canilla": ([150, 425], [75, 500]), "cerca-trasera-pie": ([75, 500], [55, 585]),
    "cerca-delantera-muslo": ([590, 330], [585, 440]), "cerca-delantera-canilla": ([585, 440], [600, 530]), "cerca-delantera-pie": ([600, 530], [625, 585]),
    "lejos-trasera-muslo": ([330, 345], [350, 440]), "lejos-trasera-canilla": ([350, 440], [340, 515]), "lejos-trasera-pie": ([340, 515], [390, 580]),
    "lejos-delantera-muslo": ([800, 300], [815, 420]), "lejos-delantera-canilla": ([815, 420], [865, 505]), "lejos-delantera-pie": ([865, 505], [880, 575]),
}
MARCHA = {"zancada": 100, "apoyo": 0.62, "levanta": 22}
PATAS = [dict(MARCHA, huesos=[f"{lado}-{p}-muslo", f"{lado}-{p}-canilla", f"{lado}-{p}-pie"], desfase=d,
              doblez=(-1 if p == "trasera" else 1), ancla=("lomo-cadera" if p == "trasera" else "lomo-hombro"))
         for lado, p, d in [("cerca", "trasera", 0.0), ("cerca", "delantera", 0.25), ("lejos", "trasera", 0.5), ("lejos", "delantera", 0.75)]]
CICLO = 1.1                     # segundos por paso completo
X0 = -4.0
# teñido del aire frío y más oscuro hacia las patas: así se integra al ambiente en vez de verse "pegado"
gato = TitereVector("Smilodon", datos_s, HUESOS, PATAS, 9.5, (X0, 18, -3.0), tinte=AMBIENTE, tinte_k=0.38,
                    oscurecer=0.45, color_oscuro="#1B262C")

# Manada de mamuts al fondo, caminando entre la bruma (también vectoriales con esqueleto, sin borde: están lejos)
datos_m = json.load(open(os.path.join(PROYECTO, "dibujos", "vectores", "mamut-entero.json"), encoding="utf-8"))
datos_m["suelo"] = 636
HUESOS_M = {
    "lomo-cadera": ([150, 180], [380, 120]), "lomo-medio": ([380, 120], [560, 90]), "lomo-hombro": ([560, 90], [640, 120]),
    "cuello": ([640, 120], [700, 140]), "cabeza": ([700, 140], [760, 300]),
    "cola-1": ([40, 260], [22, 350]), "cola-2": ([22, 350], [15, 440]),
    "cerca-trasera-muslo": ([90, 330], [82, 470]), "cerca-trasera-canilla": ([82, 470], [76, 560]), "cerca-trasera-pie": ([76, 560], [70, 630]),
    "cerca-delantera-muslo": ([460, 330], [458, 470]), "cerca-delantera-canilla": ([458, 470], [463, 560]), "cerca-delantera-pie": ([463, 560], [466, 630]),
    "lejos-trasera-muslo": ([210, 330], [206, 470]), "lejos-trasera-canilla": ([206, 470], [214, 560]), "lejos-trasera-pie": ([214, 560], [225, 625]),
    "lejos-delantera-muslo": ([590, 320], [586, 470]), "lejos-delantera-canilla": ([586, 470], [618, 560]), "lejos-delantera-pie": ([618, 560], [634, 620]),
}
MARCHA_M = {"zancada": 70, "apoyo": 0.65, "levanta": 14}
PATAS_M = [dict(MARCHA_M, huesos=[f"{lado}-{p}-muslo", f"{lado}-{p}-canilla", f"{lado}-{p}-pie"], desfase=d,
                doblez=(-1 if p == "trasera" else 1), ancla=("lomo-cadera" if p == "trasera" else "lomo-hombro"))
           for lado, p, d in [("cerca", "trasera", 0.0), ("cerca", "delantera", 0.25), ("lejos", "trasera", 0.5), ("lejos", "delantera", 0.75)]]
manada = []
for i, (x, y, z, ancho, niebla_f, ciclo, fase0) in enumerate([(-30, 55, -3.4, 15, 0.55, 1.7, 0.0), (-55, 80, -2.8, 15, 0.66, 1.85, 0.37),
                                                             (-12, 105, -2.1, 14, 0.74, 1.6, 0.71)]):
    m = TitereVector(f"Mamut{i}", datos_m, HUESOS_M, PATAS_M, ancho, (x, y, z), tinte=NIEBLA, tinte_k=niebla_f,
                     densidad=22, borde=False)
    manada.append((m, ciclo, fase0, MARCHA_M["zancada"] / MARCHA_M["apoyo"] * m.k))
AVANCE = MARCHA["zancada"] / MARCHA["apoyo"] * gato.k      # lo que avanza por paso (los pies no patinan)
recorrido_s = AVANCE * SEG / CICLO


def mover_animal(escena, *_):
    t = escena.frame_current / FPS
    gato.aplicar(t / CICLO, t, 1.0, AVANCE * t / CICLO)
    for m, ciclo, fase0, av in manada:
        m.aplicar(t / ciclo + fase0, t + fase0 * 3, 1.0, av * t / ciclo)


bpy.app.handlers.frame_change_pre.clear()
bpy.app.handlers.frame_change_pre.append(mover_animal)
mover_animal(esc)

# (el contorno oscuro lo hace el títere con siluetas un poco más gordas detrás: no hace falta Freestyle)

# ---------- partículas en el aire (como el polvo bajo el agua de ellos) ----------
polvo_mat = material_plano("Polvo", "#DCE3DE", 0.45)
for i in range(140):
    y = random.uniform(5, 40)
    r = random.uniform(0.02, 0.06) * (y / 12)
    x0 = random.uniform(-25, 25) * (y / 20 + 0.5)
    z0 = random.uniform(-3, 9)
    kk = 10
    verts = [(0, 0, 0)] + [(r * math.cos(2 * math.pi * j / kk), 0, r * math.sin(2 * math.pi * j / kk)) for j in range(kk)]
    caras = [(0, j + 1, (j + 1) % kk + 1) for j in range(kk)]
    ob = crear_malla(f"Polvo{i}", verts, caras, polvo_mat)
    ob.location = (x0, y, z0)
    ob.keyframe_insert("location", frame=1)
    ob.location = (x0 + random.uniform(0.5, 1.5) * SEG / 5, y, z0 - random.uniform(0.2, 0.8) * SEG / 5)
    ob.keyframe_insert("location", frame=DURACION)

# ---------- cámara: sigue al dientes de sable con un pequeño retraso ----------
cam_data = bpy.data.cameras.new("Camara")
cam_data.lens = 35
cam_data.dof.use_dof = True            # lo lejano un poco borroso, como en cine
cam_data.dof.focus_distance = 31
cam_data.dof.aperture_fstop = 5.6
cam_data.clip_start = 0.1
cam_data.clip_end = 2000
cam = bpy.data.objects.new("Camara", cam_data)
esc.collection.objects.link(cam)
esc.camera = cam
cam.rotation_euler = (math.radians(92), 0, 0)
for f in range(1, DURACION + 1):
    t = f / FPS
    x_gato = -4.0 + recorrido_s * (t / SEG)
    cam.location = (x_gato + 1.8 - 0.5 * math.sin(t * 0.7), -15 + 4.0 * (t / SEG), 1.6 + 0.12 * math.sin(t * 0.9))
    cam.keyframe_insert("location", frame=f)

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
rango.inputs["To Max"].default_value = 0.85
emi = n.new("ShaderNodeEmission"); emi.inputs["Color"].default_value = hex_a_rgb("#0A1014")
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

# ---------- guardar y sacar las imágenes ----------
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SALIDA, "escena-mg.blend"))
esc.render.image_settings.file_format = "PNG"
if CUADROS:
    for c in CUADROS:
        esc.frame_set(c)
        esc.render.filepath = os.path.join(SALIDA, f"vista-{c:03d}.png")
        bpy.ops.render.render(write_still=True)
else:
    esc.render.filepath = os.path.join(SALIDA, "cuadros", "c")
    bpy.ops.render.render(animation=True)
print("LISTO")
