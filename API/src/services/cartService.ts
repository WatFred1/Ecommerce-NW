import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppErrors.js";

type CartItemRow = {
  product_id: number;
  quantity: number;
  products: {
    name: string;
    price: { toString(): string };
    stock: number;
    image_url: string | null;
    categories: { name: string };
  };
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

function serializeItem(item: CartItemRow) {
  const price = Number(item.products.price);
  const subtotal = round2(price * item.quantity);

  return {
    id_producto: item.product_id,
    cantidad: item.quantity,
    precio_unitario: price,
    subtotal,
    producto: {
      nombre: item.products.name,
      stock: item.products.stock,
      imagen_url: item.products.image_url,
      categoria: item.products.categories.name,
    },
  };
}

export async function getCart(userId: number) {
  const rows = await prisma.cart_items.findMany({
    where: { user_id: userId },
    orderBy: { created_at: "asc" },
    include: {
      products: {
        select: {
          name: true,
          price: true,
          stock: true,
          image_url: true,
          categories: {
            select: { name: true },
          },
        },
      },
    },
  });

  const items = rows.map(serializeItem);

  return {
    items,
    resumen: {
      cantidadItems: items.reduce((total, item) => total + item.cantidad, 0),
      total: round2(items.reduce((total, item) => total + item.subtotal, 0)),
    },
  };
}

async function getActiveProduct(productId: number) {
  const product = await prisma.products.findFirst({
    where: { id: productId, status: "active" },
    select: { id: true, stock: true, name: true },
  });

  if (!product) {
    throw new AppError("Producto no encontrado", 404, "PRODUCT_NOT_FOUND");
  }

  return product;
}

export async function addCartItem(
  userId: number,
  productId: number,
  quantity: number
) {
  const product = await getActiveProduct(productId);

  const existing = await prisma.cart_items.findUnique({
    where: {
      user_id_product_id: { user_id: userId, product_id: productId },
    },
  });

  const enCarrito = existing?.quantity ?? 0;
  const desired = enCarrito + quantity;

  if (desired > product.stock) {
    throw new AppError(
      "No hay suficiente stock disponible",
      409,
      "INSUFFICIENT_STOCK",
      { disponible: product.stock, en_carrito: enCarrito }
    );
  }

  if (existing) {
    await prisma.cart_items.update({
      where: { id: existing.id },
      data: { quantity: desired },
    });
  } else {
    await prisma.cart_items.create({
      data: { user_id: userId, product_id: productId, quantity },
    });
  }

  return getCart(userId);
}

export async function updateCartItem(
  userId: number,
  productId: number,
  quantity: number
) {
  const existing = await prisma.cart_items.findUnique({
    where: {
      user_id_product_id: { user_id: userId, product_id: productId },
    },
  });

  if (!existing) {
    throw new AppError(
      "El producto no está en el carrito",
      404,
      "CART_ITEM_NOT_FOUND"
    );
  }

  if (quantity === 0) {
    await prisma.cart_items.delete({ where: { id: existing.id } });
    return getCart(userId);
  }

  const product = await getActiveProduct(productId);

  if (quantity > product.stock) {
    throw new AppError(
      "No hay suficiente stock disponible",
      409,
      "INSUFFICIENT_STOCK",
      { disponible: product.stock, en_carrito: existing.quantity }
    );
  }

  await prisma.cart_items.update({
    where: { id: existing.id },
    data: { quantity },
  });

  return getCart(userId);
}

export async function removeCartItem(userId: number, productId: number) {
  const result = await prisma.cart_items.deleteMany({
    where: { user_id: userId, product_id: productId },
  });

  if (result.count === 0) {
    throw new AppError(
      "El producto no está en el carrito",
      404,
      "CART_ITEM_NOT_FOUND"
    );
  }

  return getCart(userId);
}

export async function clearCart(userId: number) {
  await prisma.cart_items.deleteMany({ where: { user_id: userId } });
  return getCart(userId);
}
