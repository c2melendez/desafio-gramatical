import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";
import { getRouter } from "./router";
import "./styles.css";

const root = document.getElementById("pages-app");
if (!root) throw new Error("Missing Pages application root");
const router = getRouter();
router.update({ basepath: import.meta.env.BASE_URL.replace(/\/$/, "") });
createRoot(root).render(<RouterProvider router={router} />);
