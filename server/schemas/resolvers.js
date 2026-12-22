const { AuthenticationError, ForbiddenError, UserInputError } = require("apollo-server-express");
const { User, Gift, Wishlist } = require("../models")
const { signToken } = require("../utils/auth");

// --- helpers --------------------------------------------------------------

const requireLogin = (context) => {
  if (!context.user) {
    throw new AuthenticationError("You need to be logged in!");
  }
  return context.user;
};

const sameId = (a, b) => a != null && b != null && String(a) === String(b);

// Throws unless the logged-in user owns the wishlist.
const requireWishlistOwner = async (wishlistId, context) => {
  const me = requireLogin(context);
  const owner = await User.findOne({ _id: me._id, userWishlists: wishlistId });
  if (!owner) {
    throw new ForbiddenError("You can only change your own wishlists.");
  }
  return owner;
};

// --- resolvers ------------------------------------------------------------

const resolvers = {
  // Field-level privacy rules
  User: {
    email: (user, args, context) =>
      context.user && sameId(context.user._id, user._id) ? user.email : null,
  },
  Gift: {
    purchasedBy: (gift, args, context) =>
      context.user && sameId(context.user._id, gift.purchasedBy) ? gift.purchasedBy : null,
  },

  Query: {
    me: async (parent, args, context) => {
      if (context.user) {
        const userData = await User.findOne({ _id: context.user._id })
          .select("-__v -password")
          .populate({ path: 'userWishlists', populate: { path: 'presents' } });

        return userData;
      }

      throw new AuthenticationError("Not logged in");
    },

    // queries a single user, must provide User _id
    userInfo: async (parent, { _id }) => {
      return User
        .findOne({ _id })
        .select('-__v -password')
        .populate({ path: 'userWishlists', populate: { path: 'presents' } });
    },

    // queries all users (logged-in users only)
    users: async (parent, args, context) => {
      requireLogin(context);
      return User
        .find()
        .select('-__v -password')
        .populate({ path: 'userWishlists', populate: { path: 'presents' } });
    },

    // queries the gift catalog that mothers pick from
    bgifts: async () => {
      return Gift.find({ catalog: true });
    },

    // queries one specific gift, must provide Gift _id
    bgift: async (parent, { _id }) => {
      return Gift.findOne({ _id });
    },

    // queries all wishlists
    userWishlists: async () => {
      return Wishlist.find()
        .select('-__v')
        .populate('presents');
    },

    // queries one wishlist, must provide Wishlist _id
    userWishlist: async (parent, { _id }) => {
      return Wishlist.findOne({ _id })
        .select('-__v')
        .populate('presents');
    }
  },

  Mutation: {
    // Creates a new user
    addUser: async (parent, { username, email, password, mother }) => {
      const user = await User.create({ username, email, password, mother: mother === true });
      const token = signToken(user);

      return { token, user };
    },

    // Logs a user in
    login: async (parent, { email, password }) => {
      const user = await User.findOne({ email });

      if (!user) {
        throw new AuthenticationError("Incorrect credentials");
      }

      const correctPw = await user.isCorrectPassword(password);

      if (!correctPw) {
        throw new AuthenticationError("Incorrect credentials");
      }

      const token = signToken(user);
      return { token, user };
    },

    // Adds a new Wishlist to the logged-in mother's account
    addWishlist: async (parent, { title, description, gender }, context) => {
      const me = requireLogin(context);
      const user = await User.findById(me._id);

      if (!user || !user.mother) {
        throw new ForbiddenError("Only expecting mothers can create wishlists.");
      }

      const userWishlist = await Wishlist.create({ title, description, gender });

      return User.findByIdAndUpdate(
        me._id,
        { $push: { userWishlists: userWishlist._id } },
        { new: true }
      );
    },

    // Removes one of your own wishlists and the gifts on it
    removeWishlist: async (parent, { wishlistId }, context) => {
      const owner = await requireWishlistOwner(wishlistId, context);

      const wishlist = await Wishlist.findByIdAndDelete(wishlistId);
      if (wishlist) {
        await Gift.deleteMany({ _id: { $in: wishlist.presents }, catalog: { $ne: true } });
      }

      return User.findByIdAndUpdate(
        owner._id,
        { $pull: { userWishlists: wishlistId } },
        { new: true }
      );
    },

    // Adds a gift to one of your own wishlists
    saveGift: async (parent, { wishlistId, title, description, image }, context) => {
      await requireWishlistOwner(wishlistId, context);

      const present = await Gift.create({ title, description, image, catalog: false });

      return Wishlist.findByIdAndUpdate(
        wishlistId,
        { $push: { presents: present._id } },
        { new: true }
      ).populate('presents');
    },

    // Removes a gift from one of your own wishlists
    removeGift: async (parent, { GiftId }, context) => {
      requireLogin(context);

      const wishlist = await Wishlist.findOne({ presents: GiftId });
      if (!wishlist) {
        throw new UserInputError("That gift isn't on a wishlist.");
      }
      await requireWishlistOwner(wishlist._id, context);

      await Gift.deleteOne({ _id: GiftId, catalog: { $ne: true } });

      return Wishlist.findByIdAndUpdate(
        wishlist._id,
        { $pull: { presents: GiftId } },
        { new: true }
      ).populate('presents');
    },

    // A gifter marks a gift as bought, or un-marks one they marked themselves
    togglePurchased: async (parent, { giftId }, context) => {
      const me = requireLogin(context);

      const gift = await Gift.findById(giftId);
      const wishlist = gift && await Wishlist.findOne({ presents: giftId });
      if (!gift || !wishlist) {
        throw new UserInputError("That gift isn't on a wishlist.");
      }

      const isOwner = await User.exists({ _id: me._id, userWishlists: wishlist._id });
      if (isOwner) {
        throw new ForbiddenError("You can't mark gifts on your own wishlist as purchased.");
      }

      if (gift.purchased && !sameId(gift.purchasedBy, me._id)) {
        throw new ForbiddenError("Someone else has already bought this gift.");
      }

      gift.purchased = !gift.purchased;
      gift.purchasedBy = gift.purchased ? me._id : null;
      await gift.save();

      return gift;
    },
  },
};

module.exports = resolvers;
