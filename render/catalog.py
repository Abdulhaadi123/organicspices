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

# the shelves beyond spices. Same tuple as above: label name, local name, label band, form, content (a whole-food kind or a powder palette)
JARS.update({
    # nuts and dried fruit
    "almonds": ("Almonds", "Badam", "#6a4222", "whole", "almond"),
    "cashews": ("Cashews", "Kaju", "#8a6a34", "whole", "cashew"),
    "pistachios": ("Pistachios", "Pista", "#56702a", "whole", "pistachio"),
    "walnuts": ("Walnut Halves", "Akhrot", "#7a5430", "whole", "walnut"),
    "raisins": ("Raisins", "Kishmish", "#4a2a18", "whole", "raisin"),
    "dates": ("Dates", "Khajoor", "#4f2a14", "whole", "date"),
    "dried-figs": ("Dried Figs", "Anjeer", "#7c6440", "whole", "fig"),
    "dried-apricots": ("Dried Apricots", "Khubani", "#a8570f", "whole", "apricot"),
    "peanuts": ("Peanuts", "Mungphali", "#9a6a40", "whole", "peanut"),
    # pulses
    "masoor-daal": ("Masoor Daal", "Red Lentils", "#a8421a", "whole", "masoor"),
    "moong-daal": ("Moong Daal", "Split Mung", "#a68a1c", "whole", "moong"),
    "chana-daal": ("Chana Daal", "Split Chickpeas", "#8f6a14", "whole", "chana_daal"),
    "mash-daal": ("Mash Daal", "Split Urad", "#7d7458", "whole", "mash"),
    "toor-daal": ("Toor Daal", "Arhar", "#a06a14", "whole", "toor"),
    "sabut-moong": ("Whole Moong", "Sabut Moong", "#4a6420", "whole", "sabut_moong"),
    "kala-chana": ("Black Chickpeas", "Kala Chana", "#4a2f18", "whole", "kala_chana"),
    "kabuli-chana": ("White Chickpeas", "Kabuli Chana", "#8a6a34", "whole", "kabuli"),
    "red-kidney-beans": ("Red Kidney Beans", "Rajma", "#762218", "whole", "rajma"),
    # rice, tea, jaggery
    "basmati-rice": ("Basmati Rice", "Chawal", "#8c7a4a", "whole", "basmati"),
    "sella-rice": ("Sella Basmati", "Golden Sella", "#a07a30", "whole", "sella"),
    "black-tea": ("Black Tea", "Chai Patti", "#3a2210", "whole", "black_tea"),
    "green-tea": ("Green Tea", "Sabz Chai", "#4a5e22", "whole", "green_tea"),
    "jaggery": ("Jaggery", "Gur", "#6a3a14", "whole", "jaggery"),
    # flours, sugar and salt are ground foods
    "atta": ("Whole Wheat Atta", "Gandum Ka Atta", "#8a6a3a", "powder", ("#d9b988", "#e8cfa4", "#b99a68")),
    "besan": ("Gram Flour", "Besan", "#a88a1c", "powder", ("#d9b43c", "#ebcc62", "#b99224")),
    "maida": ("Refined Flour", "Maida", "#7a7568", "powder", ("#efe6d2", "#f8f2e4", "#d8ceb8")),
    "sooji": ("Semolina", "Sooji", "#a88a40", "powder", ("#e6cb86", "#f1dda2", "#c9ad68")),
    "sugar": ("White Sugar", "Cheeni", "#6a7080", "powder", ("#f1eee8", "#fbf9f4", "#d9d5cb")),
    "pink-salt": ("Pink Salt", "Gulabi Namak", "#a8584a", "powder", ("#e6b3a2", "#f3cdbf", "#c98f7f")),
    # ghee, honey and oils: the content is (kind, colours) and the container is set in CONTAINER
    "desi-ghee": ("Desi Ghee", "Clarified Butter", "#b08a1c", "cream", ("#e8b51f", "#f3cb4a", "#c48f0c")),
    "cow-ghee": ("Cow Ghee", "Gaye Ka Ghee", "#c0a02c", "cream", ("#eec43c", "#f7d868", "#d1a51e")),
    "coconut-oil": ("Coconut Oil", "Nariyal Tail", "#5a8a8a", "cream", ("#f6f2e6", "#fffcf2", "#e0dac8")),
    "honey": ("Honey", "Shehad", "#b87a10", "liquid", ("#c8740a", "#ec9c20", "#6a3004")),
    "mustard-oil": ("Mustard Oil", "Sarson Ka Tel", "#b89a14", "liquid", ("#c07e06", "#e0a41c", "#7a4802")),
    "olive-oil": ("Olive Oil", "Zaitoon Ka Tel", "#5a6a24", "liquid", ("#7c8412", "#9ea62a", "#4e5408")),
    "sunflower-oil": ("Sunflower Oil", "Surajmukhi Tel", "#c0902a", "liquid", ("#e0aa12", "#f2c93a", "#a07806")),
})

# what holds it: a glass jar unless listed here
CONTAINER = {s: "pouch" for s in ("basmati-rice", "sella-rice", "atta", "besan", "maida", "sooji", "sugar")}
CONTAINER.update({s: "bottle" for s in ("mustard-oil", "olive-oil", "sunflower-oil")})

# net weight printed on the label; spices are 100 g
NET = {
    "almonds": "500 g", "cashews": "500 g", "pistachios": "250 g", "walnuts": "500 g", "raisins": "500 g", "dates": "500 g", "dried-figs": "250 g", "dried-apricots": "250 g", "peanuts": "500 g",
    "masoor-daal": "1 kg", "moong-daal": "1 kg", "chana-daal": "1 kg", "mash-daal": "1 kg", "toor-daal": "1 kg", "sabut-moong": "1 kg", "kala-chana": "1 kg", "kabuli-chana": "1 kg", "red-kidney-beans": "1 kg",
    "basmati-rice": "5 kg", "sella-rice": "5 kg", "atta": "10 kg", "besan": "1 kg", "maida": "1 kg", "sooji": "1 kg", "sugar": "2 kg", "pink-salt": "500 g", "jaggery": "500 g",
    "black-tea": "250 g", "green-tea": "100 g", "desi-ghee": "1 kg", "cow-ghee": "1 kg", "coconut-oil": "500 ml", "honey": "500 g", "mustard-oil": "1 L", "olive-oil": "500 ml", "sunflower-oil": "1 L",
}

SETS = {
    "chai-spice-set": ["green-cardamom", "chai-masala", "cinnamon-quills"],
    "biryani-spice-set": ["green-cardamom", "cloves", "star-anise", "bay-leaf"],
    "whole-spice-set": ["black-pepper", "cumin-seed", "coriander-seed", "fennel-seed", "cloves"],
    "everyday-powder-set": ["turmeric-powder", "red-chilli-powder", "coriander-powder"],
    "grill-spice-set": ["tikka-masala", "kashmiri-chilli-powder", "chaat-masala"],
}
