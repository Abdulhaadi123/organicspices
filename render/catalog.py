"""What each jar holds. Slugs match src/data/products.ts."""

# slug: name on the label, local name, label band colour, how the jar is filled, which whole spice (or powder colours)
JARS = {
    "black-pepper": ("Black Peppercorns", "Kali Mirch", "#2f241c", "whole", "pepper"),
    "green-cardamom": ("Green Cardamom", "Sabz Elaichi", "#52672f", "whole", "cardamom"),
    "cumin-seed": ("Cumin Seed", "Zeera", "#7a5a24", "whole", "cumin"),
    "cloves": ("Cloves", "Laung", "#5a2414", "whole", "clove"),
    "coriander-seed": ("Coriander Seed", "Sabut Dhania", "#8a6a2c", "whole", "coriander"),
    "cinnamon-quills": ("Cinnamon Quills", "Dar Chini", "#7a3516", "whole", "cinnamon"),
    "star-anise": ("Star Anise", "Badiyan", "#63301a", "whole", "anise"),
    "fennel-seed": ("Fennel Seed", "Saunf", "#6a6e2c", "whole", "fennel"),
    "whole-red-chilli": ("Whole Red Chillies", "Sabut Lal Mirch", "#8e1d0c", "whole", "chili"),
    "bay-leaf": ("Bay Leaves", "Tez Patta", "#4c5a2a", "whole", "bay"),
    "turmeric-powder": ("Ground Turmeric", "Haldi", "#b3760a", "powder", ("#dc9406", "#f6b616", "#b16c02")),
    "red-chilli-powder": ("Red Chilli Powder", "Lal Mirch", "#9a200b", "powder", ("#96200a", "#bd3512", "#681004")),
    "coriander-powder": ("Ground Coriander", "Pisa Dhania", "#7d6a2e", "powder", ("#9a7c42", "#bb9d5e", "#745a2c")),
    "cumin-powder": ("Ground Cumin", "Pisa Zeera", "#6b4a1e", "powder", ("#855a28", "#a5773c", "#5f3d18")),
    "garam-masala": ("Garam Masala", "Whole Spice Blend", "#4d2a16", "powder", ("#69391a", "#8a532a", "#44220e")),
    "chai-masala": ("Chai Masala", "Tea Spice Blend", "#8a4e22", "powder", ("#99622f", "#b98249", "#6f421d")),
}

SETS = {
    "chai-spice-set": ["green-cardamom", "chai-masala", "cinnamon-quills"],
    "biryani-spice-set": ["green-cardamom", "cloves", "star-anise", "bay-leaf"],
    "whole-spice-set": ["black-pepper", "cumin-seed", "coriander-seed", "fennel-seed", "cloves"],
}
