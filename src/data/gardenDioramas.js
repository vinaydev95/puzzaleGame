/**
 * gardenDioramas.js
 * Step-by-step Sanctuary & Village Builder Engine.
 * Features 5 Indian Cultural Themes with 5 detailed construction stages per element.
 */

export const GARDEN_DIORAMAS = [
  {
    id: 'garden_village',
    name: 'Gaon Ki Shaam',
    tagline: 'Traditional Indian Village',
    subtitle: 'Construct a peaceful rustic sanctuary at sunset with mud houses, banyan shade, and fields',
    icon: 'FaHouseChimney',
    themeColor: '#f59e0b',
    secondaryColor: '#d97706',
    bgImage: './gardens/village.jpg',
    unlockStars: 0,
    decorations: [
      {
        id: 'v_hut',
        name: 'Mitti Ka Ghar',
        subtitle: 'Traditional Mud Homestead',
        iconType: 'house',
        posX: 24, posY: 68,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Ground Levelling & Stone Foundation',
          'Phase 1: Sun-Dried Adobe Mud Walls',
          'Phase 2: Timber Frame & Thatched Bamboo Roof',
          'Phase 3: Veranda Porch & Clay Plastering',
          'Mastered: Mandana Folk Wall Art & Evening Diya'
        ],
        description: 'Eco-friendly rural home handcrafted from natural clay, straw, and teak wood.'
      },
      {
        id: 'v_temple',
        name: 'Gaon Ka Mandir',
        subtitle: 'Sacred Village Shrine',
        iconType: 'temple',
        posX: 84, posY: 52,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Stone Plinth & Sanctum Layout',
          'Phase 1: Carved Sandstone Pillars & Mandap',
          'Phase 2: Tiered Shikhar Spire & Kalash',
          'Phase 3: Sacred Brass Ghanta & Urli Fountain',
          'Mastered: Golden Aarti Glow & Marigold Garlands'
        ],
        description: 'Spiritual heart of the village honoring ancient traditions and community prayers.'
      },
      {
        id: 'v_banyan',
        name: 'Bargad Ka Ped',
        subtitle: 'Great Sacred Banyan',
        iconType: 'tree',
        posX: 38, posY: 32,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Sacred Sapling & Terracotta Basin',
          'Phase 1: Broad Spreading Canopy & Thick Trunk',
          'Phase 2: Descending Aerial Prop Roots',
          'Phase 3: Circular Stone Chabutara Platform',
          'Mastered: Centuries-Old Canopy with Hanging Lanterns'
        ],
        description: 'Venerable village tree providing cool shaded gatherings and endless tranquility.'
      },
      {
        id: 'v_well',
        name: 'Kuan (Village Well)',
        subtitle: 'Granite Sweetwater Well',
        iconType: 'water',
        posX: 52, posY: 62,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Underground Spring Excavation',
          'Phase 1: Circular Granite Masonry Wall',
          'Phase 2: Sturdy Wooden Pulley & Rope',
          'Phase 3: Cobblestone Drainage Apron',
          'Mastered: Carved Timber Canopy & Fresh Water Troughs'
        ],
        description: 'Natural groundwater well where villagers gather fresh cool water at dawn.'
      },
      {
        id: 'v_bullock',
        name: 'Bailgadi & Path',
        subtitle: 'Oxen Cart & Cobble Track',
        iconType: 'transport',
        posX: 42, posY: 75,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Pack Road Survey & Leveling',
          'Phase 1: Handcrafted Wooden Ox Cart Frame',
          'Phase 2: Spoke Wheels & Haystack Cargo',
          'Phase 3: Healthy Yoked White Oxen Pair',
          'Mastered: Decorated Bell Collars & Smooth Village Track'
        ],
        description: 'Time-honored rural transport bringing golden harvest from field to granary.'
      },
      {
        id: 'v_field',
        name: 'Sarson Ke Khet',
        subtitle: 'Golden Mustard Meadow',
        iconType: 'field',
        posX: 66, posY: 48,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Soil Tilling & Furrow Lines',
          'Phase 1: Sprouting Green Shoots & Irrigation',
          'Phase 2: Lush Golden-Yellow Floral Bloom',
          'Phase 3: Traditional Scarecrow & Windbreaks',
          'Mastered: Bountiful Harvest Waves under Sunset Glow'
        ],
        description: 'Vibrant yellow mustard blossoms rolling across fertile agricultural plains.'
      },
      {
        id: 'v_chulha',
        name: 'Mitti Ka Chulha',
        subtitle: 'Clay Stove & Masala Chai',
        iconType: 'fire',
        posX: 32, posY: 82,
        costStars: 1,
        maxLevel: 5,
        stages: [
          'Blueprint: Hearth Cleansing & Clay Mix',
          'Phase 1: Molded Double-Burner Clay Stove',
          'Phase 2: Brass Chai Pot & Earthen Kulhads',
          'Phase 3: Aromatic Cardamom & Ginger Brew',
          'Mastered: Glowing Embers & Steaming Evening Chai'
        ],
        description: 'Rustic outdoor hearth simmering hot spiced chai for hardworking villagers.'
      },
      {
        id: 'v_tractor',
        name: 'Mahindra Farm Tractor',
        subtitle: 'Modern Farming Pride',
        iconType: 'tractor',
        posX: 62, posY: 78,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Equipment Shed & Tool Station',
          'Phase 1: Heavy-Duty Cast Iron Chassis',
          'Phase 2: High-Traction Rear Mud Wheels',
          'Phase 3: Crimson Red Engine Body & Exhaust',
          'Mastered: Rotary Tiller Attachment & Working Headlamps'
        ],
        description: 'Modern agricultural powerhouse accelerating village prosperity and cultivation.'
      }
    ]
  },
  {
    id: 'garden_jungle',
    name: 'Sundarban Safari',
    tagline: 'Lush Tropical Wilderness',
    subtitle: 'Step-by-step jungle reserve restoration with tigers, waterfalls, and exotic flora',
    icon: 'FaPaw',
    themeColor: '#10b981',
    secondaryColor: '#059669',
    bgImage: './gardens/jungle.jpg',
    unlockStars: 15,
    decorations: [
      {
        id: 'j_tiger',
        name: 'Royal Bengal Tiger',
        subtitle: 'Apex Predator Habitat',
        iconType: 'tiger',
        posX: 72, posY: 52,
        costStars: 5,
        maxLevel: 5,
        stages: [
          'Blueprint: Territory Marking & Shaded Cave',
          'Phase 1: Sunlit Mossy Basking Rock',
          'Phase 2: Natural Spring Watering Hole',
          'Phase 3: Majestic Striped Royal Bengal Tiger',
          'Mastered: King of Sundarbans on Rocky Throne'
        ],
        description: 'Iconic national animal resting majestically overlooking misty jungle waters.'
      },
      {
        id: 'j_waterfall',
        name: 'Pahaadi Jharna',
        subtitle: 'Cascading Mountain Waterfall',
        iconType: 'waterfall',
        posX: 82, posY: 68,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Riverbed Clearing & Granite Chutes',
          'Phase 1: Crystal Clear Cascade Flow',
          'Phase 2: Deep Plunge Pool & Mist Clouds',
          'Phase 3: Fern & Moss Lined Riverbanks',
          'Mastered: Sparkling Rainbow Mist & Gentle Roar'
        ],
        description: 'Glacial mountain stream tumbling down cliffs into a serene forest basin.'
      },
      {
        id: 'j_peacock',
        name: 'Mor (Peacock Glade)',
        subtitle: 'Sacred Dance Clearing',
        iconType: 'peacock',
        posX: 42, posY: 72,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Wildflower Meadow Clearing',
          'Phase 1: Iridescent Blue-Green Plumage',
          'Phase 2: Majestic Fan Display of Eye-Feathers',
          'Phase 3: Grassy Mound Dance Platform',
          'Mastered: Rain Dance with Radiant Rainbow Colors'
        ],
        description: 'Vibrant national bird showcasing shimmering feathers during monsoon drizzle.'
      },
      {
        id: 'j_bamboo',
        name: 'Baans Ka Jungle',
        subtitle: 'Giant Bamboo Grove',
        iconType: 'bamboo',
        posX: 22, posY: 45,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Wetland Seedling Bed',
          'Phase 1: Fast-Growing Emerald Green Stems',
          'Phase 2: Dense Interlocking Bamboo Canopy',
          'Phase 3: Whispering Breeze Wind-Chime Effect',
          'Mastered: Towering Bamboo Spires with Golden Sunrays'
        ],
        description: 'Lush tropical bamboo thicket filtering radiant amber morning rays.'
      },
      {
        id: 'j_lotus',
        name: 'Kamal Talab',
        subtitle: 'Sacred Lotus Lagoon',
        iconType: 'lotus',
        posX: 65, posY: 90,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Silt Bed & Aquatic Basin',
          'Phase 1: Floating Broad Emerald Lily Pads',
          'Phase 2: Blooming Pink & White Lotus Petals',
          'Phase 3: Crystal Droplet Dew Repellence',
          'Mastered: Sacred Pond Glowing with Floral Radiance'
        ],
        description: 'Tranquil water garden blooming with sacred pink lotuses floating gracefully.'
      },
      {
        id: 'j_elephant',
        name: 'Hathi Parivar',
        subtitle: 'Asian Elephant Herd',
        iconType: 'elephant',
        posX: 48, posY: 48,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Forest Corridor Mapping',
          'Phase 1: Riverbank Mud Bathing Basin',
          'Phase 2: Majestic Matriarch & Young Calf',
          'Phase 3: Playful Water Splashing Sanctuary',
          'Mastered: Thriving Gentle Giant Wilderness Family'
        ],
        description: 'Family of wild Asian elephants drinking peacefully in the forest shallows.'
      },
      {
        id: 'j_fireflies',
        name: 'Jugnu (Firefly Swarm)',
        subtitle: 'Bioluminescent Canopy',
        iconType: 'firefly',
        posX: 60, posY: 30,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Forest Canopy Humidity Balance',
          'Phase 1: Sparkling Twilight Spores',
          'Phase 2: Synchronized Golden Green Pulses',
          'Phase 3: Dancing Swarm above Forest Pond',
          'Mastered: Magical Starlight Symphony in the Dark'
        ],
        description: 'Thousands of glowing fireflies illuminating ancient forest boughs.'
      },
      {
        id: 'j_treehouse',
        name: 'Machan Watchtower',
        subtitle: 'Forest Ranger Outpost',
        iconType: 'house',
        posX: 16, posY: 85,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Canopy Anchor Tree Selection',
          'Phase 1: Bamboo Ladder & Safety Ropes',
          'Phase 2: Weatherproof Teakwood Platform',
          'Phase 3: Thatched Observation Lookout',
          'Mastered: Solar Radio Station & 360° Safari View'
        ],
        description: 'Elevated treetop watchtower protecting wildlife and monitoring forest health.'
      }
    ]
  },
  {
    id: 'garden_mela',
    name: 'Desi Mela Festival',
    tagline: 'Vibrant Carnival Fair',
    subtitle: 'Construct an energetic Indian carnival with giant wheels, chaat stalls, and rangoli art',
    icon: 'FaFerrisWheel',
    themeColor: '#ec4899',
    secondaryColor: '#db2777',
    bgImage: './gardens/mela.jpg',
    unlockStars: 35,
    decorations: [
      {
        id: 'm_ferris',
        name: 'Roshni Ka Jhula',
        subtitle: 'Giant Ferris Wheel',
        iconType: 'ferris',
        posX: 72, posY: 32,
        costStars: 5,
        maxLevel: 5,
        stages: [
          'Blueprint: Structural Steel Ground Mounts',
          'Phase 1: Rotating Radial Hub & Spokes',
          'Phase 2: Colorful Passenger Gondolas',
          'Phase 3: Neon LED Neon Rainbow Outlines',
          'Mastered: 360° Synchronized Spectacular Light Show'
        ],
        description: 'Colossal glowing carnival wheel carrying festival-goers high into starlit sky.'
      },
      {
        id: 'm_chaat',
        name: 'Chaat Bazaar',
        subtitle: 'Street Food Stall',
        iconType: 'food',
        posX: 32, posY: 58,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Wooden Vendor Cart Frame',
          'Phase 1: Spiced Mint Water Matkas for Golgappe',
          'Phase 2: Sizzling Tawa for Aloo Tikki & Pav Bhaji',
          'Phase 3: Vibrant Striped Awning & Lights',
          'Mastered: World-Class Delicious Desi Snack Hub'
        ],
        description: 'Irresistible aroma of crunchy pani puri, samosas, and tangy tamarind chutneys.'
      },
      {
        id: 'm_rangoli',
        name: 'Phoolon Ki Rangoli',
        subtitle: 'Grand Mandala Floor Art',
        iconType: 'rangoli',
        posX: 52, posY: 92,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Sacred Geometry Chalk Grid',
          'Phase 1: Vibrant Natural Colored Powder Filling',
          'Phase 2: Fresh Marigold & Rose Petal Borders',
          'Phase 3: Glowing Terracotta Diyas at Corners',
          'Mastered: Masterpiece Royal Mandala Welcoming Guests'
        ],
        description: 'Magnificent intricate floral pattern celebrating prosperity, art, and joyous times.'
      },
      {
        id: 'm_lights',
        name: 'Jhalar & Kandil',
        subtitle: 'Festive Canopy Lights',
        iconType: 'lights',
        posX: 48, posY: 28,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Overhead Suspension Cables',
          'Phase 1: Multicolor String Fairy Bulbs',
          'Phase 2: Handcrafted Paper Akash Kandils',
          'Phase 3: Twinkling Star Lantern Clusters',
          'Mastered: Radiant Celestial Ceiling Across Fair'
        ],
        description: 'Strings of dazzling golden and multicolor lanterns transforming night into day.'
      },
      {
        id: 'm_bangles',
        name: 'Choodi Bazaar',
        subtitle: 'Glass Bangle Emporium',
        iconType: 'shop',
        posX: 12, posY: 55,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Velvet Display Rack Carpentry',
          'Phase 1: Tiered Shelves of Crystal Glass Bangles',
          'Phase 2: Glittering Gold & Zari Embellishments',
          'Phase 3: Matching Jhumkas & Mirror Decor',
          'Mastered: Dazzling Rainbow Glass Palace Stall'
        ],
        description: 'Hundreds of sparkling glass bangles chiming musically in the festive night breeze.'
      },
      {
        id: 'm_dhol',
        name: 'Dhol & Nagada',
        subtitle: 'Live Folk Percussion Stage',
        iconType: 'music',
        posX: 65, posY: 70,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Wooden Performance Stage',
          'Phase 1: Twin Carved Mango Wood Dhols',
          'Phase 2: Brass Cymbals & Shenai Melody',
          'Phase 3: Folk Drummer Troupe in Turban Attire',
          'Mastered: High-Energy Bhangra & Garba Beats'
        ],
        description: 'Heart-thumping rhythms that get the entire crowd dancing and celebrating.'
      },
      {
        id: 'm_cotton',
        name: 'Gulaabi Gola',
        subtitle: 'Sweet Cotton Candy Cart',
        iconType: 'sweets',
        posX: 45, posY: 62,
        costStars: 1,
        maxLevel: 5,
        stages: [
          'Blueprint: Mobile Bicycle Cart Base',
          'Phase 1: Spun Sugar Centrifuge Machine',
          'Phase 2: Fluffy Pink & Cyan Cotton Clouds',
          'Phase 3: Shaved Ice Kulfi & Kala Khatta',
          'Mastered: Delightful Sweet Wonderland for Kids'
        ],
        description: 'Mouthwatering cloud of pink spun sugar and refreshing crushed-ice treats.'
      },
      {
        id: 'm_fireworks',
        name: 'Aatishbaazi',
        subtitle: 'Grand Fireworks Finale',
        iconType: 'fireworks',
        posX: 30, posY: 15,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Safe Mortar Launching Battery',
          'Phase 1: Golden Star Comet Trails',
          'Phase 2: Peony Blossom Bursts of Crimson & Blue',
          'Phase 3: Crackling Palm Tree Golden Cascades',
          'Mastered: Mind-Blowing Midnight Sky Spectacular'
        ],
        description: 'Dazzling aerial pyrotechnics painting the night sky with radiant festive stars.'
      }
    ]
  },
  {
    id: 'garden_haveli',
    name: 'Royal Rajasthani Haveli',
    tagline: 'Opulent Rajput Courtyard',
    subtitle: 'Restore a legendary palace with marble fountains, intricate jharokhas, and silk tapestries',
    icon: 'FaLandmark',
    themeColor: '#f59e0b',
    secondaryColor: '#b45309',
    bgImage: './gardens/haveli.jpg',
    unlockStars: 55,
    decorations: [
      {
        id: 'h_jharokha',
        name: 'Shahi Jharokha',
        subtitle: 'Carved Stone Balcony',
        iconType: 'jharokha',
        posX: 48, posY: 28,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Golden Sandstone Cantilever Plinth',
          'Phase 1: Intricate Jali Lattice Work Screen',
          'Phase 2: Fluted Arched Pillars & Peacock Motifs',
          'Phase 3: Silk Draped Curtains & Velvet Cushions',
          'Mastered: Majestic Royal Viewing Gallery with Diya Niche'
        ],
        description: 'Overhanging palace balcony with delicate stone filigree catching golden sunset breeze.'
      },
      {
        id: 'h_fountain',
        name: 'Makrana Marble Fountain',
        subtitle: 'Tiered Central Lotus Fountain',
        iconType: 'waterfall',
        posX: 56, posY: 68,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: White Marble Foundation Basin',
          'Phase 1: Octagonal Star Pool with Rose Water',
          'Phase 2: Two-Tiered Carved Marble Spout',
          'Phase 3: Floating Fragrant Mogra Petals',
          'Mastered: Illuminated Crystal Dancing Jets'
        ],
        description: 'Pristine white marble water fountain cooling the central palace courtyard.'
      },
      {
        id: 'h_diya',
        name: 'Diya Deepmala',
        subtitle: 'Terracotta Lamp Avenue',
        iconType: 'fire',
        posX: 52, posY: 80,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Brass Diya Placement Pattern',
          'Phase 1: Pure Cow Ghee & Cotton Wicks',
          'Phase 2: Glowing Flame Perimeter Line',
          'Phase 3: Concentric Circles of Warm Amber Light',
          'Mastered: Golden Sea of 100 Flickering Diyas'
        ],
        description: 'Hundreds of traditional ghee lamps casting magical warm reflections on marble tiles.'
      },
      {
        id: 'h_carpet',
        name: 'Kashmiri Silk Carpet',
        subtitle: 'Hand-Knotted Royal Tapestry',
        iconType: 'carpet',
        posX: 42, posY: 90,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Master Weaver Loom Pattern',
          'Phase 1: Fine Mulberry Silk Warp & Weft',
          'Phase 2: Intricate Paisley & Floral Medallions',
          'Phase 3: Golden Thread Zari Embroidery Edge',
          'Mastered: Velvet Soft Royal Masterpiece Carpet'
        ],
        description: 'Exquisite hand-woven silk carpet crafted over years by royal master artisans.'
      },
      {
        id: 'h_swing',
        name: 'Rajput Jhula',
        subtitle: 'Carved Teakwood Swing',
        iconType: 'swing',
        posX: 22, posY: 68,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Solid Brass Ceiling Anchor Hooks',
          'Phase 1: Hand-Carved Teakwood Backrest & Seat',
          'Phase 2: Polished Elephant-Head Brass Chains',
          'Phase 3: Silk Brocade Bolsters & Marigolds',
          'Mastered: Royal Leisure Swing with Gentle Motion'
        ],
        description: 'Luxurious swinging couch suspended by ornate brass chains for palace evenings.'
      },
      {
        id: 'h_peacock',
        name: 'Mayur Mosaic Wall',
        subtitle: 'Glass & Gemstone Mural',
        iconType: 'peacock',
        posX: 66, posY: 56,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Courtyard Wall Plaster & Outline',
          'Phase 1: Cobalt Blue & Emerald Green Glass Tiles',
          'Phase 2: Real Semi-Precious Lapis & Turquoise Inlay',
          'Phase 3: Mirror Work (Thikri) Shimmer Accents',
          'Mastered: Radiant Dancing Peacock Glass Mural'
        ],
        description: 'Breathtaking mosaic mural refracting candlelight into dazzling gem-like sparkles.'
      },
      {
        id: 'h_garden',
        name: 'Char Bagh Garden',
        subtitle: 'Symmetrical Courtyard Florals',
        iconType: 'lotus',
        posX: 82, posY: 78,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Four-Quadrant Geometric Planters',
          'Phase 1: Red Sandstone Border Edging',
          'Phase 2: Royal Damask Roses & Jasmine Vines',
          'Phase 3: Dwarf Cypress & Citrus Trees',
          'Mastered: Fragrant Heavenly Paradise Courtyard'
        ],
        description: 'Geometric Mughal-style garden beds filled with fragrant jasmine and roses.'
      },
      {
        id: 'h_elephant',
        name: 'Gajraj Dwarpal',
        subtitle: 'Sandstone Elephant Guardian',
        iconType: 'elephant',
        posX: 15, posY: 92,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Monolithic Quarry Stone Selection',
          'Phase 1: Rough Chiseled Elephant Silhouette',
          'Phase 2: Detailed Trunk, Tusks & Howdah Caparison',
          'Phase 3: Polished Wax Finish & Lotus Garland',
          'Mastered: Regal Guardian of Palace Gates'
        ],
        description: 'Life-sized sandstone elephant statue welcoming royal guests with raised trunk.'
      }
    ]
  },
  {
    id: 'garden_himalaya',
    name: 'Himalayan Devbhoomi',
    tagline: 'Sacred Mountain Sanctuary',
    subtitle: 'Construct an ethereal Buddhist & Vedic mountain monastery above the clouds',
    icon: 'FaMountain',
    themeColor: '#38bdf8',
    secondaryColor: '#0284c7',
    bgImage: './gardens/himalaya.jpg',
    unlockStars: 80,
    decorations: [
      {
        id: 'hi_temple',
        name: 'Pahaadi Gompa',
        subtitle: 'Cliffside Sacred Monastery',
        iconType: 'temple',
        posX: 76, posY: 45,
        costStars: 5,
        maxLevel: 5,
        stages: [
          'Blueprint: Cliff Edge Granite Bedrock Anchoring',
          'Phase 1: Multistory Hand-Carved Timber Sanctuary',
          'Phase 2: Golden Kalash Pagoda Roof & Finial',
          'Phase 3: Sacred Copper Prayer Wheel Gallery',
          'Mastered: Golden Beacon of Peace above Clouds'
        ],
        description: 'Ancient Himalayan monastery perched atop soaring crags overlooking deep valleys.'
      },
      {
        id: 'hi_flags',
        name: 'Lungta Prayer Flags',
        subtitle: 'Five Elements Wind Flags',
        iconType: 'flags',
        posX: 66, posY: 32,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: High-Altitude Ridge Line Cables',
          'Phase 1: Blue (Space) & White (Air) Cotton Flags',
          'Phase 2: Red (Fire) & Green (Water) Banners',
          'Phase 3: Yellow (Earth) with Sacred Woodblock Mantras',
          'Mastered: Hundreds of Flags Fluttering Blessings'
        ],
        description: 'Sacred colorful flags sending mantras of peace across mountain winds to all beings.'
      },
      {
        id: 'hi_river',
        name: 'Pavitra Ganga River',
        subtitle: 'Glacial Turquoise River',
        iconType: 'waterfall',
        posX: 38, posY: 62,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Glacial Runoff Channeling',
          'Phase 1: Sparkling Turquoise Valley Stream',
          'Phase 2: Rushing White-Water Rapids & Boulders',
          'Phase 3: Terrace Step Bathing Ghats',
          'Mastered: Holy Life-Giving Glacial River Flow'
        ],
        description: 'Pristine glacial river meandering through lush terraced Himalayan valleys.'
      },
      {
        id: 'hi_bridge',
        name: 'Jhula Pul (Rope Bridge)',
        subtitle: 'Suspension Gorge Bridge',
        iconType: 'bridge',
        posX: 46, posY: 78,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Steel Cable Tension Anchor Bolts',
          'Phase 1: Cedar Plank Walkway Decking',
          'Phase 2: Sturdy Rope Handrails & Wire Mesh',
          'Phase 3: Colorful Prayer Flag Weaving',
          'Mastered: Thrilling High-Altitude Canyon Crossing'
        ],
        description: 'Suspension footbridge bridging precipitous cliffs high above the river gorge.'
      },
      {
        id: 'hi_bell',
        name: 'Maha Ghanta',
        subtitle: 'Resonant Bronze Bell',
        iconType: 'bell',
        posX: 68, posY: 58,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: Cedar Wood Pavilion Belfry',
          'Phase 1: Cast Ashtadhatu 8-Metal Alloy Bell',
          'Phase 2: Carved Wooden Striker Clapper',
          'Phase 3: Sacred Om Mantra Inscriptions',
          'Mastered: Deep Healing Resonance Across Valleys'
        ],
        description: 'Sacred temple bell whose peaceful chime echoes across snow-covered mountain ridges.'
      },
      {
        id: 'hi_pine',
        name: 'Devdar Van',
        subtitle: 'Ancient Cedar Forest',
        iconType: 'tree',
        posX: 18, posY: 65,
        costStars: 2,
        maxLevel: 5,
        stages: [
          'Blueprint: High-Altitude Slope Nursery',
          'Phase 1: Slender Evergreen Pine Saplings',
          'Phase 2: Towering Deodar Cedar Trunks',
          'Phase 3: Aromatic Pine Needle Forest Floor',
          'Mastered: Majestic Fog-Shrouded Sacred Woods'
        ],
        description: 'Centuries-old Himalayan cedars casting cool fragrant shade across mountain slopes.'
      },
      {
        id: 'hi_snow',
        name: 'Trishul Snow Peak',
        subtitle: 'Glacial Himalayan Summit',
        iconType: 'mountain',
        posX: 22, posY: 28,
        costStars: 3,
        maxLevel: 5,
        stages: [
          'Blueprint: Summit Mapping & Weather Station',
          'Phase 1: Jagged Granite Mountain Spine',
          'Phase 2: Permafrost Glacial Ice Sheet',
          'Phase 3: Powder Snow Crest with Alpenglow',
          'Mastered: Golden Sunburst Summit Crown'
        ],
        description: 'Towering sacred snow peak glowing with brilliant gold and pink dawn light.'
      },
      {
        id: 'hi_eagle',
        name: 'Golden Eagle (Garuda)',
        subtitle: 'Sky Sovereign Companion',
        iconType: 'eagle',
        posX: 42, posY: 18,
        costStars: 4,
        maxLevel: 5,
        stages: [
          'Blueprint: Thermal Air Current Roost',
          'Phase 1: High Crag Eyrie Nest',
          'Phase 2: Broad 7-Foot Wingspan Silhouette',
          'Phase 3: Piercing Keen Hunter Vision',
          'Mastered: Soaring Guardian of High Summits'
        ],
        description: 'Magnificent golden eagle riding the mountain thermals high in crystal-clear blue skies.'
      }
    ]
  }
];
