"""Materiales textiles para Cycles."""

import bpy


def _nt(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    return m, nt, out


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)


def mth(nt, op, a, b=None, c=None):
    n = nt.nodes.new('ShaderNodeMath')
    n.operation = op
    for i, v in enumerate((a, b, c)):
        if v is None:
            continue
        if isinstance(v, (int, float)):
            n.inputs[i].default_value = v
        else:
            nt.links.new(v, n.inputs[i])
    return n.outputs[0]


def facing(nt):
    g = nt.nodes.new('ShaderNodeNewGeometry')
    d = nt.nodes.new('ShaderNodeVectorMath')
    d.operation = 'DOT_PRODUCT'
    nt.links.new(g.outputs['Normal'], d.inputs[0])
    nt.links.new(g.outputs['Incoming'], d.inputs[1])
    return mth(nt, 'MAXIMUM', mth(nt, 'ABSOLUTE', d.outputs['Value']), 0.06)


def glitter(nt, scale=380, density=0.12, spread=0.9):
    """Lentejuelas: normales aleatorias por celda. Devuelve (máscara, normal)."""
    tc = nt.nodes.new('ShaderNodeTexCoord')
    v = nt.nodes.new('ShaderNodeTexVoronoi')
    v.inputs['Scale'].default_value = scale
    nt.links.new(tc.outputs['Object'], v.inputs['Vector'])
    sep = nt.nodes.new('ShaderNodeSeparateColor')
    nt.links.new(v.outputs['Color'], sep.inputs[0])
    mask = mth(nt, 'LESS_THAN', sep.outputs[0], density)
    dist = mth(nt, 'LESS_THAN', v.outputs['Distance'], 0.38)
    mask = mth(nt, 'MULTIPLY', mask, dist)
    wn = nt.nodes.new('ShaderNodeTexWhiteNoise')
    nt.links.new(v.outputs['Position'], wn.inputs['Vector'])
    sub = nt.nodes.new('ShaderNodeVectorMath')
    sub.operation = 'SUBTRACT'
    nt.links.new(wn.outputs['Color'], sub.inputs[0])
    sub.inputs[1].default_value = (0.5, 0.5, 0.5)
    sc = nt.nodes.new('ShaderNodeVectorMath')
    sc.operation = 'SCALE'
    nt.links.new(sub.outputs[0], sc.inputs[0])
    sc.inputs['Scale'].default_value = spread * 2
    g = nt.nodes.new('ShaderNodeNewGeometry')
    add = nt.nodes.new('ShaderNodeVectorMath')
    nt.links.new(g.outputs['Normal'], add.inputs[0])
    nt.links.new(sc.outputs[0], add.inputs[1])
    nn = nt.nodes.new('ShaderNodeVectorMath')
    nn.operation = 'NORMALIZE'
    nt.links.new(add.outputs[0], nn.inputs[0])
    return mask, nn.outputs[0]


def tulle(name, color, alpha=0.28, glit=0.0, glit_color='#fff2d8', scale=380, sheen=0.15, shade=0.72):
    m, nt, out = _nt(name)
    L = nt.links
    f = facing(nt)
    # 1-(1-a)^(1/cos)
    op = mth(nt, 'SUBTRACT', 1.0, mth(nt, 'POWER', 1 - alpha, mth(nt, 'DIVIDE', 1.0, f)))
    lp = nt.nodes.new('ShaderNodeLightPath')
    soft = mth(nt, 'MAXIMUM', lp.outputs['Is Shadow Ray'], mth(nt, 'MULTIPLY', lp.outputs['Is Diffuse Ray'], 0.8))
    op = mth(nt, 'MULTIPLY', op, mth(nt, 'SUBTRACT', 1.0, mth(nt, 'MULTIPLY', soft, shade)))
    dif = nt.nodes.new('ShaderNodeBsdfDiffuse')
    dif.inputs[0].default_value = srgb(color)
    trl = nt.nodes.new('ShaderNodeBsdfTranslucent')
    trl.inputs[0].default_value = srgb(color)
    mx = nt.nodes.new('ShaderNodeMixShader')
    mx.inputs[0].default_value = 0.42
    L.new(dif.outputs[0], mx.inputs[1])
    L.new(trl.outputs[0], mx.inputs[2])
    top = mx.outputs[0]
    if sheen:
        sh = nt.nodes.new('ShaderNodeBsdfSheen')
        sh.inputs[0].default_value = srgb(color)
        sh.inputs['Roughness'].default_value = 0.4
        m2 = nt.nodes.new('ShaderNodeMixShader')
        m2.inputs[0].default_value = sheen
        L.new(top, m2.inputs[1])
        L.new(sh.outputs[0], m2.inputs[2])
        top = m2.outputs[0]
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    ms = nt.nodes.new('ShaderNodeMixShader')
    L.new(op, ms.inputs[0])
    L.new(tr.outputs[0], ms.inputs[1])
    L.new(top, ms.inputs[2])
    res = ms.outputs[0]
    if glit:
        mask, n = glitter(nt, scale, glit)
        gl = nt.nodes.new('ShaderNodeBsdfGlossy')
        gl.inputs[0].default_value = srgb(glit_color)
        gl.inputs['Roughness'].default_value = 0.22
        L.new(n, gl.inputs['Normal'])
        m3 = nt.nodes.new('ShaderNodeMixShader')
        L.new(mth(nt, 'MULTIPLY', mask, 0.85), m3.inputs[0])
        L.new(res, m3.inputs[1])
        L.new(gl.outputs[0], m3.inputs[2])
        res = m3.outputs[0]
    L.new(res, out.inputs[0])
    return m


def satin(name, color, rough=0.34, sheen=0.25, bump=0.0, trans=0.0, aniso=0.0, spec=0.5, crease=0.0):
    m, nt, out = _nt(name)
    L = nt.links
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = srgb(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Sheen Weight'].default_value = sheen
    p.inputs['Sheen Roughness'].default_value = 0.35
    p.inputs['Specular IOR Level'].default_value = spec
    p.inputs['Anisotropic'].default_value = aniso
    if bump:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        w = nt.nodes.new('ShaderNodeTexNoise')
        w.inputs['Scale'].default_value = 900
        L.new(tc.outputs['Object'], w.inputs['Vector'])
        b = nt.nodes.new('ShaderNodeBump')
        b.inputs['Strength'].default_value = bump
        b.inputs['Distance'].default_value = 0.0006
        L.new(w.outputs[0], b.inputs['Height'])
        L.new(b.outputs[0], p.inputs['Normal'])
        if crease:
            w2 = nt.nodes.new('ShaderNodeTexNoise')
            w2.inputs['Scale'].default_value = 9
            w2.inputs['Detail'].default_value = 4
            w2.inputs['Distortion'].default_value = 1.2
            L.new(tc.outputs['Object'], w2.inputs['Vector'])
            b2 = nt.nodes.new('ShaderNodeBump')
            b2.inputs['Strength'].default_value = crease
            b2.inputs['Distance'].default_value = 0.03
            L.new(w2.outputs[0], b2.inputs['Height'])
            L.new(b2.outputs[0], b.inputs['Normal'])
    res = p.outputs[0]
    if trans:
        t = nt.nodes.new('ShaderNodeBsdfTranslucent')
        t.inputs[0].default_value = srgb(color)
        mm = nt.nodes.new('ShaderNodeMixShader')
        mm.inputs[0].default_value = trans
        L.new(res, mm.inputs[1])
        L.new(t.outputs[0], mm.inputs[2])
        res = mm.outputs[0]
    L.new(res, out.inputs[0])
    return m


def metal(name, color='#c9a566', rough=0.28):
    m, nt, out = _nt(name)
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = srgb(color)
    p.inputs['Metallic'].default_value = 1
    p.inputs['Roughness'].default_value = rough
    nt.links.new(p.outputs[0], out.inputs[0])
    return m


def plaster(name, color, rough=0.85, bump=0.15, scale=6):
    m, nt, out = _nt(name)
    L = nt.links
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    p.inputs['Base Color'].default_value = srgb(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Specular IOR Level'].default_value = 0.25
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = scale
    n.inputs['Detail'].default_value = 8
    L.new(tc.outputs['Object'], n.inputs['Vector'])
    b = nt.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = bump
    b.inputs['Distance'].default_value = 0.02
    L.new(n.outputs[0], b.inputs['Height'])
    L.new(b.outputs[0], p.inputs['Normal'])
    L.new(p.outputs[0], out.inputs[0])
    return m


def lace(name, image, color, rough=0.45, metal_=0.0, bump=0.6, trans=0.2, glit=0.0):
    """Encaje/bordado: alfa y relieve desde la textura (R = altura, A por umbral)."""
    m, nt, out = _nt(name)
    L = nt.links
    t = nt.nodes.new('ShaderNodeTexImage')
    t.image = image
    t.extension = 'REPEAT'
    p = nt.nodes.new('ShaderNodeBsdfPrincipled')
    rp = nt.nodes.new('ShaderNodeValToRGB')
    c0 = srgb(color)
    k0 = 0.20 if metal_ else 0.88
    rp.color_ramp.elements[0].position = 0.08
    rp.color_ramp.elements[0].color = (c0[0] * k0, c0[1] * k0 * 0.94, c0[2] * k0 * 0.88, 1)
    rp.color_ramp.elements[1].position = 0.86
    rp.color_ramp.elements[1].color = c0
    L.new(t.outputs['Color'], rp.inputs[0])
    L.new(rp.outputs[0], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal_
    p.inputs['Sheen Weight'].default_value = 0.2
    b = nt.nodes.new('ShaderNodeBump')
    b.inputs['Strength'].default_value = min(1, bump * 1.6)
    b.inputs['Distance'].default_value = 0.004
    L.new(t.outputs['Color'], b.inputs['Height'])
    L.new(b.outputs[0], p.inputs['Normal'])
    res = p.outputs[0]
    if trans:
        tl = nt.nodes.new('ShaderNodeBsdfTranslucent')
        tl.inputs[0].default_value = srgb(color)
        mm = nt.nodes.new('ShaderNodeMixShader')
        mm.inputs[0].default_value = trans
        L.new(res, mm.inputs[1])
        L.new(tl.outputs[0], mm.inputs[2])
        res = mm.outputs[0]
    if glit:
        mask, n = glitter(nt, 420, glit * 0.6, 0.7)
        gl = nt.nodes.new('ShaderNodeBsdfGlossy')
        gl.inputs[0].default_value = srgb('#fff4e0')
        gl.inputs['Roughness'].default_value = 0.18
        L.new(n, gl.inputs['Normal'])
        m3 = nt.nodes.new('ShaderNodeMixShader')
        L.new(mask, m3.inputs[0])
        L.new(res, m3.inputs[1])
        L.new(gl.outputs[0], m3.inputs[2])
        res = m3.outputs[0]
    tr = nt.nodes.new('ShaderNodeBsdfTransparent')
    ms = nt.nodes.new('ShaderNodeMixShader')
    L.new(t.outputs['Alpha'], ms.inputs[0])
    L.new(tr.outputs[0], ms.inputs[1])
    L.new(res, ms.inputs[2])
    L.new(ms.outputs[0], out.inputs[0])
    return m


def emit(name, color, strength):
    m, nt, out = _nt(name)
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs[0].default_value = srgb(color)
    e.inputs[1].default_value = strength
    nt.links.new(e.outputs[0], out.inputs[0])
    return m
