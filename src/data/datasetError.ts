/** The dataset as a whole cannot be used. Problems in one filing become findings instead. */
export class DatasetError extends Error {
  readonly kind: "network" | "format";

  constructor(kind: "network" | "format", message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = "DatasetError";
    this.kind = kind;
  }
}
