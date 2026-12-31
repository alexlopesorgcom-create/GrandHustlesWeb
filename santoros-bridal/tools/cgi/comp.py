"""Compositor: limpia color y alfa por separado."""

import bpy, os, time


def alpha_out(fn):
    s = bpy.context.scene
    s.view_layers[0].cycles.denoising_store_passes = True
    s.cycles.use_denoising = True
    s.use_nodes = True
    nt = s.node_tree
    nt.nodes.clear()
    L = nt.links
    rl = nt.nodes.new('CompositorNodeRLayers')
    d = nt.nodes.new('CompositorNodeDenoise')
    L.new(rl.outputs['Alpha'], d.inputs['Image'])
    sa = nt.nodes.new('CompositorNodeSetAlpha')
    sa.mode = 'REPLACE_ALPHA'
    L.new(rl.outputs['Image'], sa.inputs['Image'])
    L.new(d.outputs[0], sa.inputs['Alpha'])
    c = nt.nodes.new('CompositorNodeComposite')
    L.new(sa.outputs[0], c.inputs[0])
    r = s.render
    r.film_transparent = True
    r.image_settings.color_mode = 'RGBA'
    r.filepath = os.path.abspath(fn)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDER', fn, round(time.time() - t, 1), flush=True)


def light_passes(fn_d, fn_g):
    """Difusa (blanco) y brillo, con alfa limpio. Salida en sRGB estándar."""
    s = bpy.context.scene
    vl = s.view_layers[0]
    for a in (
        'use_pass_diffuse_direct',
        'use_pass_diffuse_indirect',
        'use_pass_diffuse_color',
        'use_pass_glossy_direct',
        'use_pass_glossy_indirect',
        'use_pass_glossy_color',
        'use_pass_transmission_direct',
        'use_pass_transmission_indirect',
        'use_pass_transmission_color',
        'use_pass_normal',
    ):
        setattr(vl, a, True)
    vl.cycles.denoising_store_passes = True
    s.cycles.use_denoising = False
    s.use_nodes = True
    nt = s.node_tree
    nt.nodes.clear()
    L = nt.links
    rl = nt.nodes.new('CompositorNodeRLayers')

    def mix(op, a, b):
        n = nt.nodes.new('CompositorNodeMixRGB')
        n.blend_type = op
        n.inputs[0].default_value = 1
        L.new(a, n.inputs[1])
        L.new(b, n.inputs[2])
        return n.outputs[0]

    def den(x, guides=True):
        n = nt.nodes.new('CompositorNodeDenoise')
        L.new(x, n.inputs['Image'])
        if guides:
            L.new(rl.outputs['Denoising Normal'], n.inputs['Normal'])
            L.new(rl.outputs['Denoising Albedo'], n.inputs['Albedo'])
        return n.outputs[0]

    o = rl.outputs
    dif = mix(
        'ADD',
        mix('MULTIPLY', mix('ADD', o['DiffDir'], o['DiffInd']), o['DiffCol']),
        mix('MULTIPLY', mix('ADD', o['TransDir'], o['TransInd']), o['TransCol']),
    )
    glo = mix('MULTIPLY', mix('ADD', o['GlossDir'], o['GlossInd']), o['GlossCol'])
    al = den(o['Alpha'], False)

    def out(img, fn):
        sa = nt.nodes.new('CompositorNodeSetAlpha')
        sa.mode = 'REPLACE_ALPHA'
        L.new(den(img), sa.inputs['Image'])
        L.new(al, sa.inputs['Alpha'])
        f = nt.nodes.new('CompositorNodeOutputFile')
        f.base_path = os.path.dirname(os.path.abspath(fn))
        f.format.file_format = 'PNG'
        f.format.color_mode = 'RGBA'
        f.format.color_depth = '16'
        f.file_slots.clear()
        f.file_slots.new(os.path.basename(fn))
        L.new(sa.outputs[0], f.inputs[0])

    out(dif, fn_d)
    out(glo, fn_g)
    c = nt.nodes.new('CompositorNodeComposite')
    L.new(dif, c.inputs[0])
    s.render.film_transparent = True
    t = time.time()
    bpy.ops.render.render()
    for fn in (fn_d, fn_g):
        b = os.path.abspath(fn)
        q = b + '0001.png'
        if os.path.exists(q):
            os.replace(q, b + '.png')
    print('RENDER', fn_d, round(time.time() - t, 1), flush=True)
