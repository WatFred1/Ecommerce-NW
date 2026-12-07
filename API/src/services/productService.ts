import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppErrors.js";
import type { ProductQuery } from "../validators/product.schema.js";

type ProductRow = {
  id: number;
  name: string;
  description: string | null;
  price: { toString(): string };
  stock: number;
  image_url: string | null;
  status: string;
  created_at: Date;
  categories: { id: number; name: string };
};

export function serializeProduct(product: ProductRow) {
  return {
    id_producto: product.id,
    nombre: product.name,
    descripcion: product.description,
    precio: Number(product.price),
    stock: product.stock,
    imagen_url: product.image_url,
    estado: product.status,
    creado_en: product.created_at,
    categoria: {
      id_categoria: product.categories.id,
      nombre: product.categories.name,
    },
  };
}

export async function findProducts(query: ProductQuery) {
  const where: Prisma.productsWhereInput = {
    status: "active",
  };

  if (query.category_id) {
    where.category_id = query.category_id;
  }

  if (query.q) {
    where.name = { contains: query.q, mode: "insensitive" };
  }

  if (query.min_price !== undefined || query.max_price !== undefined) {
    where.price = {};
    if (query.min_price !== undefined) where.price.gte = query.min_price;
    if (query.max_price !== undefined) where.price.lte = query.max_price;
  }

  const orderBy: Prisma.productsOrderByWithRelationInput =
    query.sort === "price_asc"
      ? { price: "asc" }
      : query.sort === "price_desc"
        ? { price: "desc" }
        : query.sort === "name_asc"
          ? { name: "asc" }
          : { created_at: "desc" };

  const skip = (query.page - 1) * query.limit;

  const [total, rows] = await prisma.$transaction([
    prisma.products.count({ where }),
    prisma.products.findMany({
      where,
      orderBy,
      skip,
      take: query.limit,
      include: {
        categories: { select: { id: true, name: true } },
      },
    }),
  ]);

  return {
    items: rows.map(serializeProduct),
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  };
}

export async function findProductById(id: number) {
  const product = await prisma.products.findFirst({
    where: { id, status: "active" },
    include: {
      categories: { select: { id: true, name: true } },
    },
  });

  if (!product) {
    throw new AppError("Producto no encontrado", 404, "PRODUCT_NOT_FOUND");
  }

  return serializeProduct(product);
}

export async function findCategories() {
  const categories = await prisma.categories.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      _count: { select: { products: { where: { status: "active" } } } },
    },
  });

  return categories.map((category) => ({
    id_categoria: category.id,
    nombre: category.name,
    descripcion: category.description,
    total_productos: category._count.products,
  }));
}
