import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

async function seedRoles() {
  const admin = await prisma.roles.upsert({
    where: { name: "admin" },
    update: {},
    create: { name: "admin", description: "Administrador de la tienda" },
  });

  const customer = await prisma.roles.upsert({
    where: { name: "customer" },
    update: {},
    create: { name: "customer", description: "Cliente de la tienda" },
  });

  return { admin, customer };
}

async function seedPermissions(adminRoleId: number) {
  const keys = [
    { key: "products.read", name: "Ver productos" },
    { key: "products.write", name: "Administrar productos" },
    { key: "cart.manage", name: "Administrar carrito" },
  ];

  for (const item of keys) {
    const permission = await prisma.permissions.upsert({
      where: { key: item.key },
      update: {},
      create: item,
    });

    await prisma.role_permissions.upsert({
      where: {
        role_id_permission_id: {
          role_id: adminRoleId,
          permission_id: permission.id,
        },
      },
      update: {},
      create: { role_id: adminRoleId, permission_id: permission.id },
    });
  }
}

async function seedUsers(adminRoleId: number, customerRoleId: number) {
  const users = [
    {
      first_name: "Admin",
      last_name: "Tienda",
      email: "admin@tienda.com",
      password: "Admin123456",
      role_id: adminRoleId,
      phone: "5550000001",
    },
    {
      first_name: "Cliente",
      last_name: "Demo",
      email: "cliente@tienda.com",
      password: "Cliente123456",
      role_id: customerRoleId,
      phone: "5550000002",
    },
  ];

  for (const item of users) {
    const password_hash = await bcrypt.hash(item.password, 12);

    const user = await prisma.users.upsert({
      where: { email: item.email },
      update: {},
      create: {
        first_name: item.first_name,
        last_name: item.last_name,
        email: item.email,
        password_hash,
        phone: item.phone,
        status: "active",
      },
    });

    await prisma.user_roles.upsert({
      where: {
        user_id_role_id: {
          user_id: user.id,
          role_id: item.role_id,
        },
      },
      update: {},
      create: { user_id: user.id, role_id: item.role_id },
    });
  }

  return users.map((user) => ({
    email: user.email,
    password: user.password,
  }));
}

async function seedCatalog() {
  const categories = [
    { name: "Tecnología", description: "Equipos y accesorios" },
    { name: "Hogar", description: "Todo para tu casa" },
    { name: "Moda", description: "Ropa y accesorios" },
    { name: "Deportes", description: "Equipo deportivo" },
  ];

  const categoryIds = new Map<string, number>();

  for (const category of categories) {
    const row = await prisma.categories.upsert({
      where: { name: category.name },
      update: {},
      create: category,
    });
    categoryIds.set(row.name, row.id);
  }

  const products = [
    {
      category: "Tecnología",
      name: "Teclado mecánico RGB",
      description: "Teclado con switches rojos y retroiluminación.",
      price: 899.0,
      stock: 15,
    },
    {
      category: "Tecnología",
      name: "Mouse inalámbrico",
      description: "Mouse ergonómico con batería de larga duración.",
      price: 349.5,
      stock: 30,
    },
    {
      category: "Tecnología",
      name: "Monitor 24 pulgadas",
      description: "Panel IPS Full HD de 75 Hz.",
      price: 2899.0,
      stock: 8,
    },
    {
      category: "Tecnología",
      name: "Audífonos Bluetooth",
      description: "Cancelación de ruido y estuche de carga.",
      price: 1199.0,
      stock: 22,
    },
    {
      category: "Hogar",
      name: "Cafetera de goteo",
      description: "Capacidad de 1.2 litros con filtro reutilizable.",
      price: 749.0,
      stock: 12,
    },
    {
      category: "Hogar",
      name: "Lámpara de escritorio",
      description: "Luz LED regulable con brazo articulado.",
      price: 429.0,
      stock: 18,
    },
    {
      category: "Hogar",
      name: "Juego de sábanas",
      description: "Algodón 300 hilos, tamaño matrimonial.",
      price: 599.0,
      stock: 25,
    },
    {
      category: "Moda",
      name: "Chamarra de mezclilla",
      description: "Corte clásico unisex, talla M.",
      price: 899.0,
      stock: 10,
    },
    {
      category: "Moda",
      name: "Tenis casuales",
      description: "Suela de goma y plantilla acolchada.",
      price: 1099.0,
      stock: 14,
    },
    {
      category: "Moda",
      name: "Mochila urbana",
      description: "Compartimento para laptop de 15 pulgadas.",
      price: 649.0,
      stock: 20,
    },
    {
      category: "Deportes",
      name: "Tapis de yoga",
      description: "Antideslizante, 6 mm de grosor.",
      price: 399.0,
      stock: 16,
    },
    {
      category: "Deportes",
      name: "Mancuernas ajustables",
      description: "Par de 2 a 10 kg con base.",
      price: 1599.0,
      stock: 6,
    },
  ];

  for (const product of products) {
    const categoryId = categoryIds.get(product.category);
    if (!categoryId) continue;

    const existing = await prisma.products.findFirst({
      where: { name: product.name },
    });
    if (existing) continue;

    await prisma.products.create({
      data: {
        category_id: categoryId,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock,
        image_url: null,
        status: "active",
      },
    });
  }
}

async function main() {
  const { admin, customer } = await seedRoles();
  await seedPermissions(admin.id);
  const seededUsers = await seedUsers(admin.id, customer.id);
  await seedCatalog();

  console.log("Seed completado.");
  console.log("Roles: admin, customer");
  console.log("Usuarios de prueba:");
  for (const user of seededUsers) {
    console.log(`  ${user.email} / ${user.password}`);
  }
  console.log("Catálogo: 4 categorías, 12 productos.");
}

main()
  .catch((error) => {
    console.error("Error en el seed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
