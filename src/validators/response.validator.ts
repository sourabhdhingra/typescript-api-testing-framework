import type { ZodType } from 'zod';

export async function validateResponse<T>(
  response: Response,
  schema: ZodType<T>
): Promise<T> {
  const responseBody: unknown = await response.json();

  const result = schema.safeParse(responseBody);

  if (!result.success) {
    throw new Error(
      `Response validation failed: ${result.error.message}`
    );
  }

  return result.data;
}
