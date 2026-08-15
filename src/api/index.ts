import { Router } from "express";
import { authRouter } from "./auth.ts";
import { userRouter, notificationsRouter } from "./user.ts";
import { ordersRouter } from "./orders.ts";
import { servicesRouter } from "./services.ts";
import { adminRouter } from "./admin.ts";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/user", userRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/services", servicesRouter);
apiRouter.use("/admin", adminRouter);
