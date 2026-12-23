import { ObjectId } from "mongodb";

export const userFilter = (id) =>
  ObjectId.isValid(id) ? { _id: new ObjectId(id) } : { id };