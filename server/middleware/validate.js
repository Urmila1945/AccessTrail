import { ZodError } from "zod";

// Validates req.body against a Zod schema.
// On failure returns {error:{message,details}} as the spec requires.
const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.errors.map((e) => ({
      field:   e.path.join("."),
      message: e.message,
    }));
    return res.status(400).json({
      error: { message: "Validation failed", details },
    });
  }
  // Replace req[source] with the parsed (and transformed) data
  req[source] = result.data;
  next();
};

export default validate;
