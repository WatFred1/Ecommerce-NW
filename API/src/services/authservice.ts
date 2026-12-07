import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppErrors.js";
import { signAccessToken } from "../lib/jwt.js";
import type { LoginInput } from "../validators/loginSchema.js";
import type { RegisterInput } from "../validators/registerSchema.js";

const publicUserSelect = {
  id: true,
  first_name: true,
  last_name: true,
  email: true,
  phone: true,
  status: true,
  created_at: true,
} as const;

function toPublicUser(user: {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  status: string;
  created_at: Date;
}) {
  return {
    id_usuario: user.id,
    nombre: user.first_name,
    apellido: user.last_name,
    correo: user.email,
    telefono: user.phone,
    estado: user.status,
    creado_en: user.created_at,
  };
}

export async function registerCustomer(input: RegisterInput) {
  const existing = await prisma.users.findUnique({
    where: { email: input.email },
    select: { id: true },
  });

  if (existing) {
    throw new AppError(
      "El correo ya está registrado",
      409,
      "EMAIL_ALREADY_EXISTS"
    );
  }

  const customerRole = await prisma.roles.findUnique({
    where: { name: "customer" },
    select: { id: true, status: true },
  });

  if (!customerRole || customerRole.status !== "active") {
    throw new AppError(
      "El rol customer no está disponible",
      500,
      "ROLE_NOT_AVAILABLE"
    );
  }

  const password_hash = await bcrypt.hash(input.password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const created = await tx.users.create({
      data: {
        first_name: input.first_name,
        last_name: input.last_name,
        email: input.email,
        password_hash,
        phone: input.phone ?? null,
        status: "active",
      },
      select: publicUserSelect,
    });

    await tx.user_roles.create({
      data: {
        user_id: created.id,
        role_id: customerRole.id,
      },
    });

    return created;
  });

  return {
    ...toPublicUser(user),
    rol: "customer",
  };
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.users.findUnique({
    where: { email: input.email },
    include: {
      user_roles: {
        include: { roles: true },
      },
    },
  });

  if (!user) return null;

  if (user.status !== "active") {
    throw new AppError(
      "La cuenta no está activa",
      403,
      "ACCOUNT_NOT_ACTIVE"
    );
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.password_hash
  );

  if (!passwordMatches) return null;

  const role = user.user_roles[0]?.roles.name ?? "customer";

  await prisma.users.update({
    where: { id: user.id },
    data: { last_login_at: new Date() },
  });

  const accessToken = signAccessToken({
    sub: String(user.id),
    email: user.email,
    role,
  });

  return {
    accessToken,
    usuario: {
      ...toPublicUser(user),
      rol: role,
    },
  };
}

export async function getAuthenticatedUser(userId: number) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      ...publicUserSelect,
      user_roles: {
        select: {
          roles: { select: { name: true } },
        },
      },
    },
  });

  if (!user) return null;

  return {
    ...toPublicUser(user),
    rol: user.user_roles[0]?.roles.name ?? "customer",
  };
}
