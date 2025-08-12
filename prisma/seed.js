const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcrypt')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // Clear existing data
  await prisma.order.deleteMany()
  await prisma.listing.deleteMany()
  await prisma.user.deleteMany()

  console.log('🧹 Cleared existing data')

  // Create dummy users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john@example.com',
        name: 'John Doe',
        password: await bcrypt.hash('password123', 10),
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane@example.com',
        name: 'Jane Smith',
        password: await bcrypt.hash('password123', 10),
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike@example.com',
        name: 'Mike Johnson',
        password: await bcrypt.hash('password123', 10),
      },
    }),
    prisma.user.create({
      data: {
        email: 'sarah@example.com',
        name: 'Sarah Wilson',
        password: await bcrypt.hash('password123', 10),
      },
    }),
  ])

  console.log('👥 Created users')

  // Create dummy listings
  const listings = await Promise.all([
    prisma.listing.create({
      data: {
        title: 'iPhone 14 Pro - Excellent Condition',
        description: 'Like new iPhone 14 Pro, 256GB, Space Black. Includes original box and accessories. No scratches or damage.',
        price: 899.99,
        imageUrl: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop',
        category: 'Electronics',
        userId: users[0].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'MacBook Air M2 - 2023 Model',
        description: 'Perfect condition MacBook Air with M2 chip, 8GB RAM, 256GB SSD. Comes with charger and protective case.',
        price: 1099.99,
        imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop',
        category: 'Electronics',
        userId: users[0].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Nike Air Jordan 1 Retro High',
        description: 'Authentic Nike Air Jordan 1 Retro High OG, size 10.5, Chicago colorway. Worn only a few times.',
        price: 299.99,
        imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
        category: 'Fashion',
        userId: users[1].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Vintage Rolex Submariner',
        description: 'Classic Rolex Submariner from 1985, excellent condition with original bracelet. Serviced recently.',
        price: 8500.00,
        imageUrl: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&h=500&fit=crop',
        category: 'Luxury',
        userId: users[1].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Sony WH-1000XM4 Headphones',
        description: 'Premium noise-canceling headphones in perfect condition. Includes carrying case and all accessories.',
        price: 249.99,
        imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
        category: 'Electronics',
        userId: users[2].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Leather Jacket - Genuine Leather',
        description: 'High-quality genuine leather jacket, size M. Classic black color, perfect for any occasion.',
        price: 199.99,
        imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&h=500&fit=crop',
        category: 'Fashion',
        userId: users[2].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Gaming PC - RTX 4070, Ryzen 7',
        description: 'High-end gaming PC with RTX 4070, Ryzen 7 7700X, 32GB RAM, 1TB NVMe SSD. Runs everything at max settings.',
        price: 1499.99,
        imageUrl: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=500&h=500&fit=crop',
        category: 'Electronics',
        userId: users[3].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Diamond Ring - 2 Carat',
        description: 'Beautiful 2-carat diamond ring in white gold setting. Perfect for engagement or special occasions.',
        price: 12000.00,
        imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&h=500&fit=crop',
        category: 'Luxury',
        userId: users[3].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Canon EOS R5 Camera',
        description: 'Professional mirrorless camera with 45MP sensor, 8K video capability. Includes 24-70mm f/2.8 lens.',
        price: 3999.99,
        imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=500&h=500&fit=crop',
        category: 'Electronics',
        userId: users[0].id,
      },
    }),
    prisma.listing.create({
      data: {
        title: 'Hermès Birkin Bag',
        description: 'Authentic Hermès Birkin 30cm in black Togo leather with gold hardware. Excellent condition.',
        price: 15000.00,
        imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&h=500&fit=crop',
        category: 'Luxury',
        userId: users[1].id,
      },
    }),
  ])

  console.log('📦 Created listings')

  // Create dummy orders
  const orders = await Promise.all([
    prisma.order.create({
      data: {
        userId: users[1].id,
        listingId: listings[0].id, // iPhone
        status: 'PAID',
        priceAtOrder: 899.99,
        quantity: 1,
      },
    }),
    prisma.order.create({
      data: {
        userId: users[2].id,
        listingId: listings[2].id, // Nike Shoes
        status: 'RESERVED',
        priceAtOrder: 299.99,
        quantity: 1,
      },
    }),
    prisma.order.create({
      data: {
        userId: users[3].id,
        listingId: listings[4].id, // Sony Headphones
        status: 'PENDING',
        priceAtOrder: 249.99,
        quantity: 1,
      },
    }),
    prisma.order.create({
      data: {
        userId: users[0].id,
        listingId: listings[7].id, // Diamond Ring
        status: 'CANCELLED',
        priceAtOrder: 12000.00,
        quantity: 1,
      },
    }),
  ])

  console.log('🛒 Created orders')

  console.log('✅ Database seeded successfully!')
  console.log(`📊 Created ${users.length} users, ${listings.length} listings, and ${orders.length} orders`)
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  }) 