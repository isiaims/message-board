import {
  deleteMessage,
  getMessages,
  insertMessagesPost,
} from "../db/queries.js";
import { body, matchedData, validationResult } from "express-validator";

const validateMessenger = [
  body("user")
    .if((value, { req }) => !req.user)
    .isString()
    .bail()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage("Name must be between 1 and 10 characters"),
  body("message")
    .isString()
    .bail()
    .trim()
    .notEmpty()
    .withMessage("Message cannot be empty")
    .isLength({ max: 250 })
    .withMessage("Message cannot exceed 250 characters"),
];

const getNewMessage = [
  validateMessenger,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const messages = await getMessages();
      res.status(400).render("index", {
        title: "Mini Messageboard",
        messages,
        errors: errors.array(),
      });
      return;
    }
    const { message: text, user: guestUser } = matchedData(req);
    const user = req.user ? req.user.username : guestUser;

    const newMessage = {
      text,
      user,
      added: new Date(),
      userId: req.user?.user_id ?? null,
    };
    await insertMessagesPost(newMessage);
    res.redirect("/");
  },
];

export async function removeMessage(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ msg: "Invalid message ID" });
  }
  try {
    await deleteMessage(id);
    return res.redirect("/");
  } catch (error) {
    return next(error);
  }
}

export default getNewMessage;
