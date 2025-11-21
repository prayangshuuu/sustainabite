// scripts/seed.js
// Simple JavaScript version of seed script for easier deployment
const { PrismaClient, Role } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Starting Super Seed...');

    // Clean up existing data to prevent duplicates and foreign key errors
    await prisma.consumptionLog.deleteMany();
    await prisma.inventoryItem.deleteMany();
    await prisma.imageUpload.deleteMany();
    await prisma.user.deleteMany();
    await prisma.foodReference.deleteMany();
    await prisma.resource.deleteMany();

    // Hash the password for security
    const hashedPassword = await bcrypt.hash('Pray@XL222', 10);

    // Create Admin User Pass: Pray@XL222
    const adminUser = await prisma.user.create({
        data: {
            email: 'admin@prayangshu.com',
            password: hashedPassword,
            fullName: 'Prayangshu Admin',
            role: Role.ADMIN,
            householdSize: 1,
            dietaryPref: 'None',
            budgetRange: 'High',
        },
    });
    console.log(`👤 Created Admin: ${adminUser.email}`);

    // Create Standard User
    const normalUser = await prisma.user.create({
        data: {
            email: 'user@prayangshu.com',
            password: hashedPassword,
            fullName: 'Prayangshu User',
            role: Role.USER,
            householdSize: 4,
            dietaryPref: 'Vegetarian',
            budgetRange: 'Medium',
        },
    });
    console.log(`👤 Created User: ${normalUser.email}`);

    // Seed Food References for common household items
    const foodItems = [
        { name: 'Milk (Whole)', category: 'Dairy', typicalExpiry: 7, costPerUnit: 1.50 },
        { name: 'Almond Milk', category: 'Dairy Alt', typicalExpiry: 14, costPerUnit: 2.50 },
        { name: 'Cheddar Cheese', category: 'Dairy', typicalExpiry: 30, costPerUnit: 4.00 },
        { name: 'Yogurt (Greek)', category: 'Dairy', typicalExpiry: 14, costPerUnit: 2.50 },
        { name: 'Eggs', category: 'Protein', typicalExpiry: 21, costPerUnit: 3.00 },
        { name: 'Chicken Breast', category: 'Protein', typicalExpiry: 3, costPerUnit: 5.50 },
        { name: 'Ground Beef', category: 'Protein', typicalExpiry: 2, costPerUnit: 6.00 },
        { name: 'Tofu', category: 'Protein', typicalExpiry: 14, costPerUnit: 2.00 },
        { name: 'Rice (Basmati)', category: 'Grain', typicalExpiry: 365, costPerUnit: 1.20 },
        { name: 'Pasta (Penne)', category: 'Grain', typicalExpiry: 365, costPerUnit: 1.00 },
        { name: 'Whole Wheat Bread', category: 'Grain', typicalExpiry: 5, costPerUnit: 2.50 },
        { name: 'Oats', category: 'Grain', typicalExpiry: 180, costPerUnit: 3.00 },
        { name: 'Quinoa', category: 'Grain', typicalExpiry: 365, costPerUnit: 4.00 },
        { name: 'Apples (Gala)', category: 'Fruit', typicalExpiry: 14, costPerUnit: 0.80 },
        { name: 'Bananas', category: 'Fruit', typicalExpiry: 5, costPerUnit: 0.50 },
        { name: 'Oranges', category: 'Fruit', typicalExpiry: 14, costPerUnit: 0.90 },
        { name: 'Berries (Mixed)', category: 'Fruit', typicalExpiry: 3, costPerUnit: 3.50 },
        { name: 'Carrots', category: 'Vegetable', typicalExpiry: 21, costPerUnit: 1.00 },
        { name: 'Spinach', category: 'Vegetable', typicalExpiry: 4, costPerUnit: 2.00 },
        { name: 'Potatoes', category: 'Vegetable', typicalExpiry: 30, costPerUnit: 1.50 },
        { name: 'Onions', category: 'Vegetable', typicalExpiry: 30, costPerUnit: 1.20 },
        { name: 'Broccoli', category: 'Vegetable', typicalExpiry: 5, costPerUnit: 1.80 },
        { name: 'Tomatoes', category: 'Vegetable', typicalExpiry: 7, costPerUnit: 1.80 },
        { name: 'Canned Beans', category: 'Canned', typicalExpiry: 730, costPerUnit: 0.90 },
        { name: 'Olive Oil', category: 'Pantry', typicalExpiry: 365, costPerUnit: 8.00 },
    ];

    await prisma.foodReference.createMany({ data: foodItems });
    console.log(`🍎 Seeded ${foodItems.length} Food Items`);

    // Seed Educational Resources and Tips
    const resources = [
        { title: 'How to Store Milk', description: 'Keep milk on the middle shelf, not the door, to keep the temperature stable.', category: 'Dairy', type: 'Tip' },
        { title: 'Revive Wilted Veggies', description: 'Soak carrots, celery, or lettuce in ice water for 15 mins to crunch them up.', category: 'Vegetable', type: 'Tip' },
        { title: 'Freezing Bread', description: 'Slice bread before freezing so you can just toast what you need.', category: 'Grain', type: 'Tip' },
        { title: 'Egg Freshness Test', description: 'Put egg in a bowl of water. If it sinks, it's good. If it floats, it's bad.', category: 'Protein', type: 'Tip' },
        { title: 'Meal Planning 101', description: 'Check your inventory first, then plan meals around what expires soonest.', category: 'Meal Planning', type: 'Article' },
        { title: 'Understanding Expiry Dates', description: 'Sell-by is for stores. Use-by is for safety. Best-by is for quality.', category: 'Education', type: 'Article' },
        { title: 'Composting Basics', description: 'How to start a simple bin at home for fruit peels and coffee grounds.', category: 'Waste Reduction', type: 'Video' },
        { title: 'Zero Waste Shopping', description: 'Bring your own bags and buy from bulk bins to reduce plastic waste.', category: 'Waste Reduction', type: 'Tip' },
        { title: 'Cooking with Scraps', description: 'Save onion skins, carrot peels, and celery ends to make vegetable stock.', category: 'Cooking', type: 'Recipe' },
        { title: 'Budget Protein Sources', description: 'Lentils, beans, and eggs are the cheapest forms of high quality protein.', category: 'Budget', type: 'Article' },
        { title: 'Storing Cheese', description: 'Wrap cheese in wax paper or parchment paper, not plastic wrap, to let it breathe.', category: 'Dairy', type: 'Tip' },
        { title: 'Banana Hacks', description: 'Peel and freeze brown bananas. They are perfect for baking or smoothies later.', category: 'Fruit', type: 'Tip' },
        { title: 'Pantry Organization', description: 'FIFO Method: First In, First Out. Put new groceries behind the old ones.', category: 'Storage', type: 'Method' },
        { title: 'Leftover Lasagna', description: 'Turn leftover roasted veggies into a frittata or pasta sauce.', category: 'Cooking', type: 'Recipe' },
        { title: 'Local Food Banks', description: 'Find your nearest food bank to donate non-perishable items you won't use.', category: 'Community', type: 'Link' },
        { title: 'Meat Storage', description: 'Store raw meat on the bottom shelf to prevent juices dripping on other food.', category: 'Storage', type: 'Tip' },
        { title: 'Regrow Scallions', description: 'Put the white roots of green onions in water, and they will grow back endlessly.', category: 'Gardening', type: 'Activity' },
        { title: 'Pickling 101', description: 'Extend the life of cucumbers and onions by pickling them in vinegar and sugar.', category: 'Preservation', type: 'Recipe' },
        { title: 'Smart Shopping List', description: 'Stick to a list to avoid impulse buys that often result in food waste.', category: 'Budget', type: 'Tip' },
        { title: 'Understanding Portions', description: 'Cooking the right amount prevents having too many leftovers that go bad.', category: 'Meal Planning', type: 'Article' },
    ];

    await prisma.resource.createMany({ data: resources });
    console.log(`📚 Seeded ${resources.length} Resources`);

    console.log('✅ Super Seeding completed!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

