import "server-only";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import {
  Prisma,
  type Client as ClientRow,
  type Testimonial as TestimonialRow,
} from "@/lib/generated/prisma/client";
import { getDatabase } from "@/lib/db";
import { checkUploadedImage, coverImageSchema } from "@/lib/media";

// Clients and testimonials, managed in /admin/clients and /admin/testimonials.

// A built-in logo in public/clients, or an image from the media library.
export const clientLogoSchema = z.union([
  z.string().regex(/^\/clients\/[a-zA-Z0-9._-]+$/),
  coverImageSchema,
]);
// Plain z.url() accepts javascript: URLs, so only allow web addresses.
const webAddress = z.url({ protocol: /^https?$/, hostname: z.regexes.domain });

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Add the client's name").max(150),
  website: webAddress,
  logo: clientLogoSchema,
  logoAlt: z.string().trim().min(1, "Describe the logo").max(300),
  logoPadded: z.boolean(),
  showLogo: z.boolean(),
});
export const testimonialSchema = z.object({
  title: z.string().trim().min(1, "Add a headline").max(200),
  name: z.string().trim().max(150).nullable(),
  role: z.string().trim().min(1, "Add the person's role").max(150),
  company: z.string().trim().min(1, "Add the company").max(150),
  quote: z.string().trim().min(1, "Add the quote").max(1500),
  verifiedUrl: webAddress.nullable(),
  clientId: z.uuid().nullable(),
  published: z.boolean(),
});
const editable = {
  id: z.uuid().optional(),
  version: z.number().int().positive().optional(),
};

export type Client = z.infer<typeof clientSchema> & {
  id: string;
  version: number;
  position: number;
};
export type Testimonial = z.infer<typeof testimonialSchema> & {
  id: string;
  version: number;
  position: number;
};

const fromClientRow = (row: ClientRow): Client => ({
  id: row.id,
  name: row.name,
  website: row.website,
  logo: row.logo,
  logoAlt: row.logoAlt,
  logoPadded: row.logoPadded,
  showLogo: row.showLogo,
  version: row.version,
  position: row.position,
});
const fromTestimonialRow = (row: TestimonialRow): Testimonial => ({
  id: row.id,
  title: row.title,
  name: row.name,
  role: row.role,
  company: row.company,
  quote: row.quote,
  verifiedUrl: row.verifiedUrl,
  clientId: row.clientId,
  published: row.published,
  version: row.version,
  position: row.position,
});

const isId = (id: string) => z.uuid().safeParse(id).success;
const changedElsewhere = (what: string) =>
  new Error(
    `This ${what} changed in another tab. Reload it before saving so your changes do not overwrite newer work.`,
  );

export async function listClients(): Promise<Client[]> {
  const rows = await getDatabase().client.findMany({
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
  return rows.map(fromClientRow);
}

export async function findClientById(id: string) {
  if (!isId(id)) return null;
  const row = await getDatabase().client.findUnique({ where: { id } });
  return row ? fromClientRow(row) : null;
}

export async function saveClient(input: unknown) {
  const { id, version, ...fields } = clientSchema.extend(editable).parse(input);
  checkUploadedImage(fields.logo);
  const db = getDatabase();
  const now = new Date();
  try {
    if (id) {
      if (!version) throw new Error("Reload this client before saving.");
      const result = await db.client.updateMany({
        where: { id, version },
        data: { ...fields, modifiedAt: now, version: { increment: 1 } },
      });
      if (!result.count) throw changedElsewhere("client");
      return id;
    }
    const last = await db.client.aggregate({ _max: { position: true } });
    const newId = randomUUID();
    await db.client.create({
      data: {
        ...fields,
        id: newId,
        position: (last._max.position ?? 0) + 1,
        createdAt: now,
        modifiedAt: now,
      },
    });
    return newId;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new Error("A client with this name already exists.");
    throw error;
  }
}

export async function deleteClient(id: string, version: number) {
  const result = isId(id)
    ? await getDatabase().client.deleteMany({ where: { id, version } })
    : { count: 0 };
  if (!result.count)
    throw new Error(
      "The client changed or was deleted. Reload the list and try again.",
    );
}

export async function listTestimonials(): Promise<Testimonial[]> {
  const rows = await getDatabase().testimonial.findMany({
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map(fromTestimonialRow);
}

export async function findTestimonialById(id: string) {
  if (!isId(id)) return null;
  const row = await getDatabase().testimonial.findUnique({ where: { id } });
  return row ? fromTestimonialRow(row) : null;
}

export async function saveTestimonial(input: unknown) {
  const { id, version, ...fields } = testimonialSchema
    .extend(editable)
    .parse(input);
  const data = { ...fields, name: fields.name || null };
  const db = getDatabase();
  if (data.clientId && !(await findClientById(data.clientId)))
    throw new Error("The chosen client no longer exists. Choose another one.");
  const now = new Date();
  if (id) {
    if (!version) throw new Error("Reload this testimonial before saving.");
    const result = await db.testimonial.updateMany({
      where: { id, version },
      data: { ...data, modifiedAt: now, version: { increment: 1 } },
    });
    if (!result.count) throw changedElsewhere("testimonial");
    return id;
  }
  const last = await db.testimonial.aggregate({ _max: { position: true } });
  const newId = randomUUID();
  await db.testimonial.create({
    data: {
      ...data,
      id: newId,
      position: (last._max.position ?? 0) + 1,
      createdAt: now,
      modifiedAt: now,
    },
  });
  return newId;
}

export async function deleteTestimonial(id: string, version: number) {
  const result = isId(id)
    ? await getDatabase().testimonial.deleteMany({ where: { id, version } })
    : { count: 0 };
  if (!result.count)
    throw new Error(
      "The testimonial changed or was deleted. Reload the list and try again.",
    );
}

// Swaps an entry with its neighbour in the display order.
export async function moveEntry(
  kind: "client" | "testimonial",
  id: string,
  direction: "up" | "down",
) {
  const db = getDatabase();
  const rows =
    kind === "client" ? await listClients() : await listTestimonials();
  const index = rows.findIndex((row) => row.id === id);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || target < 0 || target >= rows.length) return;
  // Renumber everything so equal or missing positions can't stop the swap.
  const order = rows.map((row) => row.id);
  [order[index], order[target]] = [order[target], order[index]];
  await db.$transaction(
    order.map((rowId, position) =>
      kind === "client"
        ? db.client.update({
            where: { id: rowId },
            data: { position: position + 1 },
          })
        : db.testimonial.update({
            where: { id: rowId },
            data: { position: position + 1 },
          }),
    ),
  );
}

// ---- Public site ----

export type ClientLogo = { src: string; alt: string; padded: boolean };
export type PublicClient = {
  name: string;
  website: string;
  // Only set when the client agreed to their logo being shown.
  logo: ClientLogo | null;
};
export type PublicTestimonial = {
  id: string;
  title: string;
  name: string | null;
  role: string;
  company: string;
  quote: string;
  verifiedUrl: string | null;
  logo: ClientLogo | null;
};
export type ClientDirectory = {
  clients: PublicClient[];
  testimonials: PublicTestimonial[];
};

export const clientsTag = "clients";

async function loadDirectory(): Promise<ClientDirectory> {
  const [clients, testimonials] = await Promise.all([
    listClients(),
    listTestimonials(),
  ]);
  const logoOf = (client: Client | undefined): ClientLogo | null =>
    client?.showLogo
      ? { src: client.logo, alt: client.logoAlt, padded: client.logoPadded }
      : null;
  return {
    clients: clients.map((client) => ({
      name: client.name,
      website: client.website,
      logo: logoOf(client),
    })),
    testimonials: testimonials
      .filter((testimonial) => testimonial.published)
      .map((testimonial) => ({
        id: testimonial.id,
        title: testimonial.title,
        name: testimonial.name,
        role: testimonial.role,
        company: testimonial.company,
        quote: testimonial.quote,
        verifiedUrl: testimonial.verifiedUrl,
        logo: logoOf(
          clients.find((client) => client.id === testimonial.clientId),
        ),
      })),
  };
}

// Cached until a save in the admin expires the tag. After changing the tables directly (for
// example restoring a backup), save any client once in the admin so the site picks it up.
const cachedDirectory = unstable_cache(loadDirectory, [clientsTag], {
  tags: [clientsTag],
});

// Never breaks a page: if the tables can't be read (for example before `npm run db:deploy`
// has created them), clients show by name only and the logo section is hidden.
export const getClientDirectory = cache(async (): Promise<ClientDirectory> => {
  try {
    return await cachedDirectory();
  } catch (error) {
    console.error("Reading clients failed; showing none.", error);
    return { clients: [], testimonials: [] };
  }
});

export async function findPublicClient(name: string) {
  return (await getClientDirectory()).clients.find(
    (client) => client.name === name,
  );
}
