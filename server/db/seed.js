import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding RentEase database...');

  // 1. Internal Fleet Vendor
  const vendor = await prisma.vendor.upsert({
    where: { id: 'rentease-internal-fleet' },
    update: {},
    create: {
      id: 'rentease-internal-fleet',
      name: 'RentEase Direct Fleet',
      contactEmail: 'ops@rentease.in',
      isInternal: true,
    },
  });

  // 2. Demo Admin & Demo User
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@rentease.in' },
    update: {},
    create: {
      name: 'RentEase Admin',
      email: 'admin@rentease.in',
      phone: '9876543210',
      passwordHash: adminPassword,
      role: 'ADMIN',
      kycStatus: 'APPROVED',
    },
  });

  await prisma.user.upsert({
    where: { email: 'rahul@example.com' },
    update: {},
    create: {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      phone: '9876501234',
      passwordHash: userPassword,
      role: 'USER',
      kycStatus: 'PENDING',
    },
  });

  // 3. Big Indian Cities
  const cityData = [
    { name: 'Bengaluru', slug: 'bengaluru', state: 'Karnataka', deliverySlaHours: 48 },
    { name: 'Mumbai', slug: 'mumbai', state: 'Maharashtra', deliverySlaHours: 72 },
    { name: 'Delhi-NCR', slug: 'delhi-ncr', state: 'Delhi', deliverySlaHours: 72 },
    { name: 'Hyderabad', slug: 'hyderabad', state: 'Telangana', deliverySlaHours: 48 },
    { name: 'Pune', slug: 'pune', state: 'Maharashtra', deliverySlaHours: 72 },
  ];

  const cities = [];
  for (const c of cityData) {
    const city = await prisma.city.upsert({
      where: { slug: c.slug },
      update: c,
      create: c,
    });
    cities.push(city);
  }

  // 4. Categories
  const furnitureCat = await prisma.category.upsert({
    where: { slug: 'furniture' },
    update: {},
    create: { name: 'Furniture', slug: 'furniture', type: 'FURNITURE' },
  });

  const applianceCat = await prisma.category.upsert({
    where: { slug: 'appliances' },
    update: {},
    create: { name: 'Appliances', slug: 'appliances', type: 'APPLIANCE' },
  });

  // 5. Products with INR Tenure Plans (images left empty to add later)
  const products = [
    {
      title: 'Aurora Queen Bed with Storage',
      slug: 'aurora-queen-bed-storage',
      description: 'Engineered wood queen-size bed with hydraulic under-bed storage.',
      categoryId: furnitureCat.id,
      images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 1999,
      specs: { size: 'Queen (78 x 60 in)', material: 'Engineered Wood', storage: 'Yes' },
      tenures: [
        { months: 3, monthlyRent: 1099 },
        { months: 6, monthlyRent: 899 },
        { months: 12, monthlyRent: 749 },
        { months: 24, monthlyRent: 649 },
      ],
    },
    {
      title: 'Felix 3-Seater Fabric Sofa',
      slug: 'felix-3-seater-sofa',
      description: 'Plush 3-seater living room sofa with solid wood frame and removable cushions.',
      categoryId: furnitureCat.id,
      images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 2499,
      specs: { seating: '3 Persons', upholstery: 'Polyester Fabric', frame: 'Solid Wood' },
      tenures: [
        { months: 3, monthlyRent: 1299 },
        { months: 6, monthlyRent: 1099 },
        { months: 12, monthlyRent: 899 },
        { months: 24, monthlyRent: 799 },
      ],
    },
    {
      title: 'Stuart Work-From-Home Study Desk',
      slug: 'stuart-wfh-study-desk',
      description: 'Compact ergonomic desk ideal for laptops, dual monitors, and student setups.',
      categoryId: furnitureCat.id,
      images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 799,
      specs: { dimensions: '48 x 24 x 30 in', material: 'Sheesham & Metal' },
      tenures: [
        { months: 3, monthlyRent: 449 },
        { months: 6, monthlyRent: 379 },
        { months: 12, monthlyRent: 299 },
        { months: 24, monthlyRent: 249 },
      ],
    },
    {
      title: '2-Door Wardrobe with Mirror',
      slug: 'two-door-wardrobe-mirror',
      description: 'Spacious 2-door wardrobe with hanging rod, shelves, and full-length mirror.',
      categoryId: furnitureCat.id,
      images: ['https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 1499,
      specs: { doors: 2, height: '72 in', lockable: true },
      tenures: [
        { months: 3, monthlyRent: 899 },
        { months: 6, monthlyRent: 749 },
        { months: 12, monthlyRent: 599 },
        { months: 24, monthlyRent: 519 },
      ],
    },
    {
      title: 'Whirlpool 240L Frost-Free Refrigerator',
      slug: 'whirlpool-240l-fridge',
      description: 'Energy-efficient double-door frost-free refrigerator suitable for 2–4 members.',
      categoryId: applianceCat.id,
      images: ['https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 2199,
      specs: { capacity: '240 Litres', type: 'Frost-Free Double Door', rating: '3 Star' },
      tenures: [
        { months: 3, monthlyRent: 1149 },
        { months: 6, monthlyRent: 949 },
        { months: 12, monthlyRent: 799 },
        { months: 24, monthlyRent: 699 },
      ],
    },
    {
      title: 'LG 6.5 kg Front Load Washing Machine',
      slug: 'lg-6-5kg-front-load-washer',
      description: 'Fully automatic front-load washing machine with inverter direct drive motor.',
      categoryId: applianceCat.id,
      images: ['https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 2499,
      specs: { capacity: '6.5 kg', type: 'Fully Automatic Front Load', spinSpeed: '1000 RPM' },
      tenures: [
        { months: 3, monthlyRent: 1249 },
        { months: 6, monthlyRent: 1049 },
        { months: 12, monthlyRent: 879 },
        { months: 24, monthlyRent: 769 },
      ],
    },
    {
      title: 'Samsung 43" 4K Smart LED TV',
      slug: 'samsung-43-4k-smart-tv',
      description: 'Ultra HD 4K Smart TV with built-in Wi-Fi, OTT apps, and HDMI/USB ports.',
      categoryId: applianceCat.id,
      images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 2999,
      specs: { screenSize: '43 inch', resolution: '4K UHD', smartOs: 'Tizen' },
      tenures: [
        { months: 3, monthlyRent: 1399 },
        { months: 6, monthlyRent: 1199 },
        { months: 12, monthlyRent: 999 },
        { months: 24, monthlyRent: 849 },
      ],
    },
    {
      title: 'IFB 20L Solo Microwave Oven',
      slug: 'ifb-20l-microwave-oven',
      description: 'Compact 20-litre microwave oven for reheating, defrosting, and daily cooking.',
      categoryId: applianceCat.id,
      images: ['https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=800&q=80'],
      securityDeposit: 699,
      specs: { capacity: '20 Litres', power: '700W' },
      tenures: [
        { months: 3, monthlyRent: 399 },
        { months: 6, monthlyRent: 329 },
        { months: 12, monthlyRent: 269 },
        { months: 24, monthlyRent: 229 },
      ],
    },
  ];

  for (const p of products) {
    const product = await prisma.product.upsert({
      where: { slug: p.slug },
      update: {
        title: p.title,
        description: p.description,
        images: p.images,
        securityDeposit: p.securityDeposit,
        specs: p.specs,
      },
      create: {
        title: p.title,
        slug: p.slug,
        description: p.description,
        categoryId: p.categoryId,
        vendorId: vendor.id,
        images: p.images,
        specs: p.specs,
        securityDeposit: p.securityDeposit,
      },
    });

    for (const t of p.tenures) {
      await prisma.tenurePlan.upsert({
        where: { productId_months: { productId: product.id, months: t.months } },
        update: { monthlyRent: t.monthlyRent },
        create: { productId: product.id, months: t.months, monthlyRent: t.monthlyRent },
      });
    }

    for (const city of cities) {
      await prisma.cityInventory.upsert({
        where: { productId_cityId: { productId: product.id, cityId: city.id } },
        update: {},
        create: {
          productId: product.id,
          cityId: city.id,
          totalUnits: 15,
          availableUnits: 15,
        },
      });
    }
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
