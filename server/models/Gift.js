const { Schema, model } = require("mongoose");

// A Gift is either a catalog item (catalog: true) that mothers pick from,
// or a copy of one that lives on a single wishlist (catalog: false).
// Only wishlist copies can be marked as purchased.
const giftSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
  },
  catalog: {
    type: Boolean,
    default: false,
  },
  purchased: {
    type: Boolean,
    default: false,
  },
  purchasedBy: {
    type: Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});

const Gift = model("Gift", giftSchema);

module.exports = Gift;
