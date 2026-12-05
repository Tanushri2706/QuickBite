const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Restaurant name is required"], trim: true },
    image: { type: String, required: [true, "Restaurant image is required"], trim: true },
    description: { type: String, default: "", trim: true },
    cuisine: { type: String, required: [true, "Cuisine is required"], trim: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    deliveryTime: { type: String, required: [true, "Delivery time is required"], trim: true },
    address: { type: String, default: "", trim: true },
    isOpen: { type: Boolean, default: true },
    startingPrice: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Restaurant", restaurantSchema);
