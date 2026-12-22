const { gql } = require("apollo-server-express");

const typeDefs = gql`
  type User {
    _id: ID
    username: String
    # only returned when you ask about yourself
    email: String
    userWishlists: [Wishlist]
    mother: Boolean
  }

  type Gift {
    _id: ID
    description: String
    image: String
    title: String
    purchased: Boolean
    # only returned to the person who marked the gift as purchased
    purchasedBy: ID
  }

  type Wishlist {
    _id: ID
    title: String
    description: String
    gender: String
    presentCount: Int
    unpurchasedCount: Int
    presents: [Gift]
    created: String
  }

  type Auth {
    token: ID!
    user: User
  }

  input GiftInput {
    description: String
    image: String
    title: String
  }

  type Query {
    me: User
    userInfo(_id: ID!): User
    users: [User]
    userWishlists: [Wishlist]
    userWishlist(_id: ID!): Wishlist
    bgift(_id: ID!): Gift
    bgifts: [Gift]
  }

  type Mutation {
    login(email: String!, password: String!): Auth
    addUser(username: String!, email: String!, password: String!, mother: Boolean): Auth
    addWishlist(title: String!, description: String!, gender: String!): User
    removeWishlist(wishlistId: ID!): User
    saveGift(wishlistId: ID!, title: String!, description: String!, image: String!): Wishlist
    removeGift(GiftId: ID!): Wishlist
    togglePurchased(giftId: ID!): Gift
  }
`;

module.exports = typeDefs;
