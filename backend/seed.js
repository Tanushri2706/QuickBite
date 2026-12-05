require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Restaurant = require("./models/Restaurant");
const MenuItem = require("./models/MenuItem");
const Cart = require("./models/Cart");

const restaurants = [
  {
    name: "Spice Route",
    cuisine: "Indian",
    rating: 4.6,
    deliveryTime: "30-35 min",
    startingPrice: 150,
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0PrK5KGyJ2WYUCNa7_blodz2dvHED_4LZ4tqkGcwbnBxcypO_sNnJkKs&s=10",
    description: "North Indian classics, tandoor grills, and rich gravies.",
    address: "12 Khan Market, New Delhi",
    isOpen: true,
  },
  {
    name: "Golden Dragon",
    cuisine: "Chinese",
    rating: 4.4,
    deliveryTime: "35-40 min",
    startingPrice: 200,
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQddFEisOm_J27w_9PWXbpDcNX_boa-KPZPYpSI_9GqDpOCMs7vDuDgyY&s=10",
    description: "Wok-tossed noodles, chilli specials, and dim sum.",
    address: "88 Chinatown Lane, Kolkata",
    isOpen: true,
  },
  {
    name: "Bella Italia",
    cuisine: "Italian",
    rating: 4.7,
    deliveryTime: "40-45 min",
    startingPrice: 300,
    image:
      "https://images.ctfassets.net/hhagtzhy2px1/1Bd7sy0axUfB79ybdcvRzq/597fb0b27a93e632cd4f85c728419014/Bella_Italia_Nottingham__Mobile__WEBP.webp?fm=webp&q=70&w=760",
    description: "Wood-fired pizzas, creamy pastas, and Italian antipasti.",
    address: "5 Park Street, Bengaluru",
    isOpen: true,
  },
  {
    name: "Burger Bunker",
    cuisine: "Fast Food",
    rating: 4.3,
    deliveryTime: "20-25 min",
    startingPrice: 120,
    image:
      "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/11/64/ac/7d/bunker-burger-e-beer.jpg?w=800&h=800&s=1",
    description: "Juicy burgers, loaded fries, and late-night bites.",
    address: "MG Road, Pune",
    isOpen: true,
  },
  {
    name: "Dosa Junction",
    cuisine: "South Indian",
    rating: 4.5,
    deliveryTime: "25-30 min",
    startingPrice: 100,
    image: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2b/7d/5d/d5/caption.jpg",
    description: "Crispy dosas, idlis, and fiery Chettinad curries.",
    address: "T. Nagar, Chennai",
    isOpen: true,
  },
  {
    name: "Sweet Tooth",
    cuisine: "Desserts",
    rating: 4.8,
    deliveryTime: "30-35 min",
    startingPrice: 150,
    image:
      "https://assets.architecturaldigest.in/photos/68fb25b6c7a4482e003c8b87/master/w_1600%2Cc_limit/Hosa%2520Gurugram%2520interior3.jpg",
    description: "Mithai, brownies, waffles, and celebration desserts.",
    address: "Bandra West, Mumbai",
    isOpen: true,
  },
  {
    name: "Taco Fiesta",
    cuisine: "Mexican",
    rating: 4.2,
    deliveryTime: "35-40 min",
    startingPrice: 250,
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTISwSjnU0cKLcTW-S19u2NSNkOxSyKASz8s9BaM78uAGOvXjyXZVHxThM&s=10",
    description: "Tacos, burritos, and zesty salsa bowls.",
    address: "Cyber Hub, Gurugram",
    isOpen: true,
  },
  {
    name: "Brew & Bite",
    cuisine: "Beverages",
    rating: 4.1,
    deliveryTime: "15-20 min",
    startingPrice: 80,
    image:
      "https://media-cdn.tripadvisor.com/media/photo-s/1c/b2/7b/b7/cafe-and-diner-with-beautiful.jpg",
    description: "Coffee, shakes, and light cafe snacks.",
    address: "Jubilee Hills, Hyderabad",
    isOpen: true,
  },
];

const menuByRestaurant = {
  "Spice Route": [
    {
      name: "Butter Chicken",
      category: "Curry",
      cuisine: "Indian",
      foodType: "non-veg",
      price: 320,
      rating: 4.7,
      prepTime: "20 min",
      description: "Tender chicken simmered in a rich, buttery tomato gravy with warm spices.",
      ingredients: ["Chicken", "Butter", "Tomato", "Cream", "Garam Masala"],
      image: "https://static.toiimg.com/thumb/53205522.cms?imgsize=302803&width=800&height=800",
    },
    {
      name: "Paneer Tikka",
      category: "Starter",
      cuisine: "Indian",
      foodType: "veg",
      price: 260,
      rating: 4.5,
      prepTime: "18 min",
      description: "Smoky grilled cottage cheese cubes marinated in spiced yogurt.",
      ingredients: ["Paneer", "Yogurt", "Bell Pepper", "Spices"],
      image: "https://www.cookwithmanali.com/wp-content/uploads/2015/07/Restaurant-Style-Recipe-Paneer-Tikka.jpg",
    },
    {
      name: "Chole Bhature",
      category: "Main Course",
      cuisine: "Indian",
      foodType: "veg",
      price: 180,
      rating: 4.4,
      prepTime: "15 min",
      description: "Fluffy fried bread served with spicy chickpea curry.",
      ingredients: ["Chickpeas", "Flour", "Onion", "Spices"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSMu67HmCFKXeRLMvfmPk_ZpNAXuhT56g13T2YY2DGf6VlooVMEAwCeU_GX&s=10",
    },
    {
      name: "Paneer Butter Masala",
      category: "Curry",
      cuisine: "Indian",
      foodType: "veg",
      price: 290,
      rating: 4.6,
      prepTime: "18 min",
      description: "Cottage cheese cubes in a velvety, mildly spiced tomato gravy.",
      ingredients: ["Paneer", "Tomato", "Butter", "Cashew"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7i5zdKC2TS3fxIk0Pk3B7BIOSMpYWDiveedOfJhtYsYuOlLjuBJqigZus&s=10",
    },
    {
      name: "Tandoori Chicken",
      category: "Starter",
      cuisine: "Indian",
      foodType: "non-veg",
      price: 340,
      rating: 4.7,
      prepTime: "26 min",
      description: "Char-grilled chicken marinated overnight in yogurt and spices.",
      ingredients: ["Chicken", "Yogurt", "Tandoori Masala"],
      image: "https://sinfullyspicy.com/wp-content/uploads/2014/07/1200-by-1200-images-2.jpg",
    },
  ],
  "Golden Dragon": [
    {
      name: "Veg Hakka Noodles",
      category: "Noodles",
      cuisine: "Chinese",
      foodType: "veg",
      price: 190,
      rating: 4.3,
      prepTime: "16 min",
      description: "Stir-fried noodles tossed with crunchy vegetables and soy sauce.",
      ingredients: ["Noodles", "Cabbage", "Carrot", "Soy Sauce"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTkrrI2sWOd0l6KQRqChc08Qv5BAG0KGr1HcXIIYS8QpSnZp5e09dYmhw0&s=10",
    },
    {
      name: "Chilli Chicken",
      category: "Starter",
      cuisine: "Chinese",
      foodType: "non-veg",
      price: 280,
      rating: 4.6,
      prepTime: "20 min",
      description: "Crispy chicken tossed in a spicy, tangy chilli-garlic sauce.",
      ingredients: ["Chicken", "Bell Pepper", "Soy Sauce", "Chilli"],
      image: "https://static.toiimg.com/thumb/53094926.cms?width=1200&height=900",
    },
    {
      name: "Dim Sum Basket",
      category: "Starter",
      cuisine: "Chinese",
      foodType: "veg",
      price: 240,
      rating: 4.5,
      prepTime: "18 min",
      description: "Steamed dumplings filled with a savory vegetable medley.",
      ingredients: ["Flour", "Cabbage", "Mushroom", "Ginger"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThG7LAQJCSjAj6vUg8MKwilafWK6uGv_Sdy_sn5fMv9H7gnztlm5X4XW-a&s=10",
    },
    {
      name: "Spring Rolls",
      category: "Starter",
      cuisine: "Chinese",
      foodType: "veg",
      price: 170,
      rating: 4.3,
      prepTime: "12 min",
      description: "Crispy fried rolls stuffed with seasoned mixed vegetables.",
      ingredients: ["Flour Wrapper", "Cabbage", "Carrot"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS9KznWQAOD3ME38LdR8w-tO6yDi8HLnlUZhzm0D0JodA78NizoGsYihqsJ&s=10",
    },
  ],
  "Bella Italia": [
    {
      name: "Margherita Pizza",
      category: "Pizza",
      cuisine: "Italian",
      foodType: "veg",
      price: 350,
      rating: 4.7,
      prepTime: "22 min",
      description: "Classic wood-fired pizza with fresh mozzarella, basil, and tomato.",
      ingredients: ["Pizza Dough", "Mozzarella", "Tomato", "Basil"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQm5qVCa7ZPIh-NP3F_EaRYUfVdkDl4vpNluVabv0xrNA&s=10",
    },
    {
      name: "Chicken Alfredo Pasta",
      category: "Pasta",
      cuisine: "Italian",
      foodType: "non-veg",
      price: 420,
      rating: 4.6,
      prepTime: "24 min",
      description: "Creamy alfredo pasta loaded with grilled chicken and parmesan.",
      ingredients: ["Pasta", "Chicken", "Cream", "Parmesan"],
      image:
        "https://gimmedelicious.com/wp-content/uploads/2024/10/Skinny-Chicken-Broccoli-Alfredo-1-500x500.jpg",
    },
    {
      name: "Bruschetta",
      category: "Starter",
      cuisine: "Italian",
      foodType: "veg",
      price: 210,
      rating: 4.4,
      prepTime: "12 min",
      description: "Toasted bread topped with fresh tomato, garlic, and olive oil.",
      ingredients: ["Bread", "Tomato", "Garlic", "Olive Oil"],
      image: "https://cdn.loveandlemons.com/wp-content/uploads/2025/05/bruschetta.jpg",
    },
    {
      name: "Pepperoni Pizza",
      category: "Pizza",
      cuisine: "Italian",
      foodType: "non-veg",
      price: 390,
      rating: 4.7,
      prepTime: "22 min",
      description: "Wood-fired pizza piled high with spicy pepperoni and mozzarella.",
      ingredients: ["Pizza Dough", "Pepperoni", "Mozzarella"],
      image:
        "https://www.simplyrecipes.com/thmb/KE6iMblr3R2Db6oE8HdyVsFSj2A=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/__opt__aboutcom__coeus__resources__content_migration__simply_recipes__uploads__2019__09__easy-pepperoni-pizza-lead-3-1024x682-583b275444104ef189d693a64df625da.jpg",
    },
  ],
  "Burger Bunker": [
    {
      name: "Classic Cheeseburger",
      category: "Burger",
      cuisine: "Fast Food",
      foodType: "non-veg",
      price: 190,
      rating: 4.5,
      prepTime: "14 min",
      description: "Juicy beef patty with melted cheddar, lettuce, and house sauce.",
      ingredients: ["Beef Patty", "Cheddar", "Lettuce", "Bun"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTRqGaR_ibTT7e855cd4zG9-K6FN_rt9dpc1USbHaWYhVBEvcUzNPsmak&s=10",
    },
    {
      name: "Crispy Veg Burger",
      category: "Burger",
      cuisine: "Fast Food",
      foodType: "veg",
      price: 150,
      rating: 4.2,
      prepTime: "12 min",
      description: "Crunchy vegetable patty with fresh veggies and mayo.",
      ingredients: ["Veg Patty", "Lettuce", "Tomato", "Mayo"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHY8jgaWDVXAPkPmBocCOSQKFjnHOUED1cwa14NYOBBgAz430Cdige3io1&s=10",
    },
    {
      name: "Loaded French Fries",
      category: "Sides",
      cuisine: "Fast Food",
      foodType: "veg",
      price: 130,
      rating: 4.3,
      prepTime: "10 min",
      description: "Crispy fries topped with cheese sauce, jalapenos, and herbs.",
      ingredients: ["Potato", "Cheese Sauce", "Jalapeno"],
      image: "https://www.lanascooking.com/wp-content/uploads/2025/06/loaded-french-fries-1200-feature.jpg",
    },
  ],
  "Dosa Junction": [
    {
      name: "Masala Dosa",
      category: "Dosa",
      cuisine: "South Indian",
      foodType: "veg",
      price: 120,
      rating: 4.6,
      prepTime: "15 min",
      description: "Crispy rice crepe filled with spiced potato masala.",
      ingredients: ["Rice Batter", "Potato", "Mustard Seeds"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ0okTyHzA5oaaLRqIE2SIj4VfgACf59t2EWTjt2zHHEeEBfhrpB6QcY3Ld&s=10",
    },
    {
      name: "Idli Sambar",
      category: "Breakfast",
      cuisine: "South Indian",
      foodType: "veg",
      price: 90,
      rating: 4.5,
      prepTime: "10 min",
      description: "Soft steamed rice cakes served with lentil sambar and chutney.",
      ingredients: ["Rice", "Lentils", "Sambar", "Chutney"],
      image:
        "https://instamart-media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,h_960,w_960//InstamartAssets/Receipes/sambhar_idli.webp",
    },
    {
      name: "Chicken Chettinad",
      category: "Curry",
      cuisine: "South Indian",
      foodType: "non-veg",
      price: 310,
      rating: 4.6,
      prepTime: "25 min",
      description: "Fiery South Indian chicken curry with roasted spice blend.",
      ingredients: ["Chicken", "Coconut", "Chettinad Spices"],
      image: "https://swatisani.net/kitchen/wp-content/uploads/2015/10/IMG_9350.jpg",
    },
    {
      name: "Mysore Masala Dosa",
      category: "Dosa",
      cuisine: "South Indian",
      foodType: "veg",
      price: 140,
      rating: 4.7,
      prepTime: "16 min",
      description: "Spiced red chutney dosa with a crisp golden crust.",
      ingredients: ["Rice Batter", "Red Chutney", "Potato"],
      image:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZZIo2COz4mzV3iz3pPqBKoBXAK3d-Sttl_YSvEIXSsjo0zN60FZPZLpye&s=10",
    },
  ],
  "Sweet Tooth": [
    {
      name: "Gulab Jamun",
      category: "Dessert",
      cuisine: "Desserts",
      foodType: "veg",
      price: 110,
      rating: 4.8,
      prepTime: "8 min",
      description: "Soft milk-solid dumplings soaked in rose-scented sugar syrup.",
      ingredients: ["Milk Solids", "Sugar Syrup", "Cardamom"],
      image: "https://www.spiceupthecurry.com/wp-content/uploads/2020/08/gulab-jamun-recipe-2.jpg",
    },
    {
      name: "Chocolate Brownie",
      category: "Dessert",
      cuisine: "Desserts",
      foodType: "veg",
      price: 160,
      rating: 4.7,
      prepTime: "10 min",
      description: "Fudgy chocolate brownie served warm with a molten center.",
      ingredients: ["Chocolate", "Butter", "Flour", "Sugar"],
      image:
        "https://i.ytimg.com/vi/qdxqip0Bgt8/hq720.jpg?sqp=-oaymwEhCK4FEIIDSFryq4pxAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLCPjO2A80XRgLsPVseoe9Q8KzCccA",
    },
    {
      name: "Belgian Waffle",
      category: "Dessert",
      cuisine: "Desserts",
      foodType: "veg",
      price: 220,
      rating: 4.6,
      prepTime: "14 min",
      description: "Crisp golden waffle topped with berries and maple syrup.",
      ingredients: ["Flour", "Eggs", "Berries", "Maple Syrup"],
      image:
        "https://tastesbetterfromscratch.com/wp-content/uploads/2023/03/Belgian-Waffles26-Thumbnail-1-scaled.jpg",
    },
  ],
  "Taco Fiesta": [
    {
      name: "Veggie Tacos",
      category: "Tacos",
      cuisine: "Mexican",
      foodType: "veg",
      price: 240,
      rating: 4.3,
      prepTime: "16 min",
      description: "Soft tacos stuffed with beans, salsa, cheese, and guacamole.",
      ingredients: ["Tortilla", "Beans", "Salsa", "Guacamole"],
      image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Chicken Burrito Bowl",
      category: "Bowl",
      cuisine: "Mexican",
      foodType: "non-veg",
      price: 310,
      rating: 4.4,
      prepTime: "18 min",
      description: "Grilled chicken, rice, beans, and pico de gallo in a hearty bowl.",
      ingredients: ["Chicken", "Rice", "Beans", "Pico de Gallo"],
      image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
    },
  ],
  "Brew & Bite": [
    {
      name: "Iced Cafe Latte",
      category: "Beverage",
      cuisine: "Beverages",
      foodType: "veg",
      price: 160,
      rating: 4.2,
      prepTime: "8 min",
      description: "Chilled espresso shaken with milk over ice.",
      ingredients: ["Espresso", "Milk", "Ice"],
      image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80",
    },
    {
      name: "Mango Milkshake",
      category: "Beverage",
      cuisine: "Beverages",
      foodType: "veg",
      price: 140,
      rating: 4.5,
      prepTime: "7 min",
      description: "Thick Alphonso mango shake topped with cream.",
      ingredients: ["Mango", "Milk", "Sugar"],
      image: "/mango-milkshake-recipe.jpg"
    },
  ],
};

const seed = async () => {
  try {
    await connectDB();
    await Cart.deleteMany();
    await MenuItem.deleteMany();
    await Restaurant.deleteMany();

    const createdRestaurants = await Restaurant.insertMany(restaurants);
    const restaurantMap = {};
    createdRestaurants.forEach((r) => {
      restaurantMap[r.name] = r._id;
    });

    const menuDocs = [];
    Object.entries(menuByRestaurant).forEach(([restaurantName, items]) => {
      const restaurantId = restaurantMap[restaurantName];
      items.forEach((item) => {
        menuDocs.push({ ...item, restaurantId, isAvailable: true });
      });
    });

    await MenuItem.insertMany(menuDocs);
    console.log(`Seeded ${createdRestaurants.length} restaurants and ${menuDocs.length} menu items.`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

seed();
