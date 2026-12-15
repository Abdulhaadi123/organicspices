import { adminHandle } from "@/server/admin-route";
import { ok, readBody } from "@/server/http";
import { adminListProducts, createProduct, productInputSchema } from "@/server/product-admin";

export const GET = adminHandle(async () => ok({ products: await adminListProducts() }));

export const POST = adminHandle(async (req) => ok({ product: await createProduct(await readBody(req, productInputSchema)) }, { status: 201 }));
