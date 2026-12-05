const mongoose = require("mongoose");
const Restaurant = require("../models/Restaurant");
const { asyncHandler, AppError } = require("../middleware/errorHandler");

const toRestaurant = (r) => ({
  id: r._id,
  _id: r._id,
  name: r.name,
  image: r.image,
  img: r.image,
  description: r.description,
  cuisine: r.cuisine,
  rating: r.rating,
  deliveryTime: r.deliveryTime,
  time: r.deliveryTime,
  address: r.address,
  isOpen: r.isOpen,
  startingPrice: r.startingPrice,
  price: r.startingPrice,
});

const getRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find().sort({ rating: -1, name: 1 });
  res.status(200).json({ success: true, count: restaurants.length, data: restaurants.map(toRestaurant) });
});

const getRestaurantById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }
  res.status(200).json({ success: true, data: toRestaurant(restaurant) });
});

const createRestaurant = asyncHandler(async (req, res) => {
  const { name, image, cuisine, deliveryTime } = req.body;
  if (!name || !image || !cuisine || !deliveryTime) {
    throw new AppError("Please provide name, image, cuisine, and deliveryTime", 400);
  }
  const restaurant = await Restaurant.create(req.body);
  res.status(201).json({ success: true, data: toRestaurant(restaurant) });
});

const updateRestaurant = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }
  res.status(200).json({ success: true, data: toRestaurant(restaurant) });
});

const deleteRestaurant = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError("Invalid MongoDB ID", 400);
  }
  const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
  if (!restaurant) {
    throw new AppError("Restaurant not found", 404);
  }
  res.status(200).json({ success: true, message: "Restaurant deleted", data: toRestaurant(restaurant) });
});

module.exports = {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
};
