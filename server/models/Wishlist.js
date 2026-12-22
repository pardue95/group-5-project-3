const { Schema, model } = require("mongoose");
const dateFormat = require('../utils/dateFormat');

const wishlistSchema = new Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        gender: {
            type: String,
        },
        presents: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Gift',
                default: []
            }
        ],
        created: {
            type: Date,
            default: Date.now,
            get: timestamp => dateFormat(timestamp)
        },
    },
    {
        toJSON: {
            virtuals: true
        }
    }
);

// total number of gifts on the wishlist
wishlistSchema.virtual("presentCount").get(function () {
    return this.presents.length;
});

// number of gifts nobody has bought yet (needs `presents` to be populated)
wishlistSchema.virtual("unpurchasedCount").get(function () {
    return this.presents.filter((gift) => gift && gift.purchased !== true).length;
});

const Wishlist = model('Wishlist', wishlistSchema);

module.exports = Wishlist;