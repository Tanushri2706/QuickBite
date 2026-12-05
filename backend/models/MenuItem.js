const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    restaurantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: [true, "restaurantId is required"],
    },
    name: { type: String, required: [true, "Item name is required"], trim: true },
    image: { type: String, required: [true, "Item image is required"], trim: true },
    description: { type: String, default: "", trim: true },
    price: { type: Number, required: [true, "Price is required"], min: [0, "Price cannot be negative"] },
    category: { type: String, required: [true, "Category is required"], trim: true },
    cuisine: { type: String, required: [true, "Cuisine is required"], trim: true },
    foodType: {
      type: String,
      required: [true, "foodType is required"],
      enum: {
        values: ["veg", "non-veg"],
        message: "foodType must be veg or non-veg",
      },
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    isAvailable: { type: Boolean, default: true },
    prepTime: { type: String, default: "15 min" },
    ingredients: { type: [String], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
