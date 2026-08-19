import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

export const ENV = {
  BASE_URL: process.env.BASEURL || "",
  SSO_USERNAME: process.env.SSO_USERNAME || "",
};
