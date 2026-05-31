import { Router } from "express";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { adminCategoriesRoutes, categoriesRoutes } from "./modules/categories/categories.routes.js";
import { adminDashboardRoutes } from "./modules/dashboard/dashboard.routes.js";
import { adminIngredientsRoutes } from "./modules/ingredients/ingredients.routes.js";
import { adminProductsRoutes, productsRoutes } from "./modules/products/products.routes.js";
import { adminReviewsRoutes, reviewsRoutes } from "./modules/reviews/reviews.routes.js";
import { adminSalesRoutes, salesRoutes } from "./modules/sales/sales.routes.js";

export const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/categories", categoriesRoutes);
routes.use("/products", productsRoutes);
routes.use("/reviews", reviewsRoutes);
routes.use("/sales", salesRoutes);

routes.use("/admin/categories", adminCategoriesRoutes);
routes.use("/admin/dashboard", adminDashboardRoutes);
routes.use("/admin/ingredients", adminIngredientsRoutes);
routes.use("/admin/products", adminProductsRoutes);
routes.use("/admin/reviews", adminReviewsRoutes);
routes.use("/admin/sales", adminSalesRoutes);
