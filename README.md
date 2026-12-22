
# FULLfill (Baby Shower Gift Registry)
Final Project (MERN) for UT-Code-camp. 3-2-22
# Table of Contents

- [Description](#description)

- [Installation](#installation)

- [Usage](#usage)

- [Future](#future)

- [Features](#features)

- [Contributors](#contributors)

- [Images](#images)

- [Links](#links)

## Description
An interactive online database which publicly displays expecting mother's wishlists.  Other users can then login and interact with the wishlist, signifying whether or not each gift has been purchased already.  Using the capabilities of react, when an item has been clicked as purchased, it instantly updates the database, displaying to other potential gifters that this item has already been purchased.

## Installation 
* Clone the [github repo](https://github.com/pardue95/group-5-project-3) to your machine.  
* You need a MongoDB database: either MongoDB running on your machine, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) database.
* Copy `server/.env.example` to `server/.env` and fill it in. `JWT_SECRET` should be a long random string; `MONGODB_URI` points at your database.
* From the command line install the necessary dependencies by entering `npm install`.  
* Optionally, seed the database with `npm run seed`. It creates 10 expecting mothers (each with a wishlist) and 10 gifters, prints one login of each kind, and gives every seeded account the password `password123` (or `SEED_PASSWORD` from `.env`).
* Finally type in the command `npm run develop` and the page will then display on the default web browser.
* The old Heroku deployment is no longer online.

## Usage
* When the user signs up for the service on the signup page, they are prompted to input whether or not they are an expecting mother or a potential gifter.  
* Once the user is signed in, an expecting mother can create a public wishlist using the provided items that we have supplied in the initial code.  
* Gifters can view the public wishlists and click a gift to mark it as purchased, so other gifters don't buy it too. Only the gifter who marked a gift can un-mark it, and mothers can see which of their gifts have been bought.

## Future 
* Plans to use outside APIs such as Amazon or Ebay to provide links and photographs of the products to be displayed on the expecting mother's wishlists.  
* Plans to create a prompt to allow the expecting mother to input the emails of her party guests so they can be invited to the website. 
* Plans to give the expecting mothers more privacy control with their wishlists i.e. public, private, friends etc.  
* Plans to integrate facebook friends and other social network connections, as well as emails and phone contacts, so the user can easily and rapidly send wishlist invites.  
* Plans to integrate push notifications based on the amount of gifts that have been purchased, e.g. "Your wishlist is 50% fulfilled, would you like to invite more people?" or "Congrats, your wishlist is completely fulfilled, would you like to add more gifts?"

## Features

* [JavaScript]
* [React]
* [Chakra]
* [Node.js]
* [GraphQL]
* [Apollo]
* [Mongoose]
* [Heroku]

## Contributors
* [pardue95](https://www.github.com/pardue95)
* [DianeTritchler](https://www.github.com/dianetritchler)
* [kanellakise](https://www.github.com/kanellakise)
* [JoNoC0](https://www.github.com/JoNoC0)
* [chase-risinger](https://www.github.com/chase-risinger)
* [warrenrobert127](https://github.com/warrenrobert127)



## Images
![screenshot of deployed app](client/src/images/screen-shot-3.png?raw=true "Screenshot of deployed app")
![screenshot #2 of deployed app](client/src/images/screen-shot-4.png?raw=true "Screenshot #2 of deployed app")
![screenshot of command line](client/src/images/screen-shot-2.png?raw=true "Screenshot of command line")


## Links
* github: https://github.com/pardue95/group-5-project-3
* heroku: https://fullfillbabyregistry.herokuapp.com/
