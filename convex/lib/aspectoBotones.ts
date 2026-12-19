import { v } from "convex/values";

export const aspectoBotonesValidator = v.object({
  tamano: v.union(v.literal("normal"), v.literal("grande"), v.literal("gigante")),
  forma: v.union(v.literal("actual"), v.literal("redondeada")),
});
