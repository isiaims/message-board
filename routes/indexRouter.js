import { Router } from "express";
import getNewMessage, {
  removeMessage,
} from "../controllers/newMessageController.js";
import { getMessages } from "../db/queries.js";
import {
  createNewUser,
  isAdmin,
  signInUser,
  signOutUser,
} from "../controllers/usersController.js";

const indexRouter = Router();

indexRouter.use((req, res, next) => {
  const user = req.user ?? null;
  res.locals.user = user;
  res.locals.isSignedIn = Boolean(user);
  res.locals.canViewNames = user?.role === "member" || user?.role === "admin";
  res.locals.isAdmin = user?.role === "admin";
  res.locals.authModal = null;
  res.locals.authErrors = [];
  res.locals.authErrorMsg = null;
  res.locals.errors = [];
  next();
});

indexRouter.post("/signin", signInUser);

indexRouter.get("/signup", async (req, res, next) => {
  try {
    const messages = await getMessages();
    return res.render("index", {
      title: "Mini Messageboard",
      messages,
      authModal: "signup",
    });
  } catch (error) {
    return next(error);
  }
});

indexRouter.post("/signup", createNewUser);

indexRouter.post("/signout", signOutUser);

indexRouter.get("/", async (req, res, next) => {
  try {
    const messages = await getMessages();
    return res.render("index", {
      title: "Mini Messageboard",
      messages,
    });
  } catch (error) {
    return next(error);
  }
});

indexRouter.post("/new", getNewMessage);

indexRouter.post("/messages/:id/delete", isAdmin, removeMessage);

export default indexRouter;
