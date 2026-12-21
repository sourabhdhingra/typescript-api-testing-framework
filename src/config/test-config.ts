
import { z } from 'zod';

const testConfigSchema = z.object({
  TEST_ENV: z.enum(['LOCAL', 'QA', 'STAGING']),
  API_BASE_URL: z.url(),
  API_TIMEOUT_MS: z.coerce.number().int().positive(),
});

const parsedConfig = testConfigSchema.safeParse(process.env);

if (!parsedConfig.success) {
  throw new Error(
    `Invalid test configuration: ${parsedConfig.error.message}`,
  );
}

export const testConfig = {
  environment: parsedConfig.data.TEST_ENV,
  baseUrl: parsedConfig.data.API_BASE_URL,
  timeout: parsedConfig.data.API_TIMEOUT_MS,
};
