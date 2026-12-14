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
    "kashmiri-chilli-powder": ("Kashmiri Chilli Powder", "Kashmiri Mirch", "#a3260f", "powder", ("#b3200c", "#d4401c", "#7e1208")),
    "black-pepper-powder": ("Ground Black Pepper", "Pisi Kali Mirch", "#3a2e26", "powder", ("#4a4037", "#6e6358", "#2b241e")),
    "ginger-powder": ("Ground Ginger", "Sonth", "#8a6624", "powder", ("#c9a469", "#ddbd86", "#a3814b")),
    "amchur-powder": ("Dried Mango Powder", "Amchur", "#9a7a22", "powder", ("#c9a54e", "#dfc26e", "#a2822f")),
    "cinnamon-powder": ("Ground Cinnamon", "Pisi Dar Chini", "#8a4a1e", "powder", ("#9b5a2c", "#b97644", "#744019")),
    "chaat-masala": ("Chaat Masala", "Tangy Spice Blend", "#8a5a1e", "powder", ("#a47040", "#c18b57", "#7b5129")),
    "biryani-masala": ("Biryani Masala", "Rice Spice Blend", "#7a3a18", "powder", ("#7f3e1a", "#a05828", "#5c2a10")),
    "karahi-masala": ("Karahi Masala", "Wok Spice Blend", "#a33a14", "powder", ("#a8431b", "#c9602c", "#7d2d10")),
    "tikka-masala": ("Tikka Masala", "Grill Spice Blend", "#b0301a", "powder", ("#b83a1c", "#d85a2c", "#8a2812")),
    "nihari-masala": ("Nihari Masala", "Slow Cook Blend", "#5a3216", "powder", ("#613818", "#82502a", "#46260f")),
}

SETS = {
    "chai-spice-set": ["green-cardamom", "chai-masala", "cinnamon-quills"],
    "biryani-spice-set": ["green-cardamom", "cloves", "star-anise", "bay-leaf"],
    "whole-spice-set": ["black-pepper", "cumin-seed", "coriander-seed", "fennel-seed", "cloves"],
    "everyday-powder-set": ["turmeric-powder", "red-chilli-powder", "coriander-powder"],
    "grill-spice-set": ["tikka-masala", "kashmiri-chilli-powder", "chaat-masala"],
}
