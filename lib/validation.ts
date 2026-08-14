import { ZodSchema, ZodError } from "zod";
import { ValidationError } from "./errors";

export async function validateRequestBody<T>(req: Request, schema: ZodSchema<T>): Promise<T> {
  try {
    const body = await req.json();
    return schema.parse(body);
  } catch (error) {
    if (error instanceof ZodError) {
      const formattedErrors = error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      const summaryMsg = formattedErrors
        .map((err) => (err.field ? `${err.field}: ${err.message}` : err.message))
        .join("; ");
      throw new ValidationError(`Validation failed: ${summaryMsg}`, formattedErrors);
    }
    if (error instanceof SyntaxError) {
      throw new ValidationError("Invalid JSON format in request body");
    }
    throw error;
  }
}

export function validateQueryParams<T>(url: string, schema: ZodSchema<T>): T {
  try {
    const { searchParams } = new URL(url);
    const paramsObj: Record<string, string> = {};
    searchParams.forEach((val, key) => {
      paramsObj[key] = val;
    });
    return schema.parse(paramsObj);
  } catch (error) {
    if (error instanceof ZodError) {
      const formattedErrors = error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      }));
      throw new ValidationError("Invalid query parameters", formattedErrors);
    }
    throw error;
  }
}
