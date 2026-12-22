require('dotenv').config();
const faker = require('faker');

const db = require('../config/connection');
const { Gift, User, Wishlist } = require('../models');

// Every seeded account uses this password so you can log in as any of them.
const SEED_PASSWORD = process.env.SEED_PASSWORD || 'password123';

const seed = async () => {
    // Delete existing data
    await Gift.deleteMany({});
    await User.deleteMany({});
    await Wishlist.deleteMany({});

    // Gift catalog that mothers pick from
    const catalogData = [];
    for (let i = 0; i < 100; i++) {
        catalogData.push({
            title: faker.commerce.productName(),
            description: faker.lorem.sentence(),
            image: faker.image.imageUrl(),
            catalog: true,
        });
    }
    const catalog = await Gift.insertMany(catalogData);
    console.log(`${catalog.length} catalog gifts created`);

    // Users: the first half are expecting mothers, the rest are gifters.
    // User.create runs the password-hashing hook, so these accounts can log in.
    const users = [];
    for (let i = 0; i < 20; i++) {
        const username = `${faker.internet.userName()}${i}`;
        users.push(await User.create({
            username,
            email: faker.internet.email(username).toLowerCase(),
            password: SEED_PASSWORD,
            mother: i < 10,
        }));
    }
    console.log(`${users.length} users created (10 mothers, 10 gifters)`);

    // One wishlist per mother, each holding its own copies of catalog gifts
    for (const [index, mother] of users.filter((u) => u.mother).entries()) {
        const picks = faker.helpers.shuffle([...catalog]).slice(0, 3 + Math.floor(Math.random() * 8));
        const presents = await Gift.insertMany(picks.map(({ title, description, image }) => ({
            title, description, image, catalog: false,
        })));

        const wishlist = await Wishlist.create({
            title: faker.lorem.words(),
            description: faker.lorem.sentence(),
            gender: ['Girl', 'Boy', 'N/A'][index % 3],
            presents: presents.map((gift) => gift._id),
        });

        mother.userWishlists.push(wishlist._id);
        await mother.save();
    }
    console.log('Wishlists created');

    console.log(`\nLog in as a mother: ${users[0].email}`);
    console.log(`Log in as a gifter: ${users[10].email}`);
    console.log(`Password for every seeded account: ${SEED_PASSWORD}`);
};

db.once('open', async () => {
    try {
        await seed();
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
});
