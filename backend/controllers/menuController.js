const mongoose = require("mongoose");
const MenuItem = require("../models/MenuItem");
const Restaurant = require("../models/Restaurant");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

const toMenuItem = (item) => {
  const restaurant = item.restaurantId && item.restaurantId.name ? item.restaurantId : null;
  const restaurantName = restaurant ? restaurant.name : item.restaurantName || "";
  const restaurantObjId = restaurant ? restaurant._id : item.restaurantId;

  return {
    id: item._id,
    _id: item._id,
    restaurantId: restaurantObjId,
    name: item.name,
    image: item.image,
    img: item.image,
    description: item.description,
    desc: item.description,
    price: item.price,
    category: item.foodType,
    dishCategory: item.category,
    cuisine: item.cuisine,
    foodType: item.foodType,
    rating: item.rating,
    isAvailable: item.isAvailable,
    prepTime: item.prepTime,
    ingredients: item.ingredients || [],
    restaurant: restaurantName,
  };
};

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildMenuFilter = async (query) => {
  const filter = {};

  if (query.foodType && query.foodType !== "all") {
    filter.foodType = String(query.foodType).toLowerCase();
  }

  if (query.category && query.category !== "all") {
    const value = String(query.category);
    if (value.toLowerCase() === "veg" || value.toLowerCase() === "non-veg") {
      filter.foodType = value.toLowerCase();
    } else {
      filter.category = new RegExp(`^${escapeRegex(value)}$`, "i");
    }
  }

  if (query.cuisine && query.cuisine !== "all") {
    filter.cuisine = new RegExp(`^${escapeRegex(query.cuisine)}$`, "i");
  }

  if (query.restaurantId) {
    if (!mongoose.isValidObjectId(query.restaurantId)) {
      throw new AppError("Invalid MongoDB ID", 400);
    }
    filter.restaurantId = query.restaurantId;
  }

  if (query.isAvailable !== undefined) {
    filter.isAvailable = query.isAvailable === "true" || query.isAvailable === true;
  }

  const minPrice = query.minPrice !== undefined ? Number(query.minPrice) : undefined;
  const maxPrice = query.maxPrice !== undefined ? Number(query.maxPrice) : undefined;
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) {
      if (Number.isNaN(minPrice)) throw new AppError("minPrice must be a number", 400);
      filter.price.$gte = minPrice;
    }
    if (maxPrice !== undefined) {
      if (Number.isNaN(maxPrice)) throw new AppError("maxPrice must be a number", 400);
      filter.price.$lte = maxPrice;
    }
  }

  if (query.search) {
    const search = String(query.search).trim();
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      const matchedRestaurants = await Restaurant.find({ name: rx }).select("_id");
      filter.$or = [
        { name: rx },
        { description: rx },
        { cuisine: rx },
        { category: rx },
        { restaurantId: { $in: matchedRestaurants.map((r) => r._id) } },
      ];
    }
  }

  return filter;
};

const getMenuItems = asyncHandler(async (req, res) => {
  const filter = await buildMenuFilter(req.query);
  const items = await MenuItem.find(filter)
    .populate("restaurantId", "name")
    .sort({ rating: -1, name: 1 });

  const data = items.map(toMenuItem);
  res.status(200).json({ success: true, count: data.length, data });
});

const getMenuItemById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const item = await MenuItem.findById(req.params.id).populate("restaurantId", "name");
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }
  res.status(200).json({ success: true, data: toMenuItem(item) });
});

const getMenuByRestaurant = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.restaurantId)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const restaurant = await Restaurant.findById(req.params.restaurantId);
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }
  const filter = await buildMenuFilter({ ...req.query, restaurantId: req.params.restaurantId });
  const items = await MenuItem.find(filter).populate("restaurantId", "name").sort({ name: 1 });
  const data = items.map(toMenuItem);
  res.status(200).json({ success: true, count: data.length, data });
});

const createMenuItem = asyncHandler(async (req, res) => {
  const { restaurantId, name, image, price, category, cuisine, foodType } = req.body;
  if (!restaurantId || !name || !image || price === undefined || !category || !cuisine || !foodType) {
    throw new AppError(
      "Please provide restaurantId, name, image, price, category, cuisine, and foodType",
      400
    );
  }
  if (!mongoose.isValidObjectId(restaurantId)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const restaurant = await Restaurant.findById(restaurantId);
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }
  const item = await MenuItem.create(req.body);
  const populated = await item.populate("restaurantId", "name");
  res.status(201).json({ success: true, data: toMenuItem(populated) });
});

const updateMenuItem = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  if (req.body.restaurantId) {
    if (!mongoose.isValidObjectId(req.body.restaurantId)) {
      throw new AppError("Invalid MongoDB ID", 400);
    }
    const restaurant = await Restaurant.findById(req.body.restaurantId);
    if (!restaurant) {
      throw new AppError("Restaurant not found", 404);
    }
  }
  const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("restaurantId", "name");
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }
  res.status(200).json({ success: true, data: toMenuItem(item) });
});

const deleteMenuItem = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) {
    throw new AppError("Menu item not found", 404);
  }
  res.status(200).json({ success: true, message: "Menu item deleted", data: toMenuItem(item) });
});

module.exports = {
  getMenuItems,
  getMenuItemById,
  getMenuByRestaurant,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
};
