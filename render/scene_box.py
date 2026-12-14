"""The filled masala box: its steel body, lid and seven cups of spice. Used by the home page table and the product photos."""
import fill
import lib as L
import props

# centre first, then clockwise round the ring
POWDERS = {0: ("#d4850a", "#eda91c", "#a25c04"), 1: ("#96200a", "#bd3512", "#681004"), 3: ("#9a7c42", "#bb9d5e", "#745a2c")}
WHOLE = {2: "cumin", 4: "pepper", 5: "cardamom", 6: "clove"}


def build_box():
    """The open box with its cups filled. Returns the lid so it can be posed."""
    _, lid, centres = props.dabba()
    for k, (x, y) in enumerate(centres):
        if k in POWDERS:
            m = L.powder_mat(f"box_powder{k}", *POWDERS[k])
            L.mound(0.58, 0.17, m, seed=k + 2, rings=50, around=110, location=(x, y, 0.5), lumps=0.9)
            L.revolve("powder_base", [(0.001, 0.19), (0.5, 0.2), (0.578, 0.5)], m, segments=64).location = (x, y, 0)
        else:
            kind = WHOLE[k]
            core = L.organic(f"box_core_{kind}", stops=[(0.4, "#241811"), (0.62, "#33231a")], roughness=0.9, bump=0, vary=0)
            L.revolve("core", [(0.001, 0.19), (0.5, 0.2), (0.57, 0.44), (0.001, 0.48)], core, segments=48).location = (x, y, 0)
            fill.whole(kind, 0.53, 0.45, 0.24, seed=k, centre=(x, y))
    spoon = props.spoon()
    spoon.scale = (0.52,) * 3
    spoon.location = (0.04, -0.02, 0.665)
    spoon.rotation_euler = (0.0, -0.035, -0.62)
    return lid
