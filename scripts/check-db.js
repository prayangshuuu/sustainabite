// scripts/check-db.js
// Quick script to check if database is seeded
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabase() {
    try {
        console.log('🔍 Checking database...\n');
        
        // Check users
        const userCount = await prisma.user.count();
        console.log(`👤 Users in database: ${userCount}`);
        
        if (userCount === 0) {
            console.log('⚠️  WARNING: No users found! Database needs to be seeded.');
            console.log('   Run: npm run prisma:seed\n');
        } else {
            const users = await prisma.user.findMany({
                select: { email: true, role: true, fullName: true }
            });
            console.log('   Users:');
            users.forEach(u => {
                console.log(`   - ${u.email} (${u.role}) - ${u.fullName}`);
            });
        }
        
        // Check food references
        const foodCount = await prisma.foodReference.count();
        console.log(`\n🍎 Food items in database: ${foodCount}`);
        
        // Check resources
        const resourceCount = await prisma.resource.count();
        console.log(`📚 Resources in database: ${resourceCount}`);
        
        if (userCount === 0 || foodCount === 0 || resourceCount === 0) {
            console.log('\n❌ Database is not fully seeded!');
            console.log('   Run: npm run prisma:seed');
            process.exit(1);
        } else {
            console.log('\n✅ Database is properly seeded!');
        }
        
    } catch (error) {
        console.error('❌ Database connection error:', error.message);
        console.error('   Check your DATABASE_URL environment variable');
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

checkDatabase();

