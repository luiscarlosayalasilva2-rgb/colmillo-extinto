"""Animal en MOTION GRAPHICS dentro de Blender: formas vectoriales (sin imágenes) que un esqueleto dobla SUAVE.

- La silueta entera (cuerpo + cabeza + cola + patas cercanas) es UNA sola malla: las rodillas, el lomo, el cuello y
  la cola se doblan sin cortes. Las patas lejanas son mallas aparte, detrás. Los parches de tono van encima.
- Cada cuadro se calcula la pose (paso de felino con pies que no patinan, rodillas por cinemática inversa,
  lomo que sube y baja, cabeza que acompaña con retraso, cola que ondula, respiración) y se mueven los vértices
  con "piel lineal" (cada vértice sigue a los huesos más cercanos, mezclados con pesos).
- El contorno oscuro lo dibuja Freestyle solo en el borde de la silueta y de las patas lejanas.
"""
import json
import math

import bpy
import numpy as np
from mathutils import geometry, Vector


def hex_lineal(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c) + (1.0,)


def mezclar(a, b, k):
    a, b = a.lstrip('#'), b.lstrip('#')
    ca = [int(a[i:i + 2], 16) for i in (0, 2, 4)]
    cb = [int(b[i:i + 2], 16) for i in (0, 2, 4)]
    return '#%02X%02X%02X' % tuple(int(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))


def material_color(nombre, color, oscurecer=None):
    """Color plano. oscurecer = (z_pies, z_lomo, fuerza, color): más oscuro hacia las patas (luz desde arriba)."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    sal = n.new('ShaderNodeOutputMaterial')
    emi = n.new('ShaderNodeEmission')
    if oscurecer:
        z0, z1, fuerza, col = oscurecer
        geo = n.new('ShaderNodeNewGeometry')
        sep = n.new('ShaderNodeSeparateXYZ')
        rng = n.new('ShaderNodeMapRange')
        rng.inputs['From Min'].default_value = z0
        rng.inputs['From Max'].default_value = z1
        rng.inputs['To Min'].default_value = fuerza
        rng.inputs['To Max'].default_value = 0.0
        mix = n.new('ShaderNodeMix')
        mix.data_type = 'RGBA'
        l.new(geo.outputs['Position'], sep.inputs[0])
        l.new(sep.outputs['Z'], rng.inputs['Value'])
        l.new(rng.outputs['Result'], mix.inputs['Factor'])
        mix.inputs[6].default_value = hex_lineal(color)
        mix.inputs[7].default_value = hex_lineal(col)
        l.new(mix.outputs[2], emi.inputs['Color'])
    else:
        emi.inputs['Color'].default_value = hex_lineal(color)
    l.new(emi.outputs[0], sal.inputs['Surface'])
    return m


def malla_plana(nombre, contorno, coleccion, mat, densidad=16):
    """Malla rellena de un contorno, con puntos por dentro (para que se doble suave)."""
    P = [Vector((x, y)) for x, y in contorno]
    xs, ys = [p.x for p in P], [p.y for p in P]
    interior = []
    for gx in np.arange(min(xs), max(xs), densidad):
        for gy in np.arange(min(ys), max(ys), densidad):
            interior.append(Vector((float(gx) + (gy % 2) * densidad / 2, float(gy))))
    verts = P + interior
    aristas = [(i, (i + 1) % len(P)) for i in range(len(P))]
    out = geometry.delaunay_2d_cdt(verts, aristas, [list(range(len(P)))], 1, 1e-4)
    vs, _, caras = out[0], out[1], out[2]
    me = bpy.data.meshes.new(nombre)
    me.from_pydata([(v.x, 0.0, v.y) for v in vs], [], [list(f) for f in caras])
    ob = bpy.data.objects.new(nombre, me)
    coleccion.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def engordar(contorno, r):
    """El mismo contorno corrido r píxeles hacia afuera (para la línea oscura de alrededor)."""
    P = np.array(contorno, float)
    n = len(P)
    area = 0.5 * np.sum(P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1])
    t = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    t /= np.maximum(1e-6, np.hypot(*t.T))[:, None]
    normal = np.stack([t[:, 1], -t[:, 0]], 1)

    def area_de(Q):
        return abs(0.5 * np.sum(Q[:, 0] * np.roll(Q[:, 1], -1) - np.roll(Q[:, 0], -1) * Q[:, 1]))
    a, b = P + normal * r, P - normal * r          # se queda con el que agranda la forma (hacia afuera)
    return (a if area_de(a) > area_de(b) else b).tolist()


class TitereVector:
    """datos = JSON de vectorizar_entero.py; huesos = dict nombre -> (a, b) en píxeles del dibujo."""

    def __init__(self, nombre, datos, huesos, patas, ancho, pos, tinte=None, tinte_k=0.0, densidad=16, borde=True,
                 grosor=4.0, color_borde="#141C22", oscurecer=0.0, color_oscuro="#1B262C"):
        self.W, self.H = datos['ancho'], datos['alto']
        self.k = ancho / self.W
        self.suelo = datos.get('suelo', self.H - 10)
        self.pos = pos                     # (x, y, z de los pies) en Blender
        self.huesos = {n: (np.array(a, float), np.array(b, float)) for n, (a, b) in huesos.items()}
        self.patas = patas
        col = (lambda c: mezclar(c, tinte, tinte_k)) if tinte else (lambda c: c)
        alto = self.suelo * self.k
        osc = (pos[2], pos[2] + alto * 0.8, oscurecer, color_oscuro) if oscurecer else None
        self.col_linea = bpy.data.collections.new(nombre + '-con-borde')
        self.col_resto = bpy.data.collections.new(nombre + '-sin-borde')
        bpy.context.scene.collection.children.link(self.col_linea)
        bpy.context.scene.collection.children.link(self.col_resto)
        self.objs = []   # (objeto, pesos, posiciones de reposo, profundidad)

        def agregar(ob, nombres_huesos, prof):
            me = ob.data
            rest = np.array([(v.co.x, v.co.z) for v in me.vertices])
            self.objs.append((ob, self.pesos(rest, nombres_huesos), rest, prof))

        todos_cerca = [n for n in self.huesos if not n.startswith('lejos')]
        if borde:   # línea oscura: siluetas un poco más gordas, detrás de todo (solo asoma por el borde de afuera)
            mat_b = material_color(nombre + '-borde', color_borde)
            for L in datos['lejos']:
                ob = malla_plana(f'{nombre}-{L["id"]}-borde', engordar(L['puntos'], grosor), self.col_resto, mat_b, densidad)
                agregar(ob, [n for n in self.huesos if n.startswith('lejos-' + L['id'].split('-')[0])] + ['lomo-cadera', 'lomo-medio', 'lomo-hombro'], 0.025)
            ob = malla_plana(f'{nombre}-silueta-borde', engordar(datos['silueta'], grosor), self.col_resto, mat_b, densidad)
            agregar(ob, todos_cerca, 0.03)
        for i, L in enumerate(datos['lejos']):
            ob = malla_plana(f'{nombre}-{L["id"]}', L['puntos'], self.col_linea if borde else self.col_resto,
                             material_color(f'{nombre}-{L["id"]}', col(L['color']), osc), densidad)
            agregar(ob, [n for n in self.huesos if n.startswith('lejos-' + L['id'].split('-')[0])] + ['lomo-cadera', 'lomo-medio', 'lomo-hombro'], 0.015)
        ob = malla_plana(f'{nombre}-silueta', datos['silueta'], self.col_linea if borde else self.col_resto,
                         material_color(f'{nombre}-base', col(datos['colores']['base']), osc), densidad)
        agregar(ob, todos_cerca, 0.0)
        for j, m in enumerate(sorted(datos['manchas'], key=lambda m: {'sombra': 0, 'claro': 1, 'oscuro': 2}[m['tono']])):
            ob = malla_plana(f'{nombre}-mancha{j}', m['puntos'], self.col_resto,
                             material_color(f'{nombre}-m{j}', col(m['color']), osc), max(8, densidad // 2))
            agregar(ob, todos_cerca, -0.01 - 0.002 * j)

    def pesos(self, pts, nombres):
        """Peso de cada hueso sobre cada vértice: más cerca = más peso (se quedan los 3 más cercanos)."""
        D = []
        for n in nombres:
            a, b = self.huesos[n]
            ab = b - a
            t = np.clip(((pts - a) @ ab) / max(1e-6, ab @ ab), 0, 1)
            cerca = a + t[:, None] * ab
            D.append(np.hypot(*(pts - cerca).T))
        D = np.stack(D, 1)
        w = 1.0 / (D + 6.0) ** 4
        orden = np.argsort(-w, 1)
        mascara = np.zeros_like(w, bool)
        np.put_along_axis(mascara, orden[:, :3], True, 1)
        w = np.where(mascara, w, 0)
        w /= w.sum(1, keepdims=True)
        return nombres, w

    # ------------------------------------------------------------------ pose
    @staticmethod
    def _ik(a, objetivo, l1, l2, doblez):
        d = objetivo - a
        dist = min(np.hypot(*d), l1 + l2 - 0.5)
        cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)
        ang = math.acos(max(-1, min(1, cosA))) * doblez
        u = d / max(1e-6, np.hypot(*d))
        c, s = math.cos(ang), math.sin(ang)
        return a + l1 * np.array([u[0] * c - u[1] * s, u[0] * s + u[1] * c])

    def transformaciones(self, fase, t, andar):
        """Para cada hueso: (punto de reposo a0, ángulo de reposo, punto nuevo a1, ángulo nuevo)."""
        H = self.huesos
        f = 2 * math.pi * fase
        hombro_dy = andar * 7 * math.sin(2 * f + 0.9) + 1.5 * math.sin(t * 2.2)
        cadera_dy = andar * 7 * math.sin(2 * f + 0.9 + math.pi * 0.5)
        nuevo = {}

        def ang(v):
            return math.atan2(v[1], v[0])

        # lomo: tres huesos cuyas puntas suben y bajan alternadas (el peso pasa de un lado al otro)
        cad = H['lomo-cadera'][0] + [0, -cadera_dy]
        med = H['lomo-medio'][0] + [0, -(cadera_dy + hombro_dy) / 2 - 1.2 * math.sin(t * 2.2)]
        hom = H['lomo-hombro'][0] + [0, -hombro_dy]
        fin_hombro = H['lomo-hombro'][1] + [0, -hombro_dy]
        for n, a1, b1 in [('lomo-cadera', cad, med), ('lomo-medio', med, hom), ('lomo-hombro', hom, fin_hombro)]:
            nuevo[n] = (a1, ang(b1 - a1))
        # cuello y cabeza: acompañan con retraso y miran despacio
        cuello_a = fin_hombro + (H['cuello'][0] - H['lomo-hombro'][1])
        giro_c = math.radians(andar * 1.5 * math.sin(2 * f - 0.4) + 2.0 * math.sin(t * 0.6))
        r0 = ang(H['cuello'][1] - H['cuello'][0])
        nuevo['cuello'] = (cuello_a, r0 + giro_c)
        largo_c = np.hypot(*(H['cuello'][1] - H['cuello'][0]))
        cab_a = cuello_a + largo_c * np.array([math.cos(r0 + giro_c), math.sin(r0 + giro_c)])
        giro_h = math.radians(andar * 2.5 * math.sin(2 * f - 1.0) + 2.5 * math.sin(t * 0.6 - 0.8))
        nuevo['cabeza'] = (cab_a, ang(H['cabeza'][1] - H['cabeza'][0]) + giro_c + giro_h)
        # cola: ondula con retraso
        base = cad + (H['cola-1'][0] - H['lomo-cadera'][0])
        a = base
        acum = 0.0
        for i, n in enumerate(['cola-1', 'cola-2']):
            r0n = ang(H[n][1] - H[n][0])
            acum += math.radians(10 * math.sin(f + 1.2 - i * 0.7) + 5 * math.sin(t * 1.3 - i * 0.5))
            nuevo[n] = (a, r0n + acum)
            ln = np.hypot(*(H[n][1] - H[n][0]))
            a = a + ln * np.array([math.cos(r0n + acum), math.sin(r0n + acum)])
        # patas: pie en el suelo que va hacia atrás (apoyo) y vuelve en arco (aire); rodilla por cinemática inversa
        for P in self.patas:
            u = ((fase * andar + P['desfase']) % 1 + 1) % 1
            z, ap, lev = P['zancada'], P['apoyo'], P['levanta']
            if not andar:
                dx, dy = 0.0, 0.0
            elif u < ap:
                dx, dy = z * (0.5 - u / ap), 0.0
            else:
                s = (u - ap) / (1 - ap)
                e = 0.5 - 0.5 * math.cos(math.pi * s)
                dx, dy = -z / 2 + z * e, -lev * math.sin(math.pi * s)
            nombres = P['huesos']                    # [muslo, canilla, pie]
            m0, c0, p0 = (H[n] for n in nombres)
            punta = p0[1] + [dx, dy]
            incl = (u / ap - 0.5) * 0.35 if (andar and u < ap) else (-0.25 if andar else 0.0)
            v_pie = p0[0] - p0[1]
            cs, sn = math.cos(incl), math.sin(incl)
            tobillo = punta + np.array([v_pie[0] * cs - v_pie[1] * sn, v_pie[0] * sn + v_pie[1] * cs])
            raiz_rest = m0[0]
            ancla = nuevo[P['ancla']]
            # la raíz de la pata sigue al hueso del lomo del que cuelga
            a_ref, r_ref = ancla
            a0, b0 = H[P['ancla']]
            r_ref0 = ang(b0 - a0)
            rel = raiz_rest - a0
            dr = r_ref - r_ref0
            raiz = a_ref + np.array([rel[0] * math.cos(dr) - rel[1] * math.sin(dr), rel[0] * math.sin(dr) + rel[1] * math.cos(dr)])
            l1, l2 = np.hypot(*(m0[1] - m0[0])), np.hypot(*(c0[1] - c0[0]))
            rod = self._ik(raiz, tobillo, l1, l2, P['doblez'])
            nuevo[nombres[0]] = (raiz, ang(rod - raiz))
            nuevo[nombres[1]] = (rod, ang(tobillo - rod))
            nuevo[nombres[2]] = (tobillo, ang(punta - tobillo))
        return {n: (H[n][0], ang(H[n][1] - H[n][0]), *nuevo[n]) for n in H}

    def aplicar(self, fase, t, andar, avance_x):
        T = self.transformaciones(fase, t, andar)
        k = self.k
        for ob, (nombres, w), rest, prof in self.objs:
            px = rest                      # posiciones de reposo, en píxeles del dibujo
            nuevo = np.zeros_like(px)
            for j, n in enumerate(nombres):
                a0, r0, a1, r1 = T[n]
                d = r1 - r0
                c, s = math.cos(d), math.sin(d)
                q = px - a0
                nuevo += w[:, j:j + 1] * (a1 + np.stack([q[:, 0] * c - q[:, 1] * s, q[:, 0] * s + q[:, 1] * c], 1))
            x = (nuevo[:, 0] - self.W / 2) * k + self.pos[0] + avance_x
            z = (self.suelo - nuevo[:, 1]) * k + self.pos[2]
            y = np.full(len(x), self.pos[1] + prof)
            co = np.stack([x, y, z], 1).astype(np.float32).ravel()
            ob.data.vertices.foreach_set('co', co)
            ob.data.update()
