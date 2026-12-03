import { body, matchedData, validationResult } from "express-validator";
import passport from "passport";
import { genPassword } from "../db/passwordUtil.js";
import { createUser, getMessages } from "../db/queries.js";

const validateUser = [
  body("username")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 4, max: 25 })
    .withMessage("Username must be between 4 and 25 characters."),
  body("password")
    .isString()
    .bail()
    .isLength({ min: 8, max: 32 })
    .withMessage("Password must be between 8 and 32 characters")
    .bail()
    .custom((value) => Buffer.byteLength(value, "utf8") <= 72)
    .withMessage("Password must be 72 bytes at most."),
  body("fullname")
    .isString()
    .bail()
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage("Full name must be between 2 and 255 characters."),
];

export const signInUser = (req, res, next) => {
  passport.authenticate("local", async (err, user) => {
    if (err) return next(err);
    if (!user) {
      try {
        const messages = await getMessages();
        return res.status(401).render("index", {
          title: "Mini Messageboard",
          messages,
          authModal: "signin",
          authErrorMsg: "Invalid username or password.",
          authErrors: [],
        });
      } catch (dbErr) {
        return next(dbErr);
      }
    }
    return req.login(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      return res.redirect("/");
    });
  })(req, res, next);
};

export const signOutUser = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    return res.redirect("/");
  });
};

export const createNewUser = [
  validateUser,
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      try {
        const messages = await getMessages();
        return res.status(400).render("index", {
          title: "Mini Messageboard",
          messages,
          authModal: "signup",
          authErrors: errors.array(),
          authErrorMsg: null,
        });
      } catch (dbErr) {
        return next(dbErr);
      }
    }
    const { username, fullname, password } = matchedData(req);
    const created_at = new Date();

    try {
      const { hash } = await genPassword(password);
      const created = await createUser({ fullname, username, hash, created_at });
      const user = {
        ...created,
        role: created.is_admin ? "admin" : created.member ? "member" : "user",
      };
      req.login(user, async (error) => {
        if (error) return next(error);
        return res.redirect("/");
      });
    } catch (error) {
      if (error.code === "23505") {
        try {
          const messages = await getMessages();
          return res.status(409).render("index", {
            title: "Mini Messageboard",
            messages,
            authModal: "signup",
            authErrors: [],
            authErrorMsg: "That username is already registered.",
          });
        } catch (dbErr) {
          return next(dbErr);
        }
      }
      return next(error);
    }
  },
];

export const isAuth = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ msg: "Please log in to continue" });
  }
  return next();
};

export const isMember = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ msg: "Please log in to continue" });
  }

  if (req.user.role !== "member" && req.user.role !== "admin") {
    return res.status(403).json({ msg: "You must be a member to view names." });
  }

  return next();
};

export const isAdmin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({ msg: "Please log in to continue" });
  }

  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ msg: "You must be an admin to view this page." });
  }

  return next();
};
